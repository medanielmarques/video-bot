import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage } from "@/components/legal-page";
import { siteDetails } from "@/lib/site-details";

export const metadata: Metadata = { title: "Refund policy | Video Bot" };

export default function RefundPage() {
  return (
    <LegalPage title="Refund policy">
      <p>
        This policy applies to Video Bot subscriptions provided by{" "}
        {siteDetails.company}.
      </p>
      <h2>Your first purchase</h2>
      <p>
        You may request a full refund within 14 days of your first subscription
        purchase. Contact{" "}
        <a href={`mailto:${siteDetails.supportEmail}`}>
          {siteDetails.supportEmail}
        </a>{" "}
        with Video Bot in the subject line and include the email address or
        receipt used for the purchase.
      </p>
      <p>
        For purchases through Paddle, you can also request a refund at{" "}
        <a href="https://paddle.net">paddle.net</a>. Approved refunds return to
        the original payment method where possible. The time it takes to appear
        depends on the payment provider. Access to the paid plan ends when a
        refund takes effect.
      </p>
      <h2>Renewals and later requests</h2>
      <p>
        After the initial 14-day period, and for renewal charges, refunds are
        generally not offered unless required by applicable law or Paddle's
        policy. Contact us if the service did not match its description or you
        believe a charge was incorrect. We will review the request.
      </p>
      <h2>Canceling a subscription</h2>
      <p>
        You can stop future renewals through the subscription management link in
        your receipt, through Paddle support, or by contacting us. Cancellation
        leaves paid access active until the end of the current billing period.
        Cancellation and a refund request are separate actions.
      </p>
      <h2>Your consumer rights</h2>
      <p>
        Nothing in this policy limits mandatory consumer rights, including
        withdrawal rights or remedies for services that are faulty or not as
        described. The highest applicable level of protection applies. Paddle
        purchases are also covered by{" "}
        <a href="https://www.paddle.com/legal/refund-policy">
          Paddle's refund policy
        </a>
        .
      </p>
      <p>
        For the full service agreement, read our{" "}
        <Link href="/terms">terms and conditions</Link>.
      </p>
    </LegalPage>
  );
}
