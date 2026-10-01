import type { Metadata } from "next";
import { AuthPage } from "@/components/auth-page";

export const metadata: Metadata = { title: "Sign in | Video Bot" };

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const { error } = await searchParams;
  return (
    <AuthPage
      mode="login"
      errorCode={typeof error === "string" ? error : undefined}
    />
  );
}
