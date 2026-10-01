import { and, eq, lt, sql } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { webhookMessages } from "@/lib/db/schema";
import { isAllowedPhone } from "@/lib/phone";
import { confirmPhoneLink, isVerifiedSender } from "@/lib/phone-link";
import { downloadVideo, UnsendableVideoError } from "@/lib/video/download";
import { extractVideoUrl } from "@/lib/video/url";
import { sendText, sendVideo } from "@/lib/whatsapp/client";
import type { IncomingMessage } from "@/lib/whatsapp/webhook";

export async function claimMessage(
  message: IncomingMessage,
): Promise<"claimed" | "duplicate" | "busy"> {
  if (!isAllowedPhone(message.from)) return "duplicate";
  await getDb()
    .update(webhookMessages)
    .set({ status: "failed", finishedAt: sql`now()` })
    .where(
      and(
        eq(webhookMessages.sender, message.from),
        eq(webhookMessages.status, "processing"),
        lt(webhookMessages.createdAt, sql`now() - interval '6 minutes'`),
      ),
    );
  const inserted = await getDb()
    .insert(webhookMessages)
    .values({
      messageId: message.id,
      sender: message.from,
      status: "processing",
    })
    .onConflictDoNothing()
    .returning({ messageId: webhookMessages.messageId });
  if (inserted.length === 1) return "claimed";
  const previous = await getDb()
    .select({ messageId: webhookMessages.messageId })
    .from(webhookMessages)
    .where(eq(webhookMessages.messageId, message.id));
  return previous.length === 1 ? "duplicate" : "busy";
}

export async function processMessage(message: IncomingMessage): Promise<void> {
  let outcome: "done" | "failed" = "done";
  try {
    console.info(
      JSON.stringify({
        event: "whatsapp_received",
        messageId: message.id,
        sender: message.from,
      }),
    );
    if (/^SAVE\s+/i.test(message.text.trim())) {
      const verified = await confirmPhoneLink(message.from, message.text);
      await sendText(
        message.from,
        verified
          ? "Number connected. Send me a video link."
          : "Code invalid or expired. Try again from your account.",
      );
      return;
    }
    if (!(await isVerifiedSender(message.from))) {
      await sendText(
        message.from,
        "Connect this number to your Video Bot account first.",
      );
      return;
    }
    const url = extractVideoUrl(message.text);
    if (!url) {
      await sendText(message.from, "Send me a video link.");
      return;
    }
    console.info(
      JSON.stringify({
        event: "download_started",
        messageId: message.id,
        sourceHost: new URL(url).hostname,
      }),
    );
    await sendText(message.from, "Downloading...");
    const video = await downloadVideo(url);
    try {
      console.info(
        JSON.stringify({
          event: "download_completed",
          messageId: message.id,
          bytes: video.size,
        }),
      );
      console.info(
        JSON.stringify({
          event: "whatsapp_upload_started",
          messageId: message.id,
        }),
      );
      await sendVideo(message.from, video);
      console.info(
        JSON.stringify({
          event: "whatsapp_send_completed",
          messageId: message.id,
        }),
      );
    } finally {
      await video.cleanup();
      console.info(
        JSON.stringify({
          event: "temporary_files_cleaned",
          messageId: message.id,
        }),
      );
    }
  } catch (error) {
    outcome = "failed";
    console.error(
      JSON.stringify({
        event: "processing_failed",
        messageId: message.id,
        error: String(error),
      }),
    );
    try {
      await sendText(
        message.from,
        error instanceof UnsendableVideoError
          ? "This video is too large or isn't supported on WhatsApp."
          : "Couldn't download this one. Try another link.",
      );
    } catch (sendError) {
      console.error(
        JSON.stringify({
          event: "error_reply_failed",
          messageId: message.id,
          error: String(sendError),
        }),
      );
    }
  } finally {
    await getDb()
      .update(webhookMessages)
      .set({ status: outcome, finishedAt: sql`now()` })
      .where(eq(webhookMessages.messageId, message.id));
  }
}
