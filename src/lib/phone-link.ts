import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import {
  and,
  DrizzleQueryError,
  eq,
  gt,
  isNotNull,
  isNull,
  sql,
} from "drizzle-orm";
import { getDb } from "@/lib/db";
import { phoneLinks } from "@/lib/db/schema";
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

  const [existing] = await getDb()
    .select({
      phoneNumber: phoneLinks.phoneNumber,
      verifiedAt: phoneLinks.verifiedAt,
    })
    .from(phoneLinks)
    .where(eq(phoneLinks.userId, userId));
  if (existing?.verifiedAt && existing.phoneNumber === phone) {
    return { error: "This number is already connected." } as const;
  }

  const code = randomBytes(5).toString("hex").toUpperCase();
  try {
    const values = {
      userId,
      phoneNumber: phone,
      codeHash: hashCode(code),
      codeExpiresAt: sql`now() + interval '10 minutes'`,
      verifiedAt: null,
    };
    await getDb()
      .insert(phoneLinks)
      .values(values)
      .onConflictDoUpdate({
        target: phoneLinks.userId,
        set: {
          phoneNumber: values.phoneNumber,
          codeHash: values.codeHash,
          codeExpiresAt: values.codeExpiresAt,
          verifiedAt: null,
        },
      });
  } catch (error) {
    const cause = error instanceof DrizzleQueryError ? error.cause : error;
    if ((cause as { code?: string } | undefined)?.code === "23505") {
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

  const [link] = await getDb()
    .select({ userId: phoneLinks.userId, codeHash: phoneLinks.codeHash })
    .from(phoneLinks)
    .where(
      and(
        eq(phoneLinks.phoneNumber, sender),
        isNull(phoneLinks.verifiedAt),
        gt(phoneLinks.codeExpiresAt, sql`now()`),
        isNotNull(phoneLinks.codeHash),
      ),
    );
  const stored = link?.codeHash;
  if (!stored) return false;
  const received = hashCode(match[1].toUpperCase());
  if (
    !timingSafeEqual(Buffer.from(stored, "hex"), Buffer.from(received, "hex"))
  ) {
    return false;
  }
  const updated = await getDb()
    .update(phoneLinks)
    .set({ verifiedAt: sql`now()`, codeHash: null, codeExpiresAt: null })
    .where(
      and(
        eq(phoneLinks.userId, link.userId),
        eq(phoneLinks.phoneNumber, sender),
        eq(phoneLinks.codeHash, stored),
        isNull(phoneLinks.verifiedAt),
        gt(phoneLinks.codeExpiresAt, sql`now()`),
      ),
    )
    .returning({ userId: phoneLinks.userId });
  return updated.length === 1;
}

export async function isVerifiedSender(sender: string): Promise<boolean> {
  if (!isAllowedPhone(sender)) return false;
  const result = await getDb()
    .select({ userId: phoneLinks.userId })
    .from(phoneLinks)
    .where(
      and(eq(phoneLinks.phoneNumber, sender), isNotNull(phoneLinks.verifiedAt)),
    );
  return result.length === 1;
}
