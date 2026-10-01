import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { magicLink } from "better-auth/plugins";
import { magicLinkExpiresIn, sendMagicLinkEmail } from "@/lib/auth-email";
import { getDb } from "@/lib/db";

export const auth = betterAuth({
  database: drizzleAdapter(getDb(), { provider: "pg" }),
  emailAndPassword: { enabled: false },
  socialProviders: {
    google: {
      clientId: process.env.AUTH_GOOGLE_CLIENT_ID ?? "",
      clientSecret: process.env.AUTH_GOOGLE_CLIENT_SECRET ?? "",
      redirectURI: process.env.AUTH_GOOGLE_REDIRECT_URI,
    },
  },
  plugins: [
    magicLink({
      expiresIn: magicLinkExpiresIn,
      storeToken: "hashed",
      sendMagicLink: sendMagicLinkEmail,
    }),
  ],
  rateLimit: { enabled: true },
  onAPIError: { errorURL: "/login" },
  baseURL: process.env.BETTER_AUTH_URL,
  secret: process.env.BETTER_AUTH_SECRET,
});
