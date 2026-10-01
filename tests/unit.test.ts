import { expect, test } from "bun:test";
import { createHmac } from "node:crypto";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { sendMagicLinkEmail } from "../src/lib/auth-email";
import { extractVideoUrl } from "../src/lib/video/url";
import { sendVideo } from "../src/lib/whatsapp/client";
import {
  parseIncomingMessages,
  verifyWebhookSignature,
} from "../src/lib/whatsapp/webhook";

test("sends a sign-in email through Resend and does not hide delivery failures", async () => {
  const originalFetch = globalThis.fetch;
  const originalKey = process.env.RESEND_API_KEY;
  const originalFrom = process.env.RESEND_FROM_EMAIL;
  const originalName = process.env.RESEND_FROM_NAME;
  process.env.RESEND_API_KEY = "test-resend-key";
  process.env.RESEND_FROM_EMAIL = "signin@example.com";
  process.env.RESEND_FROM_NAME = "Video Bot";
  const url =
    "https://savebot.example/api/auth/magic-link/verify?token=test-token&callbackURL=%2Faccount";
  try {
    let payload: Record<string, unknown> | undefined;
    globalThis.fetch = (async (input, init) => {
      expect(String(input)).toBe("https://api.resend.com/emails");
      expect(new Headers(init?.headers).get("Authorization")).toBe(
        "Bearer test-resend-key",
      );
      payload = JSON.parse(String(init?.body));
      return Response.json({ id: "email-test" });
    }) as typeof fetch;
    await sendMagicLinkEmail({ email: "reader@example.com", url });
    expect(payload?.from).toBe("Video Bot <signin@example.com>");
    expect(payload?.to).toEqual(["reader@example.com"]);
    expect(payload?.text).toContain(url);
    expect(payload?.html).toContain("&amp;callbackURL=");
    expect(payload?.text).toContain("10 minutes");

    globalThis.fetch = (async () =>
      Response.json(
        { message: "Provider detail containing a private token" },
        { status: 422 },
      )) as unknown as typeof fetch;
    await expect(
      sendMagicLinkEmail({ email: "reader@example.com", url }),
    ).rejects.toThrow("We couldn't send your sign-in link");
    globalThis.fetch = (async () => {
      throw new Error("Network failure");
    }) as unknown as typeof fetch;
    await expect(
      sendMagicLinkEmail({ email: "reader@example.com", url }),
    ).rejects.toThrow("We couldn't send your sign-in link");
    delete process.env.RESEND_API_KEY;
    await expect(
      sendMagicLinkEmail({ email: "reader@example.com", url }),
    ).rejects.toThrow("We couldn't send your sign-in link");
  } finally {
    globalThis.fetch = originalFetch;
    for (const [key, value] of Object.entries({
      RESEND_API_KEY: originalKey,
      RESEND_FROM_EMAIL: originalFrom,
      RESEND_FROM_NAME: originalName,
    })) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  }
});

test("accepts supported public URL hosts and rejects lookalikes", () => {
  expect(extractVideoUrl("See https://www.instagram.com/reel/abc123/")).toBe(
    "https://www.instagram.com/reel/abc123/",
  );
  expect(extractVideoUrl("https://youtu.be/abc123")).toBe(
    "https://youtu.be/abc123",
  );
  expect(
    extractVideoUrl("https://instagram.com.evil.test/reel/abc"),
  ).toBeNull();
  expect(
    extractVideoUrl("https://user:pass@youtube.com/watch?v=abc"),
  ).toBeNull();
  expect(extractVideoUrl("http://www.tiktok.com/video/abc")).toBeNull();
});

test("checks Meta's signature over the raw body", () => {
  process.env.META_APP_SECRET = "test-app-secret";
  const body = '{"object":"whatsapp_business_account"}';
  const signature = `sha256=${createHmac("sha256", "test-app-secret").update(body).digest("hex")}`;
  expect(verifyWebhookSignature(body, signature)).toBe(true);
  expect(verifyWebhookSignature(`${body} `, signature)).toBe(false);
  expect(verifyWebhookSignature(body, "sha256=garbage")).toBe(false);
});

test("reads text messages and ignores status events", () => {
  const messages = parseIncomingMessages({
    object: "whatsapp_business_account",
    entry: [
      {
        changes: [
          {
            value: {
              messages: [
                {
                  id: "wamid.1",
                  from: "5511999999999",
                  type: "text",
                  text: { body: "https://youtu.be/abc" },
                },
              ],
            },
          },
          { value: { statuses: [{ id: "wamid.2", status: "delivered" }] } },
        ],
      },
    ],
  });
  expect(messages).toEqual([
    { id: "wamid.1", from: "5511999999999", text: "https://youtu.be/abc" },
  ]);
});

test("uploads media and sends the returned media ID to WhatsApp", async () => {
  process.env.META_WHATSAPP_TOKEN = "test-token";
  process.env.META_PHONE_NUMBER_ID = "123456";
  process.env.META_API_VERSION = "v23.0";
  const directory = await mkdtemp(join(tmpdir(), "savebot-media-test-"));
  const path = join(directory, "video.mp4");
  await writeFile(path, Buffer.from("test-video"));
  const originalFetch = globalThis.fetch;
  const calls: Array<{ url: string; body: BodyInit | null | undefined }> = [];
  try {
    globalThis.fetch = (async (input, init) => {
      calls.push({ url: String(input), body: init?.body });
      return Response.json(
        calls.length === 1
          ? { id: "media-123" }
          : { messages: [{ id: "sent-123" }] },
      );
    }) as typeof fetch;
    await sendVideo("5511999999999", {
      path,
      filename: "video.mp4",
      mimeType: "video/mp4",
      size: 10,
      cleanup: async () => {},
    });
    expect(calls.map((call) => call.url)).toEqual([
      "https://graph.facebook.com/v23.0/123456/media",
      "https://graph.facebook.com/v23.0/123456/messages",
    ]);
    expect((calls[0].body as FormData).get("messaging_product")).toBe(
      "whatsapp",
    );
    expect(JSON.parse(String(calls[1].body)).video.id).toBe("media-123");
  } finally {
    globalThis.fetch = originalFetch;
    await rm(directory, { recursive: true, force: true });
  }
});
