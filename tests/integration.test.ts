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
afterAll(async () => {
  for (const id of users)
    await getDb().query('DELETE FROM "user" WHERE id = $1', [id]);
  await getDb().end();
});

test("account number verification and webhook idempotency", async () => {
  process.env.ALLOWED_WHATSAPP_NUMBERS = "5511999999999";
  process.env.WHATSAPP_BOT_NUMBER = "15551234567";
  const email = `savebot-test-${crypto.randomUUID()}@example.com`;
  const signup = await auth.api.signUpEmail({
    body: { name: "Test Pilot", email, password: "TestPassword123!" },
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
