import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage } from "@/components/legal-page";
import { siteDetails } from "@/lib/site-details";

export const metadata: Metadata = { title: "Terms and conditions | Video Bot" };

export default function TermsPage() {
  return (
    <LegalPage title="Terms and conditions">
      <p>
        Video Bot is operated by {siteDetails.company}, a company based in
        Brazil. These terms govern your use of our website, account and WhatsApp
        video download service. By using Video Bot, you agree to these terms and
        our <Link href="/privacy-policy">privacy policy</Link>.
      </p>
      <h2>1. What Video Bot does</h2>
      <p>
        Send a public Instagram, TikTok or YouTube video link to Video Bot on
        WhatsApp. When the source permits a download and the file meets our
        processing limits, we send an MP4 back to the same chat. Private posts,
        playlists and unsupported websites are outside the service. The final
        video file must be no larger than 15 MB.
      </p>
      <p>
        Downloads depend on the source platform, network availability and
        WhatsApp. Some links cannot be processed. We do not guarantee that every
        public video will work, or that a video will retain its original
        resolution. Video Bot is an independent service and is not affiliated
        with Meta, Instagram, TikTok or YouTube.
      </p>
      <h2>2. Your account</h2>
      <p>
        You must be at least 18 years old or the age of majority where you live.
        Use accurate account details, connect a WhatsApp number you control and
        keep access to your email or Google account secure. You are responsible
        for requests made through your account.
      </p>
      <h2>3. Content and permitted use</h2>
      <p>
        Only download content you own or have permission to download. A public
        post does not automatically give you permission to copy, publish or use
        its content commercially. You are responsible for respecting the rights
        of creators, applicable law and the source platform's rules.
      </p>
      <ul>
        <li>Do not use Video Bot to infringe copyright or other rights.</li>
        <li>
          Do not bypass access controls, private accounts, paywalls or technical
          restrictions.
        </li>
        <li>
          Do not send unlawful content, abuse the service, resell access or
          automate bulk requests.
        </li>
      </ul>
      <p>
        We may suspend access for abuse, unlawful activity or a material breach
        of these terms. Content rights remain with their respective owners. Save
        Bot does not grant you a license to the videos you download.
      </p>
      <h2>4. Price and download allowance</h2>
      <p>
        The monthly plan costs {siteDetails.monthlyPrice} USD and includes{" "}
        {siteDetails.videosPerMonth} successful downloads per billing month. You
        can try {siteDetails.trialVideos} successful downloads before
        subscribing. Failed downloads do not consume the allowance. Unused
        downloads do not roll over. Any applicable taxes and the total charge
        appear at checkout before you pay.
      </p>
      <p>
        Creating an account does not authorize a payment. A paid subscription
        starts only after you complete checkout and accept the recurring charge.
        It renews monthly unless you cancel before the next renewal. We will
        notify you of price changes before they affect your subscription.
      </p>
      <h2>5. Payments, cancellation and refunds</h2>
      <p>
        When you purchase through Paddle, Paddle.com acts as the authorized
        reseller and Merchant of Record. Paddle manages payments, billing
        support and returns. We provide the software and product support. Paddle
        purchases are also subject to its{" "}
        <a href="https://www.paddle.com/legal/buyer-terms">buyer terms</a>.
      </p>
      <p>
        You can cancel future renewals through the subscription management link
        in your payment receipt, through{" "}
        <a href="https://paddle.net">Paddle support</a>, or by contacting us.
        Cancellation takes effect at the end of the paid billing period. It does
        not automatically request a refund. Refunds follow our{" "}
        <Link href="/refund-policy">refund policy</Link>.
      </p>
      <h2>6. Privacy and temporary files</h2>
      <p>
        We process account details, your connected phone number and the messages
        needed to fulfill your requests. Video files use temporary storage
        during processing. Our{" "}
        <Link href="/privacy-policy">privacy policy</Link> explains what we
        collect, what providers receive and how to contact us about your data.
      </p>
      <h2>7. Availability and responsibility</h2>
      <p>
        We may maintain, update or interrupt the service. Source platforms and
        WhatsApp may also change their systems or restrict access. To the extent
        permitted by law, we do not accept liability for indirect losses arising
        from unavailable downloads or third-party services. Nothing in these
        terms excludes rights, guarantees or liability that applicable law does
        not allow us to exclude.
      </p>
      <h2>8. Changes and disputes</h2>
      <p>
        We may update these terms and will give notice of material changes
        before they apply. Contact us first if you have a dispute so we can try
        to resolve it. Brazilian law applies, subject to any mandatory consumer
        protections and jurisdiction rights where you live.
      </p>
      <h2>9. Contact</h2>
      <p>
        For product support or questions about these terms, contact{" "}
        {siteDetails.company} at{" "}
        <a href={`mailto:${siteDetails.supportEmail}`}>
          {siteDetails.supportEmail}
        </a>
        . Include Video Bot in the subject line.
      </p>
    </LegalPage>
  );
}
