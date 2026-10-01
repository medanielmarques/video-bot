import { afterAll, expect, test } from "bun:test";
import { spawn } from "node:child_process";
import { mkdtemp, readFile, rm, stat } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { eq, like, sql } from "drizzle-orm";
import { auth } from "../src/lib/auth";
import { closeDb, getDb } from "../src/lib/db";
import {
  phoneLinks,
  user,
  verification,
  webhookMessages,
} from "../src/lib/db/schema";
import {
  beginPhoneLink,
  confirmPhoneLink,
  isVerifiedSender,
} from "../src/lib/phone-link";
import { binaries } from "../src/lib/video/binaries";
import { downloadVideo } from "../src/lib/video/download";
import { claimMessage } from "../src/lib/whatsapp/processor";

const users: string[] = [];
const emails: string[] = [];
const messageIds: string[] = [];
const origin = process.env.BETTER_AUTH_URL ?? "http://localhost:3000";

async function requestMagicLink(email: string) {
  emails.push(email);
  const originalFetch = globalThis.fetch;
  let link: string | undefined;
  globalThis.fetch = (async (input, init) => {
    if (String(input) !== "https://api.resend.com/emails")
      throw new Error("Unexpected external request in authentication test");
    const payload = JSON.parse(String(init?.body));
    expect(payload.to).toEqual([email]);
    link = payload.text.match(/https?:\/\/\S+/)?.[0];
    return Response.json({ id: "test-email" });
  }) as typeof fetch;
  try {
    await auth.api.signInMagicLink({
      body: {
        email,
        name: "Test account",
        callbackURL: "/account",
        newUserCallbackURL: "/account",
        errorCallbackURL: "/login",
      },
      headers: new Headers({ origin }),
    });
    if (!link) throw new Error("No sign-in link in the email");
    return new URL(link);
  } finally {
    globalThis.fetch = originalFetch;
  }
}

afterAll(async () => {
  for (const id of users) await getDb().delete(user).where(eq(user.id, id));
  for (const email of emails)
    await getDb()
      .delete(verification)
      .where(like(verification.value, `%${email}%`));
  for (const id of messageIds)
    await getDb()
      .delete(webhookMessages)
      .where(eq(webhookMessages.messageId, id));
  await closeDb();
});

test("account number verification and webhook idempotency", async () => {
  process.env.ALLOWED_WHATSAPP_NUMBERS = "5511999999999";
  process.env.WHATSAPP_BOT_NUMBER = "15551234567";
  const email = `savebot-test-${crypto.randomUUID()}@example.com`;
  const link = await requestMagicLink(email);
  const signup = await auth.api.magicLinkVerify({
    query: { token: link.searchParams.get("token") ?? "" },
    headers: new Headers(),
  });
  const userId = signup.user.id;
  users.push(userId);
  const started = await beginPhoneLink(userId, "+55 (11) 99999-9999");
  const url = "url" in started ? started.url : undefined;
  if (!url) throw new Error("Phone link did not start");
  const code = new URL(url).searchParams.get("text");
  if (!code) throw new Error("No code in phone link");
  expect(code).toStartWith("SAVE ");
  expect(await isVerifiedSender("5511999999999")).toBe(false);
  expect(await confirmPhoneLink("5511888888888", code)).toBe(false);
  expect(await confirmPhoneLink("5511999999999", code)).toBe(true);
  expect(await isVerifiedSender("5511999999999")).toBe(true);
  await getDb()
    .update(user)
    .set({ emailVerified: false })
    .where(eq(user.id, userId));
  const returningLink = await requestMagicLink(email);
  const returning = await auth.api.magicLinkVerify({
    query: { token: returningLink.searchParams.get("token") ?? "" },
    headers: new Headers(),
  });
  expect(returning.user.id).toBe(userId);
  expect(returning.user.emailVerified).toBe(true);
  expect(await isVerifiedSender("5511999999999")).toBe(true);

  const message = {
    id: `wamid.${crypto.randomUUID()}`,
    from: "5511999999999",
    text: "Hi",
  };
  messageIds.push(message.id);
  expect(await claimMessage(message)).toBe("claimed");
  expect(await claimMessage(message)).toBe("duplicate");
  expect(
    await claimMessage({ ...message, id: `wamid.${crypto.randomUUID()}` }),
  ).toBe("busy");
  await getDb()
    .delete(webhookMessages)
    .where(eq(webhookMessages.messageId, message.id));
});

test("phone linking handles conflicts, replaced codes, expiry, and concurrent confirmation", async () => {
  const phone = "5511333333333";
  const replacementPhone = "5511444444444";
  process.env.ALLOWED_WHATSAPP_NUMBERS = `${phone},${replacementPhone}`;
  process.env.WHATSAPP_BOT_NUMBER = "15551234567";
  const owner = crypto.randomUUID();
  const other = crypto.randomUUID();
  users.push(owner, other);
  await getDb()
    .insert(user)
    .values(
      [owner, other].map((id) => ({
        id,
        name: "Phone test",
        email: `${id}@example.com`,
        emailVerified: true,
      })),
    );
  async function startCode(rawPhone: string) {
    const result = await beginPhoneLink(owner, rawPhone);
    if (!("url" in result) || !result.url)
      throw new Error("Phone link did not start");
    const code = new URL(result.url).searchParams.get("text");
    if (!code) throw new Error("No code in phone link");
    return code;
  }
  const oldCode = await startCode(phone);
  expect(await beginPhoneLink(other, phone)).toEqual({
    error: "This number is connected to another account.",
  });
  const currentCode = await startCode(phone);
  expect(await confirmPhoneLink(phone, oldCode)).toBe(false);
  await getDb()
    .update(phoneLinks)
    .set({
      codeExpiresAt: sql`now() - interval '1 second'`,
    })
    .where(eq(phoneLinks.userId, owner));
  expect(await confirmPhoneLink(phone, currentCode)).toBe(false);
  const validCode = await startCode(phone);
  const confirmed = await Promise.all([
    confirmPhoneLink(phone, validCode),
    confirmPhoneLink(phone, validCode),
  ]);
  expect(confirmed.filter(Boolean)).toHaveLength(1);
  expect(await confirmPhoneLink(phone, validCode)).toBe(false);
  expect(await beginPhoneLink(owner, phone)).toEqual({
    error: "This number is already connected.",
  });
  const replacementCode = await startCode(replacementPhone);
  expect(await isVerifiedSender(phone)).toBe(false);
  expect(await isVerifiedSender(replacementPhone)).toBe(false);
  expect(await confirmPhoneLink(replacementPhone, replacementCode)).toBe(true);
});

test("webhook claims release stale work and allow only one concurrent claim per sender", async () => {
  const sender = "5511222222222";
  process.env.ALLOWED_WHATSAPP_NUMBERS = sender;
  const staleId = `wamid.${crypto.randomUUID()}`;
  const firstId = `wamid.${crypto.randomUUID()}`;
  const secondId = `wamid.${crypto.randomUUID()}`;
  messageIds.push(staleId, firstId, secondId);
  await getDb().insert(webhookMessages).values({
    messageId: staleId,
    sender,
    status: "processing",
    createdAt: sql`now() - interval '7 minutes'`,
  });
  const results = await Promise.all([
    claimMessage({ id: firstId, from: sender, text: "Hi" }),
    claimMessage({ id: secondId, from: sender, text: "Hi" }),
  ]);
  expect(results.sort()).toEqual(["busy", "claimed"]);
  const [stale] = await getDb()
    .select()
    .from(webhookMessages)
    .where(eq(webhookMessages.messageId, staleId));
  expect(stale.status).toBe("failed");
  expect(stale.finishedAt).toBeInstanceOf(Date);
  expect(await claimMessage({ id: staleId, from: sender, text: "Hi" })).toBe(
    "duplicate",
  );
});

test("magic links create a session once, preserve existing accounts, and reject expired links", async () => {
  const email = `savebot-auth-${crypto.randomUUID()}@example.com`;
  const link = await requestMagicLink(email);
  const token = link.searchParams.get("token");
  expect(token).toBeTruthy();
  const records = await getDb()
    .select({ identifier: verification.identifier })
    .from(verification)
    .where(like(verification.value, `%${email}%`));
  expect(records.length).toBe(1);
  expect(records[0].identifier).not.toContain(token);
  const response = await auth.handler(new Request(link));
  expect(response.status).toBe(302);
  expect(response.headers.get("location")).toBe(`${origin}/account`);
  const cookie = response.headers
    .getSetCookie()
    .map((value) => value.split(";")[0])
    .join("; ");
  expect(cookie).toContain("session_token");
  const session = await auth.api.getSession({
    headers: new Headers({ cookie }),
  });
  if (!session) throw new Error("No session after verifying the link");
  users.push(session.user.id);
  expect(session.user.email).toBe(email);
  expect(session.user.emailVerified).toBe(true);
  const reused = await auth.handler(new Request(link));
  expect(reused.headers.get("location")).toContain(
    "/login?error=INVALID_TOKEN",
  );
  expect(reused.headers.get("set-cookie") ?? "").not.toContain("session_token");

  const second = await requestMagicLink(email);
  const existing = await auth.api.magicLinkVerify({
    query: { token: second.searchParams.get("token") ?? "" },
    headers: new Headers(),
  });
  expect(existing.user.id).toBe(session.user.id);

  const expired = await requestMagicLink(email);
  await getDb()
    .update(verification)
    .set({ expiresAt: new Date(Date.now() - 60_000) })
    .where(like(verification.value, `%${email}%`));
  const rejected = await auth.handler(new Request(expired));
  expect(rejected.headers.get("location")).toContain(
    "/login?error=INVALID_TOKEN",
  );
  expect(rejected.headers.get("set-cookie") ?? "").not.toContain(
    "session_token",
  );
});

test("Google sign-in starts OAuth with the configured callback and handles cancellation", async () => {
  const response = await auth.handler(
    new Request(`${origin}/api/auth/sign-in/social`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        origin,
        "x-forwarded-for": "127.0.0.1",
      },
      body: JSON.stringify({
        provider: "google",
        callbackURL: "/account",
        errorCallbackURL: "/login",
      }),
    }),
  );
  expect(response.status).toBe(200);
  const result = await response.json();
  const authorization = new URL(result.url);
  expect(authorization.origin).toBe("https://accounts.google.com");
  expect(authorization.searchParams.get("redirect_uri")).toBe(
    process.env.AUTH_GOOGLE_REDIRECT_URI ||
      `${origin}/api/auth/callback/google`,
  );
  expect(authorization.searchParams.get("scope")).toContain("email");
  expect(authorization.searchParams.get("code_challenge")).toBeTruthy();
  const state = authorization.searchParams.get("state");
  const cookie = response.headers
    .getSetCookie()
    .map((value) => value.split(";")[0])
    .join("; ");
  const canceled = new URL(`${origin}/api/auth/callback/google`);
  canceled.searchParams.set("state", state ?? "");
  canceled.searchParams.set("error", "access_denied");
  const redirect = await auth.handler(
    new Request(canceled, { headers: { cookie } }),
  );
  expect(redirect.headers.get("location")).toContain(
    "/login?error=access_denied",
  );
});

test("password signup and sign-in are disabled", async () => {
  for (const endpoint of ["sign-up/email", "sign-in/email"]) {
    const response = await auth.handler(
      new Request(`${origin}/api/auth/${endpoint}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          origin,
          "x-forwarded-for": "127.0.0.2",
        },
        body: JSON.stringify({
          email: "disabled@example.com",
          name: "Disabled",
          password: "not-a-real-password",
        }),
      }),
    );
    expect(response.status).toBe(400);
  }
});

test("downloads a small video to temporary storage and cleans it up", async () => {
  const directory = await mkdtemp(join(tmpdir(), "savebot-fixture-"));
  const fixture = join(directory, "sample.mp4");
  try {
    await new Promise<void>((resolve, reject) => {
      const child = spawn(
        binaries.ffmpeg,
        [
          "-y",
          "-f",
          "lavfi",
          "-i",
          "color=c=green:s=320x240:d=1",
          "-c:v",
          "libx264",
          "-pix_fmt",
          "yuv420p",
          fixture,
        ],
        { stdio: "ignore" },
      );
      child.on("error", reject);
      child.on("close", (code) =>
        code === 0 ? resolve() : reject(new Error(`FFmpeg exited ${code}`)),
      );
    });
    const server = Bun.serve({
      port: 0,
      fetch: async () =>
        new Response(await readFile(fixture), {
          headers: { "Content-Type": "video/mp4" },
        }),
    });
    try {
      const video = await downloadVideo(
        `http://127.0.0.1:${server.port}/sample.mp4`,
      );
      expect(video.mimeType).toBe("video/mp4");
      expect(video.size).toBeGreaterThan(0);
      expect((await stat(video.path)).isFile()).toBe(true);
      await video.cleanup();
      await expect(stat(video.path)).rejects.toThrow();
    } finally {
      server.stop(true);
    }
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});
