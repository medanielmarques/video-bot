# Pricing proposal

Status: proposal, not a live product promise. Save Bot currently has an invite-only pilot, no billing, and no per-user download quota. The landing page shows only the current pilot price.

## Recommendation

Keep the invited pilot free while measuring real usage. After it, test one paid plan instead of launching a permanent free tier and several paid tiers together:

- Give each newly invited user three successful downloads to try the product.
- Offer one plan at **$4.99/month for 30 successful videos**. Failed downloads should not consume the allowance.
- Keep the current public-link and WhatsApp file-size limits. Do not promise unlimited downloads.
- Hold off on an annual plan until monthly retention and support load are visible.

This is a price experiment, not a claim that $4.99 covers the costs or matches willingness to pay. If most invited users never reach three successful downloads, a recurring plan may be the wrong model. A small pack of downloads could fit occasional use better.

## Why start with one plan

There is one core action: send a link and receive a file. More tiers would create distinctions the product does not yet have. A permanent free tier would also invite repeated downloads before usage cost and abuse patterns are known. The pilot already provides a controlled way to learn whether people return after the first file.

## What to measure before charging

Track completed downloads per invited number, requests that fail by reason, source site, downloaded and uploaded bytes, processing time, and delivery status. Record hosting and WhatsApp charges alongside those events. The current `webhook_messages` table records processing status, but it is not a subscription or quota ledger. Billing and an atomic usage limit must exist before any paid or capped plan appears on the public page.

One successful request currently sends a "Downloading..." reply and then the video. Meta prices delivered Business Platform messages by category and recipient market; check its current rate card before setting a commercial price. Vercel also bills active CPU and provisioned memory for functions, so video processing cost needs measurement on the actual deployment.

Sources: [WhatsApp Business Platform pricing](https://business.whatsapp.com/products/platform-pricing), [Meta developer pricing and rate cards](https://developers.facebook.com/documentation/business-messaging/whatsapp/pricing), [Vercel Fluid compute pricing](https://vercel.com/docs/functions/usage-and-pricing).
