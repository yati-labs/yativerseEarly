import SEO from "../components/SEO";
import { Link } from "react-router-dom";
import LegalLayout, { H2 } from "../legal/LegalLayout";
import { LEGAL } from "../legal/legalConfig";
import { FLAGS } from "../lib/catalog";

// Terms of Service. Review draft written from how the Service works on 4 Dec 2026 (six-month plans paid up front, Spark credits,
// Returns policy of 3 Dec). Governing law and forum are for counsel to fill in. Shown with a review banner and noindex until
// VITE_POLICY_APPROVED is set. Keep the version string below in step with the text: the app and API record which version a person accepted.
export const TERMS_VERSION = "2026-12-04";

export default function Terms() {
  const LAW_STATE = FLAGS.policyApproved ? "the State of [to be set]" : "[state, to be set by counsel]";
  const LAW_FORUM = FLAGS.policyApproved ? "the courts of that state" : "[courts or arbitration, to be set by counsel]";
  return (
    <>
      <SEO title="Terms of Service" description="The terms that apply when you order a Thread device, use the yAtIverse apps and dashboard, or subscribe to a Thread plan or Spark." path="/terms" noindex={!FLAGS.policyApproved} />
      <LegalLayout
        title="Terms of Service"
        intro="The terms that apply when you order a Thread device, use the yAtIverse apps and dashboard, or subscribe to a Thread plan or Spark."
        toc={[["who","Who we are and what these terms cover"],["use","Who can use the Service"],["account","Your account"],["device","The Thread device and your order"],["shipping","Shipping and delivery"],["returns","Returns, replacements and warranty"],["plans","Plans, billing and automatic renewal"],["cancel","Cancelling"],["refunds","Refunds"],["spark","Spark Business and usage credits"],["scale","Spark Scale"],["recording","Recording, consent and your content"],["ai","AI output"],["connected","Connected services"],["aup","Acceptable use"],["asis","The Service as provided"],["liability","Limit of liability"],["ending","Ending the agreement"],["changes","Changes"],["law","Governing law and disputes"],["contact","Contact"]]}
      >
        {!FLAGS.policyApproved && (
          <p className="rounded-xl border border-yellow-400/40 bg-yellow-400/10 p-4 text-sm text-yellow-100">
            Review draft — not yet effective. These terms are submitted for business and legal review. Governing law and the company mailing address are still to be confirmed. Your existing accepted order terms continue to apply.
          </p>
        )}
        <p className="text-sm text-white/70">Yati Solutions LLC, doing business as yAtIverse · Version {TERMS_VERSION}</p>
        <H2 id="who">1. Who we are and what these terms cover</H2>
        <p>These terms are a contract between you and Yati Solutions LLC, doing business as yAtIverse (“yAtIverse”, “we”, “us”). They cover our website at yativerse.ai, your dashboard, the Thread device (Thread One and Thread Max), the Thread plans (Starter, Plus, Pro), Spark, Founder OS and the yAtIverse apps (together, the “Service”).</p>
        <p>By placing an order, creating an account or using the Service you agree to these terms and to our Privacy Policy. If you use the Service for a company, you confirm you can bind that company, and “you” includes it.</p>
        <H2 id="use">2. Who can use the Service</H2>
        <p>You must be at least 18 and able to enter a contract to place an order or to make any credit card transaction or other payment, including buying or changing a plan, adding Spark users and adding usage credit. People under 18 may not make any purchase or payment, and we do not accept payments from them. They may use the app as it is, as long as they meet the age requirement in our Privacy Policy (the Service is not directed to children under 13). Give us accurate information and keep it current.</p>
        <H2 id="account">3. Your account</H2>
        <p>You sign in with the email address you used to order or sign up, or with Google or Apple where offered. You are responsible for what happens under your account and for keeping your sign-in secure. Tell us at support@yativerse.ai if you think someone else has access.</p>
        <p>The person who orders or first signs in is the account owner. Only the owner can change plans, cancel, add Spark users or add usage credit. Other people on your plan can use it but cannot change billing.</p>
        <p>You can delete your account from your dashboard or the app. Deleting cancels your paid plans straight away, as described in the deletion screen when it is available, and your data is deleted after the waiting period shown there.</p>
        <H2 id="device">4. The Thread device and your order</H2>
        <p>Thread One and Thread Max are physical recording devices. Prices are in US dollars and shown before tax; tax is added at checkout where it applies. The device price you see at checkout is the price you pay, and it does not depend on the Thread plan you choose.</p>
        <p>An order is accepted when payment succeeds and we send an order confirmation. We may cancel and refund an order we cannot fulfil, that looks fraudulent, or that contains a pricing error.</p>
        <p>The device is yours once delivered. Ending a plan never takes the device back; it only ends the plan benefits.</p>
        <H2 id="shipping">5. Shipping and delivery</H2>
        <p>We ship within the United States. Delivery dates are estimates, not promises. Risk of loss passes to you on delivery.</p>
        <H2 id="returns">6. Returns, replacements and warranty</H2>
        <p>Returns, replacements, refunds and the limited hardware warranty are set out in our Returns, replacements and refunds policy, which is part of these terms. Nothing in these terms limits rights you have by law, such as a remedy for a faulty device.</p>
        <H2 id="plans">7. Plans, billing and automatic renewal</H2>
        <p>Thread plans (Starter, Plus, Pro) and Spark Business are subscriptions. Month-to-month plans renew automatically every billing month until you cancel, and we charge the card you gave us. Current plan names, prices and what each includes are shown at yativerse.ai/order and in your dashboard when you buy.</p>
        <p>Starter plan. Starter is free for the six-month enrollment that comes with your Thread order (300 minutes a month). After the six months it continues month to month at $19 a month, charged to the card you gave us, until you cancel or upgrade. The free six months are a one-time offer and cannot be repeated. We email you 30, 7 and 1 days before the free period ends and show a reminder in the app and your dashboard. If you cancel before it ends, nothing is charged.</p>
        <p>Billing month. Your billing month starts on the day your plan was activated and runs to the same day of the next month (the last day for shorter months). Monthly limits such as Thread minutes and Spark included credit follow your billing month, not the calendar month.</p>
        <p>Six months paid up front. Plus and Pro cost less if you pay for six months at once (Plus $114, Pro $174 before tax, which is $19 and $29 a month). The six months are charged once, when you order or when the six months start, and the plan is $0 a month while they run. After six months the plan continues month to month at the regular price (Plus $29, Pro $49) until you cancel, unless you sign up for another six months. We email you before the six months end.</p>
        <p>Changing plans. If you are inside your six prepaid months, upgrading starts a new six months from that day and you pay the new six-month price minus the value of the months you already paid for and have not used. You can instead upgrade month to month at the regular price; your six-month term then ends and the unused months are credited to your account. If you are month to month, an upgrade takes effect immediately and you pay for the rest of the billing month, then the full price from your next billing date. A smaller plan or fewer Spark users takes effect at your next billing month, after any prepaid six months have ended.</p>
        <p>Failed payments. If a payment fails we tell you and retry. Paid features stay on for a 7-day grace period; after that paid features pause until a payment succeeds, and you keep your device and basic access.</p>
        <H2 id="cancel">8. Cancelling</H2>
        <p>You can cancel in your dashboard under Plan. A cancelled Spark plan ends after the billing month you have already paid for. A cancelled six-month Thread plan keeps working until the six months you paid for end, nothing more is charged, and the prepaid months are not refunded. A cancelled month-to-month Thread plan ends after the month you have paid for. Until a plan ends you can change your mind with Keep my plan. After it ends you keep your device and basic access.</p>
        <H2 id="refunds">9. Refunds</H2>
        <p>Except where the law gives you a right, or where we say otherwise in writing (including in the Returns, replacements and refunds policy), payments for subscriptions, six-month prepaid plans and usage credits are not refundable, and we do not refund part of a billing month. We do refund or credit service we fail to supply.</p>
        <H2 id="spark">10. Spark Business and usage credits</H2>
        <p>Spark Business is priced per user per month ($249 per user at list price). It pays for the Spark sales-agent seat: prospect research, outreach drafts, CRM updates and team support. When Spark does work it spends usage credits on AI models and data providers.</p>
        <p>What a credit is. 1 credit equals $0.20 of usage at our list rates. Each Spark user gets 250 credits ($50 of usage) every billing month. We may change list rates; the credits a task uses are shown in your dashboard.</p>
        <p>Included credit. Included credits renew each billing month, are not carried over, and expire at the end of the billing month. Users added mid-month receive included credit for the days remaining.</p>
        <p>Added credit. You can buy more credits ($50, $100 or $250 at a time, which is 250, 500 or 1,250 credits). Credits you buy expire 12 months after purchase and are used after your included credits. Credits are a prepaid right to use the Service, have no cash value, cannot be transferred and are not refundable except as the law requires.</p>
        <p>When credit runs out. Spark jobs stop until you add credit or your included credit renews. Work already completed is charged.</p>
        <H2 id="scale">11. Spark Scale</H2>
        <p>Spark Scale is a custom plan with its own written quote and terms. Asking for a quote creates no obligation for either side.</p>
        <H2 id="recording">12. Recording, consent and your content</H2>
        <p>Thread records and transcribes conversations. You are responsible for telling the people you record and for getting any consent the law requires where you and they are. Some places require every person in a conversation to agree. Do not record where recording is prohibited.</p>
        <p>You own your recordings, transcripts, emails, calendar data and other content (“your content”). You give us a limited licence to store, process and display it, and to send it to the AI and data providers we use, only to run the Service for you. We do not sell your content. How we handle personal data is in our Privacy Policy.</p>
        <H2 id="ai">13. AI output</H2>
        <p>Spark and Thread use AI. Transcripts, summaries, prospect research and email drafts can be wrong or incomplete. Check them before you rely on them or send them. You are responsible for what you send or do with them. Spark drafts outreach; you decide what is sent.</p>
        <H2 id="connected">14. Connected services</H2>
        <p>The Service can connect to your Gmail, Calendar, Slack, HubSpot and similar accounts, and uses providers for data and AI. You choose what to connect and can disconnect at any time. Those services have their own terms, and we are not responsible for them or for changes they make. Some features may stop working if a provider changes or becomes unavailable.</p>
        <H2 id="aup">15. Acceptable use</H2>
        <p>Do not use the Service to break the law, send spam or harassing messages, scrape or resell data from it, infringe others’ rights, record people unlawfully, try to break or overload it, share your account with people who are not on your plan, or build a competing product from it. Spark outreach must follow the anti-spam and marketing laws that apply to you. We may limit or suspend use that breaks these rules.</p>
        <H2 id="asis">16. The Service as provided</H2>
        <p>We work to keep the Service running, but it is provided “as is” and “as available”, and we do not promise it will be uninterrupted or error-free. This does not limit warranties that cannot lawfully be excluded, including the limited hardware warranty in our Returns policy.</p>
        <H2 id="liability">17. Limit of liability</H2>
        <p>To the extent the law allows, we are not liable for indirect or consequential loss, lost profits or lost data, and our total liability for anything connected to the Service is limited to the amount you paid us in the 12 months before the claim. Nothing excludes liability that cannot lawfully be excluded.</p>
        <H2 id="ending">18. Ending the agreement</H2>
        <p>You can stop using the Service and cancel your plans at any time (section 8). We may suspend or end your access if you break these terms, do not pay, or use the Service unlawfully, and will tell you why where we can. After your last paid plan ends you keep your device. You then have 30 days to export your notes and transcripts, after which we delete your content as described in our Privacy Policy.</p>
        <H2 id="changes">19. Changes</H2>
        <p>We may update these terms. For material changes we will email you or show a notice at least 30 days before they apply, and you may be asked to accept the new version. Using the Service after that means you accept them. Price changes to an existing plan apply from your next billing month after notice.</p>
        <H2 id="law">20. Governing law and disputes</H2>
        <p>These terms are governed by the laws of {LAW_STATE}. Disputes go to {LAW_FORUM}, except where your local consumer law gives you the right to use your own courts.</p>
        <H2 id="contact">21. Contact</H2>
        <p>Questions or notices: support@yativerse.ai.</p>
        <p>See also our <Link className="underline" to="/returns">Returns, replacements and refunds policy</Link>, <Link className="underline" to="/privacy-policy">Privacy Policy</Link> and <Link className="underline" to="/cookie-policy">Cookie Policy</Link>.</p>
        {LEGAL.mailingAddress && <p className="text-sm text-white/70">{LEGAL.mailingAddress}</p>}
      </LegalLayout>
    </>
  );
}
