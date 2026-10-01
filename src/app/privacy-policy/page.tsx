import type { Metadata } from "next";
import { LegalPage } from "@/components/legal-page";
import { siteDetails } from "@/lib/site-details";

export const metadata: Metadata = { title: "Privacy policy | Video Bot" };

export default function PrivacyPage() {
  return (
    <LegalPage title="Privacy policy">
      <p>
        {siteDetails.company} operates Video Bot and is responsible for the
        personal information described in this policy. This policy covers our
        website, accounts and WhatsApp video download service.
      </p>
      <h2>Information we process</h2>
      <ul>
        <li>
          Account information, including your email address and authentication
          sessions. If you sign in with Google, we also receive your name,
          profile image and Google account identifier.
        </li>
        <li>
          Your WhatsApp number and the verification information used to connect
          it to your account.
        </li>
        <li>
          Messages and video links you send to the bot, which we process to
          fulfill your request.
        </li>
        <li>
          Request records and operational logs, such as message identifiers,
          sender number, source platform, processing status, file size and error
          details.
        </li>
        <li>
          Support messages you send us. Our hosting providers may also process
          connection and security data, including IP addresses.
        </li>
      </ul>
      <h2>How we use it</h2>
      <p>
        We use this information to create your account, verify your number,
        download and deliver videos, maintain the service, prevent abuse and
        answer support requests. We process it as needed to perform our
        agreement with you, meet legal obligations and protect the service.
        Where applicable law requires consent, we ask for it separately.
      </p>
      <h2>Videos and third-party services</h2>
      <p>
        Resend processes your email address and sign-in email to deliver a magic
        link. If you choose Google sign-in, Google handles authentication under
        its own privacy policy. We use the returned account information to sign
        you in. We do not request access to your inbox or Google Drive.
      </p>
      <p>
        We download videos to temporary storage for processing and remove
        working files when processing completes. Video Bot is not a permanent
        video archive. Copies delivered to WhatsApp remain subject to your
        settings and Meta's retention practices.
      </p>
      <p>
        Meta receives the messages, phone numbers and video files needed for
        WhatsApp delivery. The source platform receives requests for the links
        you submit. Hosting and database providers process information needed to
        operate Video Bot. When you purchase through Paddle, Paddle processes
        payment information under its own{" "}
        <a href="https://www.paddle.com/legal/privacy">privacy notice</a>. We do
        not receive or store full payment card details.
      </p>
      <p>
        We do not sell personal information. Providers may process data outside
        your country. Where required, we use the safeguards applicable law
        requires for international transfers.
      </p>
      <h2>Cookies and account sessions</h2>
      <p>
        We use authentication cookies to keep you signed in and protect account
        requests. You can remove these through your browser, but you may need to
        sign in again. This policy does not cover cookies or tracking used by
        the source platforms or WhatsApp.
      </p>
      <h2>Retention and security</h2>
      <p>
        We keep account records while needed to provide the service and retain
        support, security and transaction records for as long as necessary for
        their purpose or applicable legal requirements. We use access controls
        and protected credentials to help secure data. No system can guarantee
        complete security.
      </p>
      <h2>Your choices and rights</h2>
      <p>
        Depending on applicable law, you may request access, correction,
        deletion, portability or restrictions on how we process your personal
        information. You can also raise a complaint with the relevant data
        protection authority. To make a request or close your account, email{" "}
        <a href={`mailto:${siteDetails.supportEmail}`}>
          {siteDetails.supportEmail}
        </a>{" "}
        with Video Bot in the subject. We may need to verify that the request
        comes from you.
      </p>
      <h2>Age requirement and updates</h2>
      <p>
        Video Bot is for adults. We do not knowingly collect personal information
        from children. We may update this policy as the service changes and will
        notify you of material changes where required.
      </p>
      <h2>Contact</h2>
      <p>
        For privacy questions, contact {siteDetails.company} at{" "}
        <a href={`mailto:${siteDetails.supportEmail}`}>
          {siteDetails.supportEmail}
        </a>
        .
      </p>
    </LegalPage>
  );
}
