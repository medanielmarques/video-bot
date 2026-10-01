import { APIError } from "better-auth/api";
import { siteDetails } from "@/lib/site-details";

export const magicLinkExpiresIn = 10 * 60;

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (character) => {
    const entities: Record<string, string> = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };
    return entities[character];
  });
}

export async function sendMagicLinkEmail({
  email,
  url,
}: {
  email: string;
  url: string;
}) {
  const apiKey = process.env.RESEND_API_KEY;
  const fromEmail = process.env.RESEND_FROM_EMAIL;
  const fromName = process.env.RESEND_FROM_NAME || "Video Bot";
  if (!apiKey || !fromEmail) {
    throw new APIError("INTERNAL_SERVER_ERROR", {
      code: "EMAIL_DELIVERY_FAILED",
      message: "We couldn't send your sign-in link. Please try again later.",
    });
  }

  const safeUrl = escapeHtml(url);
  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      signal: AbortSignal.timeout(10_000),
      body: JSON.stringify({
        from: `${fromName} <${fromEmail}>`,
        to: [email],
        reply_to: siteDetails.supportEmail,
        subject: "Your Video Bot sign-in link",
        text: `Sign in to Video Bot\n\nOpen this link to sign in: ${url}\n\nThis link expires in ${magicLinkExpiresIn / 60} minutes and can be used once. If you didn't request it, you can ignore this email.`,
        html: `<!doctype html><html lang="en"><body style="margin:0;background:#fafaf5;font-family:Arial,sans-serif;color:#183b30"><div style="max-width:440px;margin:0 auto;padding:40px 24px"><p style="font-size:18px;font-weight:700">Video Bot</p><h1 style="margin-top:32px;font-size:26px">Your sign-in link</h1><p style="font-size:15px;line-height:1.6">Click below to sign in to Video Bot. No password needed.</p><p style="margin:28px 0"><a href="${safeUrl}" style="display:inline-block;background:#173b30;color:#fff;border-radius:10px;padding:14px 24px;font-weight:700;text-decoration:none">Sign in to Video Bot</a></p><p style="font-size:13px;line-height:1.6">This link expires in ${magicLinkExpiresIn / 60} minutes and can be used once. If you didn't request it, you can ignore this email.</p><p style="margin-top:28px;font-size:12px;line-height:1.6;color:#60705c">If the button doesn't work, copy this link into your browser:<br><a href="${safeUrl}" style="color:#183b30;word-break:break-all">${safeUrl}</a></p></div></body></html>`,
      }),
    });
    if (!response.ok) throw new Error("Resend did not accept the email");
    const result = (await response.json()) as { id?: string };
    if (!result.id) throw new Error("Resend did not return an email ID");
  } catch {
    throw new APIError("INTERNAL_SERVER_ERROR", {
      code: "EMAIL_DELIVERY_FAILED",
      message: "We couldn't send your sign-in link. Please try again later.",
    });
  }
}
