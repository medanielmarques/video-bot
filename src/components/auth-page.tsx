import { Download } from "lucide-react";
import Link from "next/link";
import { AuthForm } from "@/components/auth-form";
import { WhatsAppDemo } from "@/components/landing-demo";

export function AuthPage({
  mode,
  errorCode,
}: {
  mode: "login" | "signup";
  errorCode?: string;
}) {
  return (
    <main className="grid min-h-svh lg:grid-cols-[0.95fr_1.05fr]">
      <section className="flex min-h-svh flex-col px-6 py-7 sm:px-12 lg:px-12 xl:px-20">
        <Link
          href="/"
          className="inline-flex w-fit items-center gap-2.5 text-lg font-extrabold tracking-tight"
        >
          <span className="flex size-9 items-center justify-center rounded-xl bg-[#173b30] text-white">
            <Download size={18} />
          </span>
          Video Bot
        </Link>
        <div className="flex flex-1 items-center justify-center py-12 sm:py-16">
          <AuthForm mode={mode} errorCode={errorCode} />
        </div>
        <nav
          aria-label="Legal links"
          className="flex justify-center gap-5 text-xs text-[#687b6e]"
        >
          <Link href="/terms" className="hover:underline">
            Terms and conditions
          </Link>
          <Link href="/privacy-policy" className="hover:underline">
            Privacy policy
          </Link>
        </nav>
      </section>
      <aside className="hidden flex-col items-center justify-center gap-10 bg-[radial-gradient(ellipse_at_85%_15%,#dce8d5,transparent_65%),radial-gradient(ellipse_at_10%_90%,#e8ddc8,transparent_65%)] bg-[#f0f2e8] px-12 py-14 lg:flex">
        <div className="w-full max-w-[330px]">
          <WhatsAppDemo />
        </div>
        <div className="max-w-md text-center">
          <h2 className="text-4xl font-bold leading-[1.15] tracking-[-0.05em] xl:text-5xl">
            Send the link.
            <br />
            <span className="text-[#54714c]">Get the video.</span>
          </h2>
          <p className="mx-auto mt-4 max-w-xs text-sm leading-relaxed text-[#60705c]">
            Send a public video link. Video Bot returns the MP4 in the same
            WhatsApp chat.
          </p>
        </div>
      </aside>
    </main>
  );
}
