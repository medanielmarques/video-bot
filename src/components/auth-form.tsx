"use client";

import { ArrowRight, Mail } from "lucide-react";
import Link from "next/link";
import { type FormEvent, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { authClient } from "@/lib/auth-client";

function callbackError(code?: string) {
  if (!code) return "";
  if (code === "INVALID_TOKEN" || code === "EXPIRED_TOKEN")
    return "This sign-in link has expired or was already used. Request a new one below.";
  if (code === "access_denied")
    return "Google sign-in was canceled. Try again or use an email link.";
  if (code === "account_not_linked")
    return "Sign in with an email link to verify your existing account, then try Google again.";
  return "We couldn't sign you in. Try Google again or request an email link.";
}

export function AuthForm({
  mode,
  errorCode,
}: {
  mode: "login" | "signup";
  errorCode?: string;
}) {
  const [error, setError] = useState(() => callbackError(errorCode));
  const [pending, setPending] = useState<"email" | "google" | null>(null);
  const [email, setEmail] = useState("");
  const [sentEmail, setSentEmail] = useState("");
  const signup = mode === "signup";

  async function sendLink(address: string) {
    setPending("email");
    setError("");
    try {
      const result = await authClient.signIn.magicLink({
        email: address,
        callbackURL: "/account",
        newUserCallbackURL: "/account",
        errorCallbackURL: "/login",
      });
      if (result.error) {
        setError(
          result.error.status === 429
            ? "Too many requests. Wait a minute before requesting another link."
            : "We couldn't send your sign-in link. Please try again.",
        );
        return;
      }
      setSentEmail(address);
    } catch {
      setError(
        "We couldn't send your sign-in link. Check your connection and try again.",
      );
    } finally {
      setPending(null);
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await sendLink(email.trim());
  }

  async function signInWithGoogle() {
    setPending("google");
    setError("");
    try {
      const result = await authClient.signIn.social({
        provider: "google",
        callbackURL: "/account",
        newUserCallbackURL: "/account",
        errorCallbackURL: "/login",
      });
      if (result.error)
        setError("We couldn't start Google sign-in. Please try again.");
    } catch {
      setError(
        "We couldn't reach Google sign-in. Check your connection and try again.",
      );
    } finally {
      setPending(null);
    }
  }

  return (
    <div className="w-full max-w-[440px]">
      <h1 className="text-3xl font-bold leading-[1.15] tracking-[-0.05em] sm:text-4xl xl:text-[44px]">
        {sentEmail
          ? "Check your email"
          : signup
            ? "Create your account"
            : "Welcome to Video Bot"}
      </h1>
      <p className="mt-4 text-sm leading-relaxed text-[#60705c] sm:text-base">
        {sentEmail ? (
          <>
            We sent a sign-in link to{" "}
            <span className="font-semibold text-[#183b30] [overflow-wrap:anywhere]">
              {sentEmail}
            </span>
            .
          </>
        ) : signup ? (
          "Connect your WhatsApp number. Then send a video link to get the MP4."
        ) : (
          "Sign in to connect your number and send video links on WhatsApp."
        )}
      </p>
      {sentEmail ? (
        <div className="mt-8">
          <output
            aria-live="polite"
            className="flex items-start gap-3 text-sm leading-relaxed text-[#60705c]"
          >
            <Mail size={20} className="mt-0.5 shrink-0 text-[#54714c]" />
            Open the link to sign in. It expires in 10 minutes and works once.
          </output>
          <p className="mt-4 text-xs leading-relaxed text-[#687b6e]">
            Can't find it? Check your spam folder or request another link.
          </p>
          <Button
            type="button"
            onClick={() => sendLink(sentEmail)}
            disabled={pending !== null}
            className="mt-7 w-full rounded-xl"
          >
            {pending === "email" ? "Sending..." : "Send another link"}
          </Button>
          <button
            type="button"
            disabled={pending !== null}
            onClick={() => {
              setSentEmail("");
              setEmail("");
              setError("");
            }}
            className="mx-auto mt-5 block text-sm font-semibold text-[#245f43] hover:underline disabled:opacity-50"
          >
            Use another email
          </button>
        </div>
      ) : (
        <>
          <Button
            type="button"
            variant="outline"
            disabled={pending !== null}
            onClick={signInWithGoogle}
            className="mt-8 w-full rounded-xl border-[#dce1d4] bg-transparent font-medium disabled:opacity-100"
          >
            <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true">
              <path
                fill="#4285F4"
                d="M21.6 12.23c0-.71-.06-1.39-.18-2.05H12v3.88h5.38a4.6 4.6 0 0 1-2 3.02v2.51h3.24c1.9-1.75 2.98-4.32 2.98-7.36Z"
              />
              <path
                fill="#34A853"
                d="M12 22c2.7 0 4.96-.9 6.62-2.41l-3.24-2.51c-.9.6-2.05.96-3.38.96-2.6 0-4.8-1.75-5.58-4.1H3.08v2.59A10 10 0 0 0 12 22Z"
              />
              <path
                fill="#FBBC05"
                d="M6.42 13.94a6 6 0 0 1 0-3.88V7.47H3.08a10 10 0 0 0 0 9.06l3.34-2.59Z"
              />
              <path
                fill="#EA4335"
                d="M12 5.96c1.47 0 2.79.51 3.82 1.5l2.87-2.87A9.6 9.6 0 0 0 12 2a10 10 0 0 0-8.92 5.47l3.34 2.59C7.2 7.71 9.4 5.96 12 5.96Z"
              />
            </svg>
            {pending === "google"
              ? "Connecting to Google..."
              : "Continue with Google"}
          </Button>
          <div className="my-7 flex items-center gap-3 text-xs text-[#6d7c65]">
            <span className="h-px flex-1 bg-[#dce1d4]" />
            Or continue with email
            <span className="h-px flex-1 bg-[#dce1d4]" />
          </div>
          <form onSubmit={submit} className="space-y-4">
            <label
              htmlFor="email"
              className="block space-y-2 text-sm font-medium"
            >
              Email
              <Input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                disabled={pending !== null}
                placeholder="name@example.com"
                className="bg-transparent border-[#dce1d4]"
                required
              />
            </label>
            <Button
              type="submit"
              className="w-full rounded-xl"
              disabled={pending !== null}
            >
              {pending === "email" ? "Sending..." : "Continue with email"}
              {pending !== "email" && <ArrowRight size={16} />}
            </Button>
          </form>
          <p className="mt-4 text-center text-xs leading-relaxed text-[#687b6e]">
            No password needed. We'll email you a sign-in link.
          </p>
        </>
      )}
      {error && (
        <p role="alert" className="mt-5 text-sm leading-relaxed text-red-700">
          {error}
        </p>
      )}
      <p className="mt-7 text-center text-sm text-[#718579]">
        {signup ? "Already have an account?" : "New to Video Bot?"}{" "}
        <Link
          href={signup ? "/login" : "/signup"}
          className="font-semibold text-[#245f43] hover:underline"
        >
          {signup ? "Log in" : "Create an account"}
        </Link>
      </p>
      {!sentEmail && (
        <p className="mt-6 text-center text-xs leading-relaxed text-[#687b6e]">
          By continuing, you agree to our{" "}
          <Link href="/terms" className="underline underline-offset-2">
            terms and conditions
          </Link>
          . Read our{" "}
          <Link href="/privacy-policy" className="underline underline-offset-2">
            privacy policy
          </Link>{" "}
          for details about your data.
        </p>
      )}
    </div>
  );
}
