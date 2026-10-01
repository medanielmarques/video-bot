import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { getDb } from "@/lib/db";
import { isAllowedPhone, normalizePhone } from "@/lib/phone";

const CODE_LIFETIME_MINUTES = 10;

function hashCode(code: string): string {
  return createHash("sha256").update(code).digest("hex");
}

export async function beginPhoneLink(userId: string, rawPhone: string) {
  const phone = normalizePhone(rawPhone);
  if (!phone || !isAllowedPhone(phone)) {
    return {
      error:
        "We couldn't connect this number. Check the country code or contact support.",
    } as const;
  }
  const botNumber = normalizePhone(process.env.WHATSAPP_BOT_NUMBER ?? "");
  if (!botNumber) {
    throw new Error("WHATSAPP_BOT_NUMBER is required");
  }

  const existing = await getDb().query<{
    phone_number: string;
    verified_at: Date | null;
  }>("SELECT phone_number, verified_at FROM phone_links WHERE user_id = $1", [
    userId,
  ]);
  if (
    existing.rows[0]?.verified_at &&
    existing.rows[0].phone_number === phone
  ) {
    return { error: "This number is already connected." } as const;
  }

  const code = randomBytes(5).toString("hex").toUpperCase();
  try {
    await getDb().query(
      `INSERT INTO phone_links (user_id, phone_number, code_hash, code_expires_at)
       VALUES ($1, $2, $3, now() + interval '10 minutes')
       ON CONFLICT (user_id) DO UPDATE SET
         phone_number = EXCLUDED.phone_number,
         code_hash = EXCLUDED.code_hash,
         code_expires_at = EXCLUDED.code_expires_at,
         verified_at = NULL`,
      [userId, phone, hashCode(code)],
    );
  } catch (error) {
    if ((error as { code?: string }).code === "23505") {
      return { error: "This number is connected to another account." } as const;
    }
    throw error;
  }

  const text = encodeURIComponent(`SAVE ${code}`);
  return {
    url: `https://wa.me/${botNumber}?text=${text}`,
    expiresInMinutes: CODE_LIFETIME_MINUTES,
  } as const;
}

export async function confirmPhoneLink(
  sender: string,
  text: string,
): Promise<boolean> {
  const match = /^SAVE\s+([0-9A-F]{10})$/i.exec(text.trim());
  if (!match || !isAllowedPhone(sender)) return false;

  const result = await getDb().query<{ user_id: string; code_hash: string }>(
    `SELECT user_id, code_hash FROM phone_links
     WHERE phone_number = $1 AND verified_at IS NULL AND code_expires_at > now() AND code_hash IS NOT NULL`,
    [sender],
  );
  const stored = result.rows[0]?.code_hash;
  if (!stored) return false;
  const received = hashCode(match[1].toUpperCase());
  if (
    !timingSafeEqual(Buffer.from(stored, "hex"), Buffer.from(received, "hex"))
  ) {
    return false;
  }
  const updated = await getDb().query(
    `UPDATE phone_links SET verified_at = now(), code_hash = NULL, code_expires_at = NULL
     WHERE user_id = $1 AND phone_number = $2 AND code_hash = $3
       AND verified_at IS NULL AND code_expires_at > now()`,
    [result.rows[0].user_id, sender, stored],
  );
  return updated.rowCount === 1;
}

export async function isVerifiedSender(sender: string): Promise<boolean> {
  if (!isAllowedPhone(sender)) return false;
  const result = await getDb().query(
    "SELECT 1 FROM phone_links WHERE phone_number = $1 AND verified_at IS NOT NULL",
    [sender],
  );
  return result.rowCount === 1;
}
