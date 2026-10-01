import { afterAll, expect, test } from "bun:test";
import { spawn } from "node:child_process";
import { mkdtemp, readFile, rm, stat } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { auth } from "../src/lib/auth";
import { getDb } from "../src/lib/db";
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
  for (const id of users)
    await getDb().query('DELETE FROM "user" WHERE id = $1', [id]);
  for (const email of emails)
    await getDb().query("DELETE FROM verification WHERE value LIKE $1", [
      `%${email}%`,
    ]);
  await getDb().end();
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
  await getDb().query(
    'UPDATE "user" SET "emailVerified" = false WHERE id = $1',
    [userId],
  );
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
  expect(await claimMessage(message)).toBe("claimed");
  expect(await claimMessage(message)).toBe("duplicate");
  expect(
    await claimMessage({ ...message, id: `wamid.${crypto.randomUUID()}` }),
  ).toBe("busy");
  await getDb().query("DELETE FROM webhook_messages WHERE message_id = $1", [
    message.id,
  ]);
});

test("magic links create a session once, preserve existing accounts, and reject expired links", async () => {
  const email = `savebot-auth-${crypto.randomUUID()}@example.com`;
  const link = await requestMagicLink(email);
  const token = link.searchParams.get("token");
  expect(token).toBeTruthy();
  const records = await getDb().query(
    "SELECT identifier FROM verification WHERE value LIKE $1",
    [`%${email}%`],
  );
  expect(records.rowCount).toBe(1);
  expect(records.rows[0].identifier).not.toContain(token);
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
  await getDb().query(
    'UPDATE verification SET "expiresAt" = $1 WHERE value LIKE $2',
    [new Date(Date.now() - 60_000), `%${email}%`],
  );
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
