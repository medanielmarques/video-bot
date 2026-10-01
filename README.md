# Video Bot

Send a public video link to a WhatsApp bot and get the video back in the same chat. This is a private pilot: the sender must have a Video Bot account, verify that WhatsApp number, and be on the allowlist.

## Run locally

1. Copy `.env.example` to `.env.local`. Set `BETTER_AUTH_SECRET` to a random value of at least 32 characters (`openssl rand -base64 32`). Add your Meta values and your test phone to `ALLOWED_WHATSAPP_NUMBERS`.
2. Start Postgres: `docker compose up -d postgres`.
3. Install dependencies: `bun install`.
4. Apply the database migrations: `bun run db:migrate`.
5. Start the app: `bun run dev`.

The Compose database is local only. Its default connection string is `postgres://savebot:savebot_local@127.0.0.1:5432/savebot`. Change the Compose variables and `DATABASE_URL` together if you change the defaults. The build downloads and verifies the pinned standalone Linux yt-dlp binary. FFmpeg and FFprobe come from npm packages. For local development on other platforms, install yt-dlp and set `YT_DLP_PATH`; use `FFMPEG_PATH` and `FFPROBE_PATH` only if the packaged binaries do not work there.

## Database changes

Drizzle manages all six tables, including Better Auth, in `src/lib/db/schema.ts`. The app uses its typed query builder with `pg` as the connection driver. Drizzle Kit loads the Next.js environment files and connects through `DATABASE_URL`.

After changing the schema, run `bun run db:generate`. Review and commit the SQL and metadata in `drizzle/`, then run `bun run db:migrate` against the target database. Applied migrations are recorded in `drizzle.__drizzle_migrations`, so running the command again skips them. `bun run db:studio` opens the database browser.

The initial migration supports an empty database or the original Better Auth and `001_savebot.sql` schema. It preserves existing tables and rows and creates any missing tables and indexes. It assumes existing tables still match that original schema. It does not repair manually changed columns or constraints. Later migrations use the normal generated SQL. The separate Better Auth migration command and custom SQL runner have been removed.

## Environment variables

| Variable                                             | Value                                                                                                                                                      |
| ---------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `DATABASE_URL`                                       | Postgres connection string. Use the Compose value locally and a managed database in production.                                                            |
| `BETTER_AUTH_SECRET`                                 | Random secret of at least 32 characters.                                                                                                                   |
| `BETTER_AUTH_URL`                                    | App origin, such as `http://localhost:3000` or the production HTTPS URL.                                                                                   |
| `AUTH_GOOGLE_CLIENT_ID`, `AUTH_GOOGLE_CLIENT_SECRET` | Google OAuth credentials for a web application.                                                                                                            |
| `AUTH_GOOGLE_REDIRECT_URI`                           | Exact authorized redirect URI registered in Google Cloud, ending in `/api/auth/callback/google`. Defaults to the callback on `BETTER_AUTH_URL` if omitted. |
| `RESEND_API_KEY`                                     | Resend key with permission to send email. Server only.                                                                                                     |
| `RESEND_FROM_EMAIL`                                  | Sender address on a domain verified in Resend.                                                                                                             |
| `RESEND_FROM_NAME`                                   | Sender display name. Defaults to `Video Bot`.                                                                                                              |
| `META_API_VERSION`                                   | Supported Graph API version, for example `v23.0`.                                                                                                          |
| `META_WHATSAPP_TOKEN`                                | Meta access token with `whatsapp_business_messaging` permission.                                                                                           |
| `META_PHONE_NUMBER_ID`                               | WhatsApp phone number ID from the Meta API setup.                                                                                                          |
| `META_APP_SECRET`                                    | Meta app secret, used to validate webhook signatures.                                                                                                      |
| `META_VERIFY_TOKEN`                                  | Random string you choose; enter the same value in webhook setup.                                                                                           |
| `WHATSAPP_BOT_NUMBER`                                | Bot's display phone number in international digits, without `+`. Used for the `wa.me` link.                                                                |
| `ALLOWED_WHATSAPP_NUMBERS`                           | Comma-separated international digit strings, without `+`, for the private pilot.                                                                           |
| `YT_DLP_PATH`, `FFMPEG_PATH`, `FFPROBE_PATH`         | Optional executable path overrides. Leave unset for the packaged Linux binaries.                                                                           |

The `.env.example` also lists `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB`, and `POSTGRES_PORT` for local Compose. Never put a Meta token or Better Auth secret in a `NEXT_PUBLIC_` variable.

## Configure sign-in

Video Bot supports Google and email magic links through Better Auth. Password sign-in and password signup are disabled. Both methods create an account if needed and send the signed-in user to `/account`. Existing users can sign in with the same email address to retain their account and connected number.

In Google Cloud, configure a web OAuth client with the app origin and the exact redirect URI from `AUTH_GOOGLE_REDIRECT_URI`. For local development, use `http://localhost:3000/api/auth/callback/google`. For production, use `https://YOUR_DOMAIN/api/auth/callback/google`, and set `BETTER_AUTH_URL` to the matching app origin. Configure Google's consent screen and any test-user restrictions there.

Set the Resend variables and verify the sender's domain in Resend. Magic links expire after 10 minutes, work once, and are stored as hashes. Delivery failures stay on the form with a retry message. Email requests and verification use Better Auth's rate limits. Do not enable click tracking for authentication emails. Keep all Google and Resend credentials on the server.

Accounts created with the old password flow may have an unverified email. Sign in with an email link first to verify ownership before linking Google. No account or phone-link migration is required. The existing Better Auth verification table stores magic links and OAuth state.

## Configure WhatsApp

1. In your Meta app, enable the WhatsApp product, obtain the phone number ID and access token, and add the test recipient if using Meta's test number.
2. Expose the local app through an HTTPS tunnel for local testing, or deploy the app. Set the callback URL to `https://YOUR_DOMAIN/api/whatsapp/webhook`.
3. Enter `META_VERIFY_TOKEN` as the webhook verify token and subscribe to the `messages` field for the WhatsApp Business Account.
4. Create an account on Video Bot. Enter an allowlisted number on `/account`, open the generated WhatsApp link, and send the prefilled `SAVE` code from that number. Refresh `/account` to see the connection.
5. Send a supported public video URL in that WhatsApp chat. The bot replies `Downloading...`, then uploads and sends an MP4 video. Unsupported or oversized videos get a short error reply.

The bot accepts HTTPS links from Instagram, TikTok, YouTube, and `youtu.be` at the URL gate. Whether a particular post can be downloaded depends on yt-dlp, source access, and the file meeting WhatsApp's video constraints. The app caps the final MP4 at 15,000,000 bytes, below Meta's 16 MB video limit, and requires H.264 video with at most one AAC audio stream.

## Checks

Run `bunx biome check`, `bun run typecheck`, `bun run test`, and `bun run build`. With local Postgres running and migrations applied, run `bun run test:integration` as well. The integration tests cover magic-link account creation and sessions, token reuse and expiry, Google OAuth initiation, number verification, message deduplication, a local video download, and temporary file cleanup. Email delivery is mocked in tests.

## Deploy

Keep Next.js on Vercel. Provision a managed Postgres database such as Neon and set `DATABASE_URL`, Better Auth values, and Meta values in Vercel. Run `bun run db:migrate` against the production database before enabling the webhook. The webhook route uses the Node.js runtime and a 300-second function duration. The build includes yt-dlp, FFmpeg, and FFprobe in that route's file trace; do a real deployment and phone test before relying on it. If that test exposes a Vercel binary, disk, or duration blocker, move only download and media sending to one container service, keeping the site, auth, and webhook on Vercel.

No Meta credentials or Vercel deployment access are stored in this repository. Live WhatsApp delivery and production deployment require those external values and access.
