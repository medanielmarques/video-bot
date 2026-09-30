import { after } from "next/server";
import { sendText } from "@/lib/whatsapp/client";
import { claimMessage, processMessage } from "@/lib/whatsapp/processor";
import {
  parseIncomingMessages,
  verifyWebhookSignature,
} from "@/lib/whatsapp/webhook";

export const runtime = "nodejs";
export const maxDuration = 300;

export async function GET(request: Request) {
  const url = new URL(request.url);
  const mode = url.searchParams.get("hub.mode");
  const token = url.searchParams.get("hub.verify_token");
  const challenge = url.searchParams.get("hub.challenge");
  if (
    mode === "subscribe" &&
    token &&
    token === process.env.META_VERIFY_TOKEN &&
    challenge
  ) {
    return new Response(challenge, { status: 200 });
  }
  return new Response("Forbidden", { status: 403 });
}

export async function POST(request: Request) {
  const body = await request.text();
  if (body.length > 256_000)
    return new Response("Payload too large", { status: 413 });
  if (
    !verifyWebhookSignature(body, request.headers.get("x-hub-signature-256"))
  ) {
    return new Response("Forbidden", { status: 403 });
  }
  let payload: unknown;
  try {
    payload = JSON.parse(body);
  } catch {
    return new Response("Invalid JSON", { status: 400 });
  }
  const messages = parseIncomingMessages(payload);
  for (const message of messages) {
    const claim = await claimMessage(message);
    if (claim === "claimed") {
      after(() => processMessage(message));
    } else if (claim === "busy") {
      after(async () => {
        try {
          await sendText(
            message.from,
            "Still working on a video. Send this link again in a moment.",
          );
        } catch (error) {
          console.error(
            JSON.stringify({
              event: "busy_reply_failed",
              messageId: message.id,
              error: String(error),
            }),
          );
        }
      });
    }
  }
  return Response.json({ received: true });
}
