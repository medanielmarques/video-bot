import { createHmac, timingSafeEqual } from "node:crypto";

export type IncomingMessage = {
  id: string;
  from: string;
  text: string;
};

export function verifyWebhookSignature(
  body: string,
  signature: string | null,
): boolean {
  const secret = process.env.META_APP_SECRET;
  if (!secret || !signature || !/^sha256=[0-9a-f]{64}$/i.test(signature))
    return false;
  const expected = createHmac("sha256", secret).update(body).digest();
  const supplied = Buffer.from(signature.slice(7), "hex");
  return (
    supplied.length === expected.length && timingSafeEqual(supplied, expected)
  );
}

export function parseIncomingMessages(payload: unknown): IncomingMessage[] {
  if (!payload || typeof payload !== "object") return [];
  const root = payload as {
    object?: unknown;
    entry?: Array<{ changes?: Array<{ value?: { messages?: unknown[] } }> }>;
  };
  if (root.object !== "whatsapp_business_account" || !Array.isArray(root.entry))
    return [];
  const result: IncomingMessage[] = [];
  for (const entry of root.entry) {
    for (const change of entry.changes ?? []) {
      for (const raw of change.value?.messages ?? []) {
        if (!raw || typeof raw !== "object") continue;
        const message = raw as {
          id?: unknown;
          from?: unknown;
          type?: unknown;
          text?: { body?: unknown };
        };
        if (
          message.type === "text" &&
          typeof message.id === "string" &&
          typeof message.from === "string" &&
          typeof message.text?.body === "string"
        ) {
          result.push({
            id: message.id,
            from: message.from,
            text: message.text.body,
          });
        }
      }
    }
  }
  return result;
}
