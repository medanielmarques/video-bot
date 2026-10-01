import type { Metadata } from "next";
import { AuthPage } from "@/components/auth-page";

export const metadata: Metadata = { title: "Create an account | Save Bot" };

export default function SignupPage() {
  return <AuthPage mode="signup" />;
}
