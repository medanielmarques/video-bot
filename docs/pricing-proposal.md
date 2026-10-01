# Pricing decision

Approved on September 30, 2026 for the commercial landing page:

- One monthly plan at $4.99 USD, including 30 successful downloads per billing month.
- Three successful downloads to try the service before subscribing.
- Failed downloads do not consume the allowance. Unused downloads do not roll over.
- No annual plan or permanent free tier at launch.
- A full refund can be requested within 14 days of the first purchase, with mandatory consumer rights preserved.

The public offer lives in `src/lib/site-details.ts`. The landing, FAQ and terms use that source. The user explicitly requested the future commercial presentation and removal of pilot messaging from public copy.

## Work required before paid activation

Paddle checkout, signed billing webhooks, subscription state, the trial allowance and monthly quota enforcement still need implementation. The existing phone allowlist still controls access internally. Creating an account currently does not initiate a payment.

Quota accounting must reserve a download before processing and release it on failure so concurrent requests cannot exceed the allowance. Only successful video deliveries should count. Subscription cancellation must stop renewals while keeping access through the paid period. Refunds need their own process; cancellation alone does not issue one.

Measure completed downloads per account, errors by source, transferred bytes, processing time and delivery status alongside hosting and WhatsApp charges. The current `webhook_messages` table is a processing record, not a billing ledger.

Sources: [WhatsApp Business Platform pricing](https://business.whatsapp.com/products/platform-pricing), [Vercel Fluid compute pricing](https://vercel.com/docs/functions/usage-and-pricing), [Paddle domain review](https://www.paddle.com/help/start/account-verification/what-is-domain-verification), [Paddle refund policy](https://www.paddle.com/legal/refund-policy).
