import type { Metadata } from "next";
import { AuthPage } from "@/components/auth-page";

export const metadata: Metadata = { title: "Create an account | Video Bot" };

export default async function SignupPage({
  searchParams,
}: PageProps<"/signup">) {
  const { error } = await searchParams;
  return (
    <AuthPage
      mode="signup"
      errorCode={typeof error === "string" ? error : undefined}
    />
  );
}
