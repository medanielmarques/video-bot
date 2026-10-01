"use client";

import { ArrowRight, Eye, EyeOff } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { type FormEvent, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { authClient } from "@/lib/auth-client";

export function AuthForm({ mode }: { mode: "login" | "signup" }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const signup = mode === "signup";

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");
    const data = new FormData(event.currentTarget);
    const email = String(data.get("email") ?? "");
    const password = String(data.get("password") ?? "");
    const result = signup
      ? await authClient.signUp.email({
          name: String(data.get("name") ?? ""),
          email,
          password,
        })
      : await authClient.signIn.email({ email, password });
    setLoading(false);
    if (result.error) {
      setError(result.error.message ?? "Something went wrong. Try again.");
      return;
    }
    router.push("/account");
    router.refresh();
  }

  return (
    <div className="w-full max-w-[440px]">
      <h1 className="text-3xl font-bold leading-[1.15] tracking-[-0.05em] sm:text-4xl xl:text-[44px]">
        {signup ? "Create your account" : "Welcome to Save Bot"}
      </h1>
      <p className="mt-4 text-sm leading-relaxed text-[#60705c] sm:text-base">
        {signup
          ? "Connect your WhatsApp number. Then send a video link to get the MP4."
          : "Sign in to connect your number and send video links on WhatsApp."}
      </p>
      <Button
        type="button"
        variant="outline"
        disabled
        aria-describedby="google-status"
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
        Continue with Google
      </Button>
      <p
        id="google-status"
        className="mt-2 text-center text-[11px] text-[#6d7c65]"
      >
        Google sign-in is coming soon.
      </p>
      <div className="my-7 flex items-center gap-3 text-xs text-[#6d7c65]">
        <span className="h-px flex-1 bg-[#dce1d4]" />
        Or continue with email
        <span className="h-px flex-1 bg-[#dce1d4]" />
      </div>
      <form onSubmit={submit} className="space-y-4">
        {signup && (
          <label htmlFor="name" className="block space-y-2 text-sm font-medium">
            Name
            <Input
              id="name"
              name="name"
              autoComplete="name"
              placeholder="Your name"
              className="bg-transparent border-[#dce1d4]"
              required
            />
          </label>
        )}
        <label htmlFor="email" className="block space-y-2 text-sm font-medium">
          Email
          <Input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="name@example.com"
            className="bg-transparent border-[#dce1d4]"
            required
          />
        </label>
        <label
          htmlFor="password"
          className="block space-y-2 text-sm font-medium"
        >
          Password
          <div className="relative">
            <Input
              id="password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete={signup ? "new-password" : "current-password"}
              minLength={8}
              placeholder={signup ? "At least 8 characters" : "Your password"}
              className="bg-transparent border-[#dce1d4] pr-12"
              required
            />
            <button
              type="button"
              aria-label={showPassword ? "Hide password" : "Show password"}
              aria-pressed={showPassword}
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-1 top-1 flex size-9 items-center justify-center rounded-lg text-[#6d7c65] hover:text-[#173b30] focus-visible:outline-2 focus-visible:outline-[#318a63]"
            >
              {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
            </button>
          </div>
        </label>
        {error && (
          <p role="alert" className="text-sm text-red-700">
            {error}
          </p>
        )}
        <Button type="submit" className="w-full rounded-xl" disabled={loading}>
          {loading ? "Please wait..." : signup ? "Create account" : "Log in"}
          {!loading && <ArrowRight size={16} />}
        </Button>
      </form>
      <p className="mt-7 text-center text-sm text-[#718579]">
        {signup ? "Already have an account?" : "New to Save Bot?"}{" "}
        <Link
          href={signup ? "/login" : "/signup"}
          className="font-semibold text-[#245f43] hover:underline"
        >
          {signup ? "Log in" : "Create an account"}
        </Link>
      </p>
      {signup && (
        <p className="mt-6 text-center text-xs leading-relaxed text-[#687b6e]">
          By creating an account, you agree to our{" "}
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
