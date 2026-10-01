"use client";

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
    <main className="flex min-h-screen items-center justify-center px-6 py-12">
      <div className="w-full max-w-md">
        <Link href="/" className="text-sm font-semibold text-[#527862]">
          ← Save Bot
        </Link>
        <h1 className="mt-10 text-4xl font-semibold tracking-tight">
          {signup ? "Create your account" : "Welcome back"}
        </h1>
        <p className="mt-3 text-sm text-[#718579]">
          {signup
            ? "Save your videos straight from WhatsApp."
            : "Log in to manage your WhatsApp number."}
        </p>
        <form onSubmit={submit} className="mt-9 space-y-5">
          {signup && (
            <label
              htmlFor="name"
              className="block space-y-2 text-sm font-medium"
            >
              Name
              <Input id="name" name="name" autoComplete="name" required />
            </label>
          )}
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
              required
            />
          </label>
          <label
            htmlFor="password"
            className="block space-y-2 text-sm font-medium"
          >
            Password
            <Input
              id="password"
              name="password"
              type="password"
              autoComplete={signup ? "new-password" : "current-password"}
              minLength={8}
              required
            />
          </label>
          {error && (
            <p role="alert" className="text-sm text-red-700">
              {error}
            </p>
          )}
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? "Please wait..." : signup ? "Create account" : "Log in"}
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
          <p className="mt-8 border-t border-[#dce8dc] pt-5 text-xs leading-relaxed text-[#87978b]">
            By creating an account, you agree to our{" "}
            <Link href="/terms" className="underline underline-offset-2">
              terms and conditions
            </Link>
            . Read our{" "}
            <Link
              href="/privacy-policy"
              className="underline underline-offset-2"
            >
              privacy policy
            </Link>{" "}
            for details about your data.
          </p>
        )}
      </div>
    </main>
  );
}
