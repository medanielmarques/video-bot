import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { SiteFooter } from "@/components/site-footer";

export function LegalPage({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <div>
      <main className="mx-auto max-w-3xl px-6 pb-20 pt-9 sm:pt-12">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#527862]"
        >
          <ArrowLeft size={16} />
          Video Bot
        </Link>
        <h1 className="mt-14 text-4xl font-bold leading-tight tracking-[-0.045em] sm:text-5xl">
          {title}
        </h1>
        <p className="mt-4 text-sm text-[#687b6e]">
          Last updated September 30, 2026
        </p>
        <div className="mt-10 text-sm leading-7 text-[#4e6557] [&_a]:text-[#1d6140] [&_a]:underline [&_a]:underline-offset-4 [&_h2]:mb-3 [&_h2]:mt-9 [&_h2]:text-xl [&_h2]:font-bold [&_h2]:tracking-tight [&_h2]:text-[#183b30] [&_li]:mb-2 [&_p]:mb-4 [&_ul]:mb-4 [&_ul]:list-disc [&_ul]:pl-5">
          {children}
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
