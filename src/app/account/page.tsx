import { eq } from "drizzle-orm";
import { headers } from "next/headers";
import Link from "next/link";
import { redirect } from "next/navigation";
import { PhoneLinkForm, SignOutButton } from "@/components/account-actions";
import { Button } from "@/components/ui/button";
import { auth } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { phoneLinks } from "@/lib/db/schema";
import { normalizePhone } from "@/lib/phone";

export default async function AccountPage() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/login");
  const [link] = await getDb()
    .select({
      phoneNumber: phoneLinks.phoneNumber,
      verifiedAt: phoneLinks.verifiedAt,
    })
    .from(phoneLinks)
    .where(eq(phoneLinks.userId, session.user.id));
  const bot = normalizePhone(process.env.WHATSAPP_BOT_NUMBER ?? "");

  return (
    <main className="mx-auto min-h-screen max-w-2xl px-6 py-9 md:py-14">
      <header className="flex items-center justify-between">
        <Link href="/" className="text-xl font-bold">
          Video Bot
        </Link>
        <SignOutButton />
      </header>
      <div className="mt-20">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#6d9276]">
          Your account
        </p>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight">
          {session.user.name
            ? `Hi, ${session.user.name}.`
            : "Welcome to Video Bot."}
        </h1>
        <p className="mt-3 text-sm text-[#718579]">{session.user.email}</p>
      </div>
      <section className="mt-12 border-t border-[#dce8dc] pt-8">
        <h2 className="text-2xl font-semibold tracking-tight">
          WhatsApp number
        </h2>
        {link?.verifiedAt ? (
          <div className="mt-6">
            <p className="text-sm text-[#617b68]">
              Connected:{" "}
              <strong className="text-[#183b30]">+{link.phoneNumber}</strong>
            </p>
            <p className="mt-3 text-sm text-[#617b68]">
              Send a public video link to Video Bot to get the file back.
            </p>
            {bot && (
              <Button asChild className="mt-6">
                <Link
                  href={`https://wa.me/${bot}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Open WhatsApp
                </Link>
              </Button>
            )}
          </div>
        ) : (
          <>
            <p className="mt-3 text-sm text-[#617b68]">
              Connect your WhatsApp number before sending video links.
            </p>
            <PhoneLinkForm />
          </>
        )}
      </section>
    </main>
  );
}
