# Save Bot

Send a public video link to a WhatsApp bot and get the video back in the same chat. This is a private pilot: the sender must have a Save Bot account, verify that WhatsApp number, and be on the allowlist.

## Run locally

1. Copy `.env.example` to `.env.local`. Set `BETTER_AUTH_SECRET` to a random value of at least 32 characters (`openssl rand -base64 32`). Add your Meta values and your test phone to `ALLOWED_WHATSAPP_NUMBERS`.
2. Start Postgres: `docker compose up -d postgres`.
3. Install dependencies: `bun install`.
4. Apply migrations in order: `bun run db:migrate:auth`, then `bun run db:migrate:app`.
5. Start the app: `bun run dev`.

The Compose database is local only. Its default connection string is `postgres://savebot:savebot_local@127.0.0.1:5432/savebot`. Change the Compose variables and `DATABASE_URL` together if you change the defaults. The build downloads and verifies the pinned standalone Linux yt-dlp binary. FFmpeg and FFprobe come from npm packages. For local development on other platforms, install yt-dlp and set `YT_DLP_PATH`; use `FFMPEG_PATH` and `FFPROBE_PATH` only if the packaged binaries do not work there.

## Environment variables

| Variable | Value |
| --- | --- |
| `DATABASE_URL` | Postgres connection string. Use the Compose value locally and a managed database in production. |
| `BETTER_AUTH_SECRET` | Random secret of at least 32 characters. |
| `BETTER_AUTH_URL` | App origin, such as `http://localhost:3000` or the production HTTPS URL. |
| `META_API_VERSION` | Supported Graph API version, for example `v23.0`. |
| `META_WHATSAPP_TOKEN` | Meta access token with `whatsapp_business_messaging` permission. |
| `META_PHONE_NUMBER_ID` | WhatsApp phone number ID from the Meta API setup. |
| `META_APP_SECRET` | Meta app secret, used to validate webhook signatures. |
| `META_VERIFY_TOKEN` | Random string you choose; enter the same value in webhook setup. |
| `WHATSAPP_BOT_NUMBER` | Bot's display phone number in international digits, without `+`. Used for the `wa.me` link. |
| `ALLOWED_WHATSAPP_NUMBERS` | Comma-separated international digit strings, without `+`, for the private pilot. |
| `YT_DLP_PATH`, `FFMPEG_PATH`, `FFPROBE_PATH` | Optional executable path overrides. Leave unset for the packaged Linux binaries. |

The `.env.example` also lists `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB`, and `POSTGRES_PORT` for local Compose. Never put a Meta token or Better Auth secret in a `NEXT_PUBLIC_` variable.

## Configure WhatsApp

1. In your Meta app, enable the WhatsApp product, obtain the phone number ID and access token, and add the test recipient if using Meta's test number.
2. Expose the local app through an HTTPS tunnel for local testing, or deploy the app. Set the callback URL to `https://YOUR_DOMAIN/api/whatsapp/webhook`.
3. Enter `META_VERIFY_TOKEN` as the webhook verify token and subscribe to the `messages` field for the WhatsApp Business Account.
4. Create an account on Save Bot. Enter an allowlisted number on `/account`, open the generated WhatsApp link, and send the prefilled `SAVE` code from that number. Refresh `/account` to see the connection.
5. Send a supported public video URL in that WhatsApp chat. The bot replies `Downloading...`, then uploads and sends an MP4 video. Unsupported or oversized videos get a short error reply.

The bot accepts HTTPS links from Instagram, TikTok, YouTube, and `youtu.be` at the URL gate. Whether a particular post can be downloaded depends on yt-dlp, source access, and the file meeting WhatsApp's video constraints. The app caps the final MP4 at 15,000,000 bytes, below Meta's 16 MB video limit, and requires H.264 video with at most one AAC audio stream.

## Checks

Run `bun run lint`, `bun run typecheck`, `bun run test`, and `bun run build`. With local Postgres running and migrations applied, run `bun run test:integration` as well. The integration test covers account creation, number verification, message deduplication, a local video download, and temporary file cleanup.

## Deploy

Keep Next.js on Vercel. Provision a managed Postgres database such as Neon and set `DATABASE_URL`, Better Auth values, and Meta values in Vercel. Run both migration commands against the production database before enabling the webhook. The webhook route uses the Node.js runtime and a 300-second function duration. The build includes yt-dlp, FFmpeg, and FFprobe in that route's file trace; do a real deployment and phone test before relying on it. If that test exposes a Vercel binary, disk, or duration blocker, move only download and media sending to one container service, keeping the site, auth, and webhook on Vercel.

No Meta credentials or Vercel deployment access are stored in this repository. Live WhatsApp delivery and production deployment require those external values and access.
