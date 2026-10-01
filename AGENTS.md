<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Landing page copy

Write in plain, specific English. Say what the user sends, what the bot returns, and where it appears. Keep sentences short and vary their rhythm. Cut generic sales phrases, inflated claims, forced lists, and em dashes. Do not promise that every link works. The user approved a commercial landing with a $4.99 monthly plan, 30 successful downloads per month, and 3 trial downloads. Keep these offer details consistent through `src/lib/site-details.ts`. Public copy should not mention the private pilot or invited-number requirement. Billing and quota enforcement are separate implementation work; do not imply a working checkout or add a fake payment flow. Check other product claims against the URL gate, video processing, and WhatsApp flow. Apply `.agents/skills/unslop/SKILL.md` to future copy edits.
