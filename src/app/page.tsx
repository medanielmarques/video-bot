import { ArrowRight, ArrowUpRight, Check, Download, Link2 } from "lucide-react";
import { headers } from "next/headers";
import Link from "next/link";
import { DownloadWalkthrough, WhatsAppDemo } from "@/components/landing-demo";
import { SiteFooter } from "@/components/site-footer";
import { Button } from "@/components/ui/button";
import { auth } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { normalizePhone } from "@/lib/phone";
import { siteDetails } from "@/lib/site-details";

const questions = [
  {
    question: "How do I start?",
    answer:
      "Create a Save Bot account and connect your WhatsApp number. Then open the chat with Save Bot and send a public video link. You can use the WhatsApp app you already have.",
  },
  {
    question: "Which videos can I save?",
    answer:
      "Public Instagram, TikTok and YouTube videos. Private posts, playlists and links from other sites aren't supported. Only download videos you own or have permission to save.",
  },
  {
    question: "What happens after my free videos?",
    answer: `You can try ${siteDetails.trialVideos} successful downloads before subscribing. The plan is ${siteDetails.monthlyPrice} USD per month for ${siteDetails.videosPerMonth} successful downloads. Your allowance resets each billing month. Signing up does not authorize a payment.`,
  },
  {
    question: "What if a download doesn't work?",
    answer:
      "Some posts block downloads or are no longer available. The bot sends a short error message, and the failed download does not use your allowance. Try another public link.",
  },
  {
    question: "Can I download a long video?",
    answer:
      "Save Bot works best with short clips. The final MP4 must fit within our 15 MB limit. We may compress a video to fit, which can change its resolution. Some longer videos will be too large to send.",
  },
  {
    question: "Can I cancel or ask for a refund?",
    answer:
      "You can stop future renewals through the subscription management link in your payment receipt, or contact support. Paid access continues until the end of the billing period. You can request a full refund within 14 days of your first purchase. Our refund policy explains the details and your consumer rights.",
  },
];

async function getCallToAction() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return { href: "/signup", label: "Get started" };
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
    <div className="min-h-screen bg-[#fafaf5] text-[#183b30]">
      <header className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-6 py-6 lg:px-10">
        <Link
          href="/"
          className="flex shrink-0 items-center gap-2.5 text-xl font-extrabold tracking-tight"
        >
          <span className="flex size-9 items-center justify-center rounded-xl bg-[#173b30] text-white">
            <Download size={19} strokeWidth={2.4} />
          </span>
          Save Bot
        </Link>
        <nav
          aria-label="Main navigation"
          className="flex items-center gap-5 lg:gap-7"
        >
          <Link
            href="#how-it-works"
            className="hidden text-xs font-semibold hover:underline md:block"
          >
            How it works
          </Link>
          <Link
            href="#pricing"
            className="hidden text-xs font-semibold hover:underline md:block"
          >
            Pricing
          </Link>
          <Link
            href="#questions"
            className="hidden text-xs font-semibold hover:underline md:block"
          >
            Questions
          </Link>
          <Link
            href="/login"
            className="hidden text-xs font-semibold hover:underline sm:block"
          >
            Log in
          </Link>
          <Button asChild size="sm">
            <Link href={cta.href}>
              {cta.label}
              <ArrowUpRight size={14} />
            </Link>
          </Button>
        </nav>
      </header>
      <main>
        <section className="mx-auto grid max-w-6xl items-center gap-14 px-6 pb-20 pt-12 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:gap-14 lg:px-10 lg:pb-24 lg:pt-20">
          <div className="min-w-0">
            <p className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#dce4c8] bg-[#f0f4e2] px-3 py-1.5 text-[11px] font-semibold text-[#557043]">
              <span className="size-1.5 rounded-full bg-[#628943]" />
              Your WhatsApp download button
            </p>
            <h1 className="text-[clamp(2.35rem,5.7vw,5.1rem)] leading-[1.08] font-bold tracking-[-0.06em]">
              <span className="block whitespace-nowrap">Send the link.</span>
              <span className="block whitespace-nowrap text-[#54714c]">
                Get the video.
              </span>
            </h1>
            <p className="mt-7 max-w-md text-base leading-relaxed text-[#60705c] sm:text-lg">
              Drop a video link into WhatsApp. Save Bot sends the file back to
              the same chat.
            </p>
            <Button asChild size="lg" className="mt-8">
              <Link href={cta.href}>
                {cta.label}
                <ArrowRight size={17} />
              </Link>
            </Button>
            <p className="mt-3 text-xs text-[#71806a]">
              Try {siteDetails.trialVideos} videos free. Then{" "}
              {siteDetails.monthlyPrice}/month.
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-semibold text-[#7a8773]">
              <span className="inline-flex items-center gap-1.5">
                Instagram
              </span>
              <span>TikTok</span>
              <span className="inline-flex items-center gap-1.5">YouTube</span>
              <span className="w-full pt-0.5 text-[10px] font-normal">
                Public video links. Some posts may not be downloadable.
              </span>
            </div>
          </div>
          <WhatsAppDemo />
        </section>

        <section
          id="how-it-works"
          className="scroll-mt-8 border-y border-[#e2e7db] bg-[#f2f4eb] px-6 py-16 lg:px-10 lg:py-20"
        >
          <div className="mx-auto max-w-5xl">
            <div className="text-center">
              <p className="text-xs font-semibold text-[#728269]">
                How it works
              </p>
              <h2 className="mx-auto mt-3 max-w-xl text-3xl font-bold leading-tight tracking-[-0.045em] sm:text-4xl">
                Copy the link. We'll take it from there.
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-[#647865]">
                One setup to connect your number. After that, just send links.
              </p>
            </div>
            <DownloadWalkthrough />
          </div>
        </section>

        <section className="px-6 py-16 lg:px-10 lg:py-20">
          <div className="mx-auto max-w-4xl">
            <div className="mx-auto max-w-xl text-center">
              <h2 className="text-3xl font-bold leading-tight tracking-[-0.045em] sm:text-4xl">
                A link is not the video.
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-[#647865]">
                A bookmark still needs the original post. An MP4 is a file you
                can save.
              </p>
            </div>
            <div className="mt-9 grid overflow-hidden rounded-2xl border border-[#dce3d4] bg-white shadow-[0_10px_30px_rgba(39,61,35,0.04)] sm:grid-cols-2">
              <div className="border-b border-[#dce3d4] p-6 sm:border-b-0 sm:border-r">
                <p className="text-xs font-semibold text-[#7f8c75]">
                  Save the link
                </p>
                <div className="mt-4 flex items-center gap-2 rounded-lg border border-[#e5e7de] bg-[#f8f9f3] px-3 py-4 text-[11px] text-[#7c8972]">
                  <Link2 size={15} className="shrink-0" />
                  <span className="truncate">
                    instagram.com/reel/your-video
                  </span>
                </div>
                <h3 className="mt-5 text-base font-bold">
                  You keep the address.
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[#6c7d63]">
                  Open it later and you still depend on the post being there.
                </p>
              </div>
              <div className="bg-[#ecf2e3] p-6">
                <p className="text-xs font-semibold text-[#547149]">
                  Send it to Save Bot
                </p>
                <div className="mt-4 flex items-center gap-2 rounded-lg border border-[#d7e2c7] bg-white px-3 py-4 text-[11px] font-semibold">
                  <Download size={15} className="shrink-0 text-[#547149]" />
                  video.mp4
                  <Check size={15} className="ml-auto text-[#679151]" />
                </div>
                <h3 className="mt-5 text-base font-bold">You get the file.</h3>
                <p className="mt-2 text-xs leading-relaxed text-[#5c7552]">
                  A supported video comes back as an MP4, right in your chat.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section
          id="pricing"
          className="scroll-mt-8 px-6 pb-20 pt-4 lg:px-10 lg:pb-24"
        >
          <div className="mx-auto max-w-4xl text-center">
            <h2 className="text-3xl font-bold leading-tight tracking-[-0.045em] sm:text-4xl">
              A few videos to try. One plan to keep going.
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-[#647865]">
              Start with {siteDetails.trialVideos} free downloads. Subscribe
              when you want more.
            </p>
            <div className="mx-auto mt-9 max-w-sm rounded-2xl border border-[#97ad72] bg-white p-7 text-left shadow-[0_16px_45px_rgba(67,85,44,0.10)] sm:p-8">
              <div className="flex items-center gap-2 text-lg font-extrabold tracking-tight">
                <Download size={19} />
                Save Bot
              </div>
              <div className="mt-5 flex items-baseline gap-2">
                <span className="text-5xl font-bold tracking-[-0.06em]">
                  {siteDetails.monthlyPrice}
                </span>
                <span className="text-xs text-[#73816b]">USD / month</span>
              </div>
              <p className="mt-2 text-sm text-[#5b7050]">
                {siteDetails.videosPerMonth} successful videos per month.
              </p>
              <ul className="mt-7 space-y-3.5 text-xs leading-relaxed">
                {[
                  "Instagram, TikTok and YouTube public videos",
                  "MP4 files delivered in WhatsApp",
                  "Failed downloads don't use your allowance",
                  "Cancel before your next renewal",
                ].map((item) => (
                  <li key={item} className="flex gap-2.5">
                    <Check
                      size={15}
                      className="mt-0.5 shrink-0 text-[#6b9652]"
                    />
                    {item}
                  </li>
                ))}
              </ul>
              <Button asChild className="mt-8 w-full">
                <Link href={cta.href}>
                  {cta.label}
                  <ArrowRight size={16} />
                </Link>
              </Button>
              <p className="mt-3 text-center text-[10px] text-[#7a8770]">
                {siteDetails.trialVideos} videos free. No card needed to start.
              </p>
              <p className="mt-4 border-t border-[#e4e8dc] pt-4 text-center text-[10px] leading-relaxed text-[#7a8770]">
                14-day refund on your first payment.
                <br />
                <Link
                  href="/refund-policy"
                  className="underline underline-offset-2"
                >
                  Read the refund policy
                </Link>
              </p>
            </div>
          </div>
        </section>

        <section
          id="questions"
          className="scroll-mt-8 border-y border-[#e2e7db] bg-[#f2f4eb] px-6 py-16 lg:px-10 lg:py-20"
        >
          <div className="mx-auto max-w-2xl">
            <h2 className="text-center text-3xl font-bold leading-tight tracking-[-0.045em] sm:text-4xl">
              Before you send your first link.
            </h2>
            <div className="mt-9 divide-y divide-[#e0e5d8] overflow-hidden rounded-2xl border border-[#e0e5d8] bg-white px-6 shadow-[0_6px_20px_rgba(39,61,35,0.03)]">
              {questions.map((item) => (
                <details key={item.question} className="group py-5">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-5 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#567b43] [&::-webkit-details-marker]:hidden">
                    {item.question}
                    <span
                      aria-hidden="true"
                      className="text-xl font-normal leading-none text-[#8a987d] group-open:rotate-45"
                    >
                      +
                    </span>
                  </summary>
                  <p className="mt-3 pr-5 text-xs leading-6 text-[#647865]">
                    {item.answer}
                  </p>
                </details>
              ))}
            </div>
          </div>
        </section>
        <section className="px-6 py-16 lg:px-10 lg:py-20">
          <div className="mx-auto flex max-w-5xl flex-col gap-6 rounded-2xl bg-[#173b30] px-7 py-10 text-white sm:px-10 md:flex-row md:items-center md:justify-between">
            <div>
              <h2 className="text-3xl font-bold leading-tight tracking-[-0.04em]">
                Have a video in mind?
              </h2>
              <p className="mt-3 max-w-md text-sm leading-relaxed text-[#c1d0b8]">
                Start with a link. Save Bot sends the file back in WhatsApp.
              </p>
            </div>
            <Button
              asChild
              className="shrink-0 bg-[#dce9a5] text-[#173b30] hover:bg-[#e7f0c5]"
            >
              <Link href={cta.href}>
                {cta.label}
                <ArrowUpRight size={16} />
              </Link>
            </Button>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
