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

const questions = [
  {
    question: "Do I need to install anything?",
    answer:
      "No extra app. Save Bot works in WhatsApp. You do need to create a Save Bot account and connect your invited WhatsApp number first.",
  },
  {
    question: "Which links can I send?",
    answer:
      "Public Instagram, TikTok and YouTube links. Private posts and links from other sites aren't supported.",
  },
  {
    question: "Will every public video work?",
    answer:
      "No. A post may block downloads, be unavailable, or produce a file too large for WhatsApp. If that happens, the bot sends a short error message instead.",
  },
  {
    question: "Can I use Save Bot today?",
    answer:
      "Save Bot is in a private pilot. You can create an account, but the bot only accepts invited WhatsApp numbers for now.",
  },
];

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
    <div className="min-h-screen overflow-x-hidden bg-[#f8faf6] text-[#183b30]">
      <header className="mx-auto flex max-w-7xl items-center justify-between px-6 py-6 lg:px-10">
        <Link
          href="/"
          className="flex items-center gap-2.5 text-xl font-bold tracking-tight"
        >
          <span className="flex size-9 items-center justify-center rounded-xl bg-[#173b30] text-white">
            <Download size={19} strokeWidth={2.4} />
          </span>
          Save Bot
        </Link>
        <nav
          aria-label="Main navigation"
          className="flex items-center gap-5 lg:gap-8"
        >
          <Link
            href="#how-it-works"
            className="hidden text-sm font-medium hover:text-[#4d8061] md:block"
          >
            How it works
          </Link>
          <Link
            href="#questions"
            className="hidden text-sm font-medium hover:text-[#4d8061] md:block"
          >
            Questions
          </Link>
          <Link
            href="#pricing"
            className="hidden text-sm font-medium hover:text-[#4d8061] md:block"
          >
            Pricing
          </Link>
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
        <section className="mx-auto grid max-w-7xl items-center gap-16 bg-[radial-gradient(ellipse_at_85%_40%,rgba(213,232,207,0.55),transparent_48%)] px-6 pb-24 pt-14 lg:grid-cols-[minmax(0,1.12fr)_minmax(0,0.88fr)] lg:gap-12 lg:px-10 lg:pb-32 lg:pt-24">
          <div className="min-w-0">
            <p className="mb-7 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-[#527963]">
              <span className="size-1.5 rounded-full bg-[#5b9a70]" />
              Video downloads in WhatsApp
            </p>
            <h1 className="text-[clamp(2.65rem,6.1vw,5.75rem)] leading-[1.02] font-semibold tracking-[-0.065em]">
              <span className="block whitespace-nowrap">Send the link.</span>
              <span className="block whitespace-nowrap text-[#5d806b]">
                Get the video.
              </span>
            </h1>
            <p className="mt-8 max-w-md text-lg leading-relaxed text-[#526e5e] sm:text-xl">
              Drop a video link into WhatsApp. Save Bot sends the file back to
              the same chat.
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-x-5 gap-y-3">
              <Button asChild size="lg">
                <Link href={cta.href}>
                  {cta.label} <ArrowRight size={17} />
                </Link>
              </Button>
              <span className="text-sm text-[#647c6e]">
                Private pilot. Invited numbers only.
              </span>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-[440px]">
            <div className="absolute -inset-3 rotate-[-3deg] rounded-[2.6rem] bg-[#e5eee3] sm:-inset-6" />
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
              <div className="flex min-h-[345px] flex-col gap-4 px-4 py-6 sm:px-5">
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

        <div className="border-y border-[#dce7da] bg-[#edf3eb] px-6 py-5 lg:px-10">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-8 gap-y-3 text-sm">
            <span className="font-semibold text-[#345a43]">
              Made for public video links from
            </span>
            <span className="font-medium">Instagram</span>
            <span className="font-medium">TikTok</span>
            <span className="font-medium">YouTube</span>
            <span className="text-[#607967]">
              Some posts may be unavailable or too large to send.
            </span>
          </div>
        </div>

        <section
          id="how-it-works"
          className="scroll-mt-8 bg-white px-6 py-24 lg:px-10 lg:py-32"
        >
          <div className="mx-auto max-w-7xl">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#5b8266]">
              How it works
            </p>
            <h2 className="mt-5 max-w-xl text-4xl font-semibold leading-[1.12] tracking-[-0.045em] sm:text-5xl">
              Your video, back in the chat.
            </h2>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-[#557061]">
              A saved link still depends on the original post. Save Bot sends
              the video file to your WhatsApp conversation, where you can find
              it again.
            </p>
            <div className="mt-16 grid gap-8 md:grid-cols-3 md:gap-10">
              {[
                [
                  "01",
                  "Copy a public video link",
                  "Instagram, TikTok or YouTube. Grab the link to the post you want.",
                ],
                [
                  "02",
                  "Send it in WhatsApp",
                  "Paste it into your chat with Save Bot. That's the whole request.",
                ],
                [
                  "03",
                  "Get the video back",
                  "When the download works, an MP4 arrives in the same chat.",
                ],
              ].map(([number, title, detail]) => (
                <div key={number} className="border-t border-[#cbdace] pt-5">
                  <span className="text-xs font-bold text-[#49835a]">
                    {number}
                  </span>
                  <h3 className="mt-8 text-xl font-semibold tracking-tight">
                    {title}
                  </h3>
                  <p className="mt-3 max-w-xs text-sm leading-relaxed text-[#627c6b]">
                    {detail}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="px-6 py-24 lg:px-10 lg:py-32">
          <div className="mx-auto max-w-7xl">
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#5b8266]">
                The difference
              </p>
              <h2 className="mt-5 text-4xl font-semibold leading-[1.12] tracking-[-0.045em] sm:text-5xl">
                A link is not the video.
              </h2>
              <p className="mt-5 text-lg leading-relaxed text-[#557061]">
                Save a link and you still need the original post. Get the MP4
                and the file is right there in your WhatsApp chat.
              </p>
            </div>
            <div className="mx-auto mt-14 grid max-w-5xl overflow-hidden rounded-[1.75rem] border border-[#d9e4d8] bg-white shadow-[0_18px_50px_rgba(31,64,43,0.08)] md:grid-cols-2">
              <div className="border-b border-[#d9e4d8] p-7 sm:p-10 md:border-b-0 md:border-r">
                <p className="text-xs font-bold uppercase tracking-[0.13em] text-[#7d8b7f]">
                  Save the link
                </p>
                <div className="mt-7 flex min-h-36 items-center rounded-2xl border border-[#e1e7df] bg-[#f8faf6] px-5 text-sm text-[#6c8273]">
                  <Link2 size={18} className="mr-3 shrink-0" />
                  <span className="truncate">
                    instagram.com/reel/your-video
                  </span>
                </div>
                <h3 className="mt-8 text-xl font-semibold tracking-tight">
                  You keep the address.
                </h3>
                <p className="mt-3 leading-relaxed text-[#627c6b]">
                  Open it later and you still depend on the post being there.
                </p>
              </div>
              <div className="bg-[#e9f2e7] p-7 sm:p-10">
                <p className="text-xs font-bold uppercase tracking-[0.13em] text-[#3b7850]">
                  Send it to Save Bot
                </p>
                <div className="mt-7 flex min-h-36 items-center justify-between gap-4 rounded-2xl border border-[#cbdcc9] bg-white px-5 shadow-sm">
                  <div className="flex items-center gap-3">
                    <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-[#e2eee0] text-[#316746]">
                      <Download size={21} />
                    </span>
                    <div>
                      <p className="font-semibold">video.mp4</p>
                      <p className="mt-1 text-xs text-[#6b8272]">
                        In your WhatsApp chat
                      </p>
                    </div>
                  </div>
                  <Check size={20} className="shrink-0 text-[#3d8356]" />
                </div>
                <h3 className="mt-8 text-xl font-semibold tracking-tight">
                  You get the file.
                </h3>
                <p className="mt-3 leading-relaxed text-[#52715e]">
                  When the download works, the MP4 comes back to the chat where
                  you sent the link.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section
          id="pricing"
          className="scroll-mt-8 border-y border-[#dce7da] bg-[#f5f5ee] px-6 py-24 lg:px-10 lg:py-32"
        >
          <div className="mx-auto max-w-7xl text-center">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#5b8266]">
              Pricing
            </p>
            <h2 className="mt-5 text-4xl font-semibold leading-[1.12] tracking-[-0.045em] sm:text-5xl">
              Free during the private pilot.
            </h2>
            <p className="mx-auto mt-5 max-w-xl text-lg leading-relaxed text-[#557061]">
              There is no paid plan or checkout yet. Only invited WhatsApp
              numbers can use the bot.
            </p>
            <div className="mx-auto mt-12 max-w-md rounded-[1.75rem] border border-[#bcd3bd] bg-white p-7 text-left shadow-[0_20px_55px_rgba(31,64,43,0.12)] sm:p-9">
              <div className="flex items-center justify-between gap-3">
                <span className="text-xl font-semibold tracking-tight">
                  Pilot access
                </span>
                <span className="rounded-full bg-[#e6f0e4] px-3 py-1 text-xs font-semibold text-[#347449]">
                  Invite only
                </span>
              </div>
              <div className="mt-7 flex items-end gap-2">
                <span className="text-6xl font-semibold leading-none tracking-[-0.07em]">
                  $0
                </span>
                <span className="pb-1 text-sm text-[#627c6b]">
                  while the pilot runs
                </span>
              </div>
              <div className="my-8 h-px bg-[#d9e4d8]" />
              <ul className="space-y-4 text-sm">
                <li className="flex gap-3">
                  <Check size={17} className="shrink-0 text-[#4a9661]" />
                  Public Instagram, TikTok and YouTube links
                </li>
                <li className="flex gap-3">
                  <Check size={17} className="shrink-0 text-[#4a9661]" />
                  MP4 delivered in the same WhatsApp chat
                </li>
                <li className="flex gap-3">
                  <Check size={17} className="shrink-0 text-[#4a9661]" />
                  No payment details required
                </li>
              </ul>
              <Button asChild className="mt-9 w-full">
                <Link href={cta.href}>
                  {cta.label} <ArrowRight size={16} />
                </Link>
              </Button>
              <p className="mt-4 text-center text-xs leading-relaxed text-[#6f8576]">
                An account alone does not grant access. Your number must be
                invited.
              </p>
            </div>
          </div>
        </section>

        <section
          id="questions"
          className="scroll-mt-8 border-t border-[#dce7da] bg-white px-6 py-24 lg:px-10 lg:py-32"
        >
          <div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#5b8266]">
                Questions
              </p>
              <h2 className="mt-5 max-w-sm text-4xl font-semibold leading-[1.12] tracking-[-0.045em] sm:text-5xl">
                The details before you try it.
              </h2>
            </div>
            <div className="divide-y divide-[#d4e1d4] border-y border-[#d4e1d4]">
              {questions.map((item) => (
                <details key={item.question} className="group py-6">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-5 text-lg font-semibold marker:hidden [&::-webkit-details-marker]:hidden">
                    {item.question}
                    <span
                      aria-hidden="true"
                      className="text-2xl font-normal leading-none text-[#5b8266] group-open:rotate-45"
                    >
                      +
                    </span>
                  </summary>
                  <p className="mt-4 max-w-xl pr-8 leading-relaxed text-[#557061]">
                    {item.answer}
                  </p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section className="px-6 py-20 lg:px-10 lg:py-28">
          <div className="mx-auto flex max-w-7xl flex-col gap-8 rounded-[2rem] bg-[#173b30] px-8 py-12 text-white sm:px-12 lg:flex-row lg:items-end lg:justify-between lg:px-16 lg:py-16">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#a3c6a8]">
                Private pilot
              </p>
              <h2 className="mt-5 max-w-xl text-4xl font-semibold leading-[1.12] tracking-[-0.045em] sm:text-5xl">
                Send a link. Get the file back.
              </h2>
              <p className="mt-5 max-w-lg leading-relaxed text-[#c8d9cc]">
                Create an account, then connect your invited WhatsApp number to
                start sending links.
              </p>
            </div>
            <Button
              asChild
              className="shrink-0 bg-white text-[#173b30] hover:bg-[#eaf3e9]"
            >
              <Link href={cta.href}>
                {cta.label} <ArrowUpRight size={16} />
              </Link>
            </Button>
          </div>
        </section>
      </main>
      <footer className="border-t border-[#dce7da] px-6 py-7 text-sm text-[#647c6e] lg:px-10">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4">
          <span>© Save Bot</span>
          <span>Send a link. Keep the video.</span>
        </div>
      </footer>
    </div>
  );
}
