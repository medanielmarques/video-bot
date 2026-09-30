"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { type FormEvent, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { authClient } from "@/lib/auth-client";

export function SignOutButton() {
  const router = useRouter();
  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={async () => {
        await authClient.signOut();
        router.push("/");
        router.refresh();
      }}
    >
      Log out
    </Button>
  );
}

export function PhoneLinkForm() {
  const [phone, setPhone] = useState("");
  const [error, setError] = useState("");
  const [link, setLink] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");
    setLink("");
    try {
      const response = await fetch("/api/phone-link", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone }),
      });
      const result = await response.json();
      if (!response.ok)
        setError(result.error ?? "Something went wrong. Try again.");
      else setLink(result.url);
    } catch {
      setError("Couldn't connect right now. Try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mt-8">
      <form onSubmit={submit} className="space-y-4">
        <label htmlFor="phone" className="block space-y-2 text-sm font-medium">
          Your WhatsApp number
          <Input
            id="phone"
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
            type="tel"
            placeholder="Country code + number"
            autoComplete="tel"
            required
          />
        </label>
        <p className="text-xs text-[#82958a]">
          Use the number invited to the private pilot. Include the country code.
        </p>
        {error && (
          <p role="alert" className="text-sm text-red-700">
            {error}
          </p>
        )}
        <Button type="submit" disabled={loading}>
          {loading ? "Please wait..." : "Connect number"}
        </Button>
      </form>
      {link && (
        <div className="mt-7 rounded-2xl bg-[#eaf4e9] p-5 text-sm">
          <p className="font-semibold">One last step</p>
          <p className="mt-2 text-[#617b68]">
            Open WhatsApp and send the prefilled code from this number. The code
            expires in 10 minutes.
          </p>
          <Button asChild className="mt-4">
            <Link href={link} target="_blank" rel="noopener noreferrer">
              Open WhatsApp
            </Link>
          </Button>
          <p className="mt-3 text-xs text-[#82958a]">
            Come back and refresh this page after sending it.
          </p>
        </div>
      )}
    </div>
  );
}
