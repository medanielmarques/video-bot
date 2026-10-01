import { Download } from "lucide-react";
import Link from "next/link";
import { siteDetails } from "@/lib/site-details";

export function SiteFooter() {
  return (
    <footer className="border-t border-[#dde4d8] px-6 pb-8 pt-12 lg:px-10">
      <div className="mx-auto max-w-6xl">
        <div className="grid gap-9 sm:grid-cols-[1.5fr_1fr_1fr]">
          <div>
            <Link
              href="/"
              className="inline-flex items-center gap-2.5 text-lg font-extrabold tracking-tight"
            >
              <span className="flex size-8 items-center justify-center rounded-xl bg-[#173b30] text-white">
                <Download size={17} />
              </span>
              Video Bot
            </Link>
            <p className="mt-3 text-sm text-[#687b6e]">
              Send a link. Keep the video.
            </p>
            <p className="mt-4 text-xs text-[#687b6e]">
              Made by{" "}
              <a
                href="https://www.instagram.com/danielmarques.ig"
                className="underline underline-offset-4"
              >
                Daniel
              </a>
            </p>
          </div>
          <nav
            aria-label="Product links"
            className="flex flex-col items-start gap-3 text-sm text-[#536b5c]"
          >
            <p className="mb-1 font-semibold text-[#183b30]">Video Bot</p>
            <Link href="/#how-it-works" className="hover:underline">
              How it works
            </Link>
            <Link href="/#pricing" className="hover:underline">
              Pricing
            </Link>
            <Link href="/#questions" className="hover:underline">
              Questions
            </Link>
            <a
              href={`mailto:${siteDetails.supportEmail}`}
              className="hover:underline"
            >
              Contact support
            </a>
          </nav>
          <nav
            aria-label="Legal links"
            className="flex flex-col items-start gap-3 text-sm text-[#536b5c]"
          >
            <p className="mb-1 font-semibold text-[#183b30]">Legal</p>
            <Link href="/terms" className="hover:underline">
              Terms and conditions
            </Link>
            <Link href="/privacy-policy" className="hover:underline">
              Privacy policy
            </Link>
            <Link href="/refund-policy" className="hover:underline">
              Refund policy
            </Link>
          </nav>
        </div>
        <p className="mt-10 border-t border-[#dde4d8] pt-6 text-[11px] leading-relaxed text-[#728174]">
          © {new Date().getFullYear()} {siteDetails.company}. All rights
          reserved.
        </p>
      </div>
    </footer>
  );
}
