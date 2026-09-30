import { betterAuth } from "better-auth";
import { getDb } from "@/lib/db";

export const auth = betterAuth({
  database: getDb(),
  emailAndPassword: { enabled: true },
  baseURL: process.env.BETTER_AUTH_URL,
  secret: process.env.BETTER_AUTH_SECRET,
});
