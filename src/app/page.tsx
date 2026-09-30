import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Download,
  Link2,
  Send,
} from "lucide-react";
import { headers } from "next/headers";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { auth } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { normalizePhone } from "@/lib/phone";

async function getCallToAction() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return { href: "/signup", label: "Try Save Bot" };
  const link = await getDb().query(
    "SELECT 1 FROM phone_links WHERE user_id = $1 AND verified_at IS NOT NULL",
    [session.user.id],
  );
  const bot = normalizePhone(process.env.WHATSAPP_BOT_NUMBER ?? "");
  if (link.rowCount && bot)
    return { href: `https://wa.me/${bot}`, label: "Open WhatsApp" };
  return { href: "/account", label: "Connect your number" };
}

export default async function Home() {
  const cta = await getCallToAction();
  return (
    <div className="min-h-screen bg-[#f8faf6] text-[#183b30]">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6 md:px-10">
        <Link
          href="/"
          className="flex items-center gap-2.5 text-xl font-bold tracking-tight"
        >
          <span className="flex size-9 items-center justify-center rounded-xl bg-[#173b30] text-white">
            <Download size={19} strokeWidth={2.4} />
          </span>
          Save Bot
        </Link>
        <nav className="flex items-center gap-5">
          <Link
            href="/login"
            className="hidden text-sm font-medium hover:underline sm:block"
          >
            Log in
          </Link>
          <Button asChild size="sm">
            <Link href={cta.href}>
              {cta.label} <ArrowUpRight size={15} />
            </Link>
          </Button>
        </nav>
      </header>

      <main>
        <section className="mx-auto grid max-w-6xl gap-14 px-6 pb-20 pt-16 md:grid-cols-[1fr_0.9fr] md:items-center md:gap-12 md:px-10 md:pb-28 md:pt-24">
          <div className="max-w-xl">
            <h1 className="text-[clamp(3.3rem,7vw,6.3rem)] leading-[0.99] font-semibold tracking-[-0.065em]">
              Send the link.
              <br />
              <span className="text-[#5d806b]">Get the video.</span>
            </h1>
            <p className="mt-8 max-w-md text-lg leading-relaxed text-[#60776b]">
              Drop a video link into WhatsApp. Save Bot sends the file back to
              the same chat.
            </p>
            <div className="mt-9 flex flex-col items-start gap-4 sm:flex-row sm:items-center">
              <Button asChild size="lg">
                <Link href={cta.href}>
                  {cta.label} <ArrowRight size={17} />
                </Link>
              </Button>
              <span className="text-sm text-[#7c8d82]">
                Private pilot · invited numbers only
              </span>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-[440px]">
            <div className="absolute -inset-7 rotate-[-4deg] rounded-[3rem] bg-[#e8f1e7]" />
            <div className="relative overflow-hidden rounded-[2rem] border border-[#d8e6d9] bg-[#f5f2e9] shadow-[0_25px_70px_rgba(22,65,42,0.14)]">
              <div className="flex items-center gap-3 border-b border-[#d9e2d8] bg-[#f8faf6] px-5 py-4">
                <div className="flex size-10 items-center justify-center rounded-full bg-[#dbe9d9] text-[#306449]">
                  <Download size={18} />
                </div>
                <div>
                  <p className="text-sm font-bold">Save Bot</p>
                  <p className="text-xs text-[#82958a]">WhatsApp chat</p>
                </div>
                <div className="ml-auto flex gap-1">
                  <span className="size-1 rounded-full bg-[#b0c1b4]" />
                  <span className="size-1 rounded-full bg-[#b0c1b4]" />
                  <span className="size-1 rounded-full bg-[#b0c1b4]" />
                </div>
              </div>
              <div className="flex min-h-[365px] flex-col gap-4 px-5 py-7">
                <span className="self-center rounded-full bg-[#e8e8df] px-3 py-1 text-[10px] font-medium tracking-wide text-[#899389]">
                  TODAY
                </span>
                <div className="max-w-[80%] self-end rounded-2xl rounded-tr-sm bg-[#d7f3cf] px-4 py-3 text-sm shadow-sm">
                  <span className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-[#477454]">
                    <Link2 size={12} /> You
                  </span>
                  instagram.com/reel/your-video
                </div>
                <div className="max-w-[80%] self-start rounded-2xl rounded-tl-sm bg-white px-4 py-3 text-sm shadow-sm">
                  Downloading...
                </div>
                <div className="w-[75%] max-w-[240px] self-start overflow-hidden rounded-2xl rounded-tl-sm bg-white shadow-sm">
                  <div className="relative flex h-28 items-center justify-center bg-gradient-to-br from-[#a8c7a2] via-[#6b9877] to-[#254f43]">
                    <div className="flex size-11 items-center justify-center rounded-full bg-white/90 text-[#254f43]">
                      <Check size={22} />
                    </div>
                    <span className="absolute bottom-3 left-3 rounded-md bg-black/35 px-1.5 py-0.5 text-[10px] text-white">
                      0:24
                    </span>
                  </div>
                  <div className="flex items-center gap-2 px-4 py-3 text-sm font-medium">
                    <Download size={15} /> video.mp4
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-3 border-t border-[#e4e8de] bg-[#f8faf6] px-5 py-4">
                <div className="flex-1 rounded-full bg-white px-4 py-2 text-xs text-[#a4b0a5]">
                  Message
                </div>
                <Send size={17} className="text-[#35754f]" />
              </div>
            </div>
          </div>
        </section>

        <section className="border-y border-[#e3eae1] bg-white px-6 py-20 md:py-24">
          <div className="mx-auto max-w-6xl md:px-4">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#6d9276]">
              Three steps
            </p>
            <h2 className="mt-4 max-w-lg text-3xl font-semibold tracking-tight md:text-4xl">
              One chat, start to finish.
            </h2>
            <div className="mt-11 grid gap-7 md:grid-cols-3 md:gap-12">
              {[
                [
                  "01",
                  "Copy a video link",
                  "From a public post you want to keep.",
                ],
                [
                  "02",
                  "Send it to Save Bot",
                  "Paste the link into your WhatsApp chat.",
                ],
                [
                  "03",
                  "Get the file",
                  "The video comes back in that same chat.",
                ],
              ].map(([number, title, detail]) => (
                <div key={number} className="border-t border-[#cfddd0] pt-5">
                  <span className="text-xs font-bold text-[#62a777]">
                    {number}
                  </span>
                  <h3 className="mt-5 text-xl font-semibold tracking-tight">
                    {title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#708479]">
                    {detail}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="mx-auto flex max-w-6xl flex-col gap-8 px-6 py-20 md:flex-row md:items-end md:justify-between md:px-10 md:py-28">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#6d9276]">
              The private pilot
            </p>
            <h2 className="mt-4 max-w-xl text-3xl font-semibold tracking-tight md:text-4xl">
              Keep the file in the chat.
            </h2>
            <p className="mt-4 max-w-xl text-[#708479]">
              Start with a public Instagram, TikTok or YouTube link. Some posts
              may be unavailable or too large to send through WhatsApp.
            </p>
          </div>
          <Button asChild variant="outline">
            <Link href={cta.href}>
              {cta.label} <ArrowUpRight size={16} />
            </Link>
          </Button>
        </section>
      </main>
      <footer className="border-t border-[#e3eae1] px-6 py-7 text-sm text-[#819186]">
        <div className="mx-auto flex max-w-6xl items-center justify-between md:px-4">
          <span>© Save Bot</span>
          <span>Send a link. Keep the video.</span>
        </div>
      </footer>
    </div>
  );
}
