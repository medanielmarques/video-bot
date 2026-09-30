import { readFile } from "node:fs/promises";
import type { DownloadedVideo } from "@/lib/video/download";

function config() {
  const token = process.env.META_WHATSAPP_TOKEN;
  const phoneId = process.env.META_PHONE_NUMBER_ID;
  const version = process.env.META_API_VERSION;
  if (!token || !phoneId || !version) {
    throw new Error("Meta WhatsApp credentials are not configured");
  }
  return { token, base: `https://graph.facebook.com/${version}/${phoneId}` };
}

async function metaRequest(path: string, body: BodyInit, contentType?: string) {
  const { token, base } = config();
  const response = await fetch(`${base}/${path}`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      ...(contentType ? { "Content-Type": contentType } : {}),
    },
    body,
  });
  const result = await response.json().catch(() => null);
  if (!response.ok) {
    const detail = result?.error?.message ?? `HTTP ${response.status}`;
    throw new Error(`WhatsApp ${path} failed: ${detail}`);
  }
  return result;
}

export async function sendText(to: string, text: string): Promise<void> {
  await metaRequest(
    "messages",
    JSON.stringify({
      messaging_product: "whatsapp",
      to,
      type: "text",
      text: { body: text },
    }),
    "application/json",
  );
}

export async function sendVideo(
  to: string,
  video: DownloadedVideo,
): Promise<void> {
  const form = new FormData();
  form.set("messaging_product", "whatsapp");
  form.set("type", video.mimeType);
  form.set(
    "file",
    new Blob([await readFile(video.path)], { type: video.mimeType }),
    video.filename,
  );
  const uploaded = await metaRequest("media", form);
  if (!uploaded?.id || typeof uploaded.id !== "string") {
    throw new Error("WhatsApp upload returned no media ID");
  }
  await metaRequest(
    "messages",
    JSON.stringify({
      messaging_product: "whatsapp",
      to,
      type: "video",
      video: { id: uploaded.id },
    }),
    "application/json",
  );
}
