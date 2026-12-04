import { Link } from "react-router-dom";
import SEO from "../components/SEO";
import LegalLayout, { H2, UL } from "../legal/LegalLayout";
import { LEGAL } from "../legal/legalConfig";
import { FLAGS } from "../lib/catalog";

// Returns, defects, cancellation and early-termination terms. Source: the approved terms document
// ("yAtIverse: Returns, Defects, Cancellation and Early-Termination Terms"). The values below are the draft
// defaults. Change them here once the approver decides, then set VITE_POLICY_APPROVED=true to remove the draft banner.
const T = {
  returnDays: 30,
  warrantyMonths: 12,
  refundBusinessDays: 10,
  graceDays: 7,
  exportDays: 30,
  reminderDays: 30,
};

const SUPPORT = LEGAL.privacyEmail;

export default function Returns() {
  return (
    <>
      <SEO title="Returns, Warranty and Cancellation" description="How returns, warranty claims, plan cancellation and enrollment work for Thread devices, Thread plans and Spark." path="/returns" noindex={!FLAGS.policyApproved} />
      <LegalLayout
        title="Returns, Warranty and Cancellation"
        intro="How returns, defects, cancellation and early termination work for Thread devices, the Starter, Plus and Pro plans, and Spark. Prices are in US dollars. We ship within the United States."
        toc={[["returns", "Device returns"], ["warranty", "Defects and warranty"], ["commitment", "Thread plan enrollment"], ["cancel-capture", "Cancelling a Thread plan"], ["cancel-spark", "Spark and cancelling Spark"], ["changes", "Plan changes and usage"], ["billing", "Billing and failed payments"], ["refunds", "Refunds, taxes and disputes"], ["data", "Your data when you cancel"]]}
      >
        {!FLAGS.policyApproved && (
          <p className="rounded-xl border border-yellow-400/40 bg-yellow-400/10 p-4 text-sm text-yellow-100">
            Draft: these terms are pending final approval and may change before orders open.
          </p>
        )}

        <H2 id="returns">1. Device returns</H2>
        <UL>
          <li>You may return a Thread device within <strong>{T.returnDays} days of delivery</strong> for a refund of the device price you paid.</li>
          <li>The device must include its accessories and packaging and must not be damaged beyond normal handling. Start a return by emailing <a className="underline" href={`mailto:${SUPPORT}`}>{SUPPORT}</a> with your order number.</li>
          <li>You pay return shipping unless the device is defective.</li>
          <li>We refund to the original payment method within {T.refundBusinessDays} business days after we receive and check the device. Your bank may take longer to show it.</li>
          <li><strong>If you return the device within the window:</strong> your Thread plan and Spark end immediately, plan charges already billed for the current month are refunded, and so is any six-month Thread plan you paid up front.</li>
          <li>Taxes and shipping paid at purchase are refunded with the device price. Top-ups are not refundable once used.</li>
        </UL>

        <H2 id="warranty">2. Defects and warranty</H2>
        <UL>
          <li>Thread devices have a <strong>{T.warrantyMonths}-month limited warranty</strong> from delivery against defects in materials and workmanship under normal use.</li>
          <li>If a device arrives defective or stops working under normal use during the warranty, contact us. We will, at our choice, repair it, replace it, or refund the device price. We pay shipping both ways for warranty claims.</li>
          <li>A refund for a defective device ends the Thread plan, and we refund the prepaid months you have not used.</li>
          <li>The warranty does not cover damage from drops, liquids, unauthorized repair, misuse, normal wear, or loss. It does not exclude rights you have under the law where you live.</li>
        </UL>

        <H2 id="commitment">3. Thread plan enrollment</H2>
        <UL>
          <li><strong>Starter plan: $0 a month</strong> (300 minutes a month). <strong>Plus plan: $114 for six months</strong> paid up front ($19 a month), or $29 a month month to month (1,800 minutes a month). <strong>Pro plan: $174 for six months</strong> paid up front ($29 a month), or $49 a month month to month (unlimited transcription minutes). Every plan includes 90-day searchable history for saved notes, transcripts and summaries while the plan is active. Raw audio storage has its own allowances, and storage and other AI usage are separate from minutes.</li>
          <li>The lower Plus and Pro prices need a <strong>six-month enrollment paid up front</strong>: all six months are charged once, when you order or when the enrollment starts. When the six months end, your plan continues month to month at the regular price (Plus $29, Pro $49), billed monthly, until you cancel, unless you sign up for another six months at the lower price. We email you before your enrollment ends.</li>
          <li>The device is <strong>$119 (Thread One) or $149 (Thread Max)</strong> during our holiday promotion instead of $149 or $179. The promotional device price does not depend on which plan you choose.</li>
          <li>Starter and Plus minutes reset every monthly cycle and do not roll over. Pro has no monthly minute limit.</li>
          <li>A card on file for a $0 Starter plan does not authorize any charge for Starter, and we never upgrade you to a paid plan without you choosing it.</li>
          <li>You can change your plan at any time. An upgrade starts right away. If you are month to month, you pay for the rest of the current billing month, then the full price from your next billing date. If you are inside your six prepaid months, a new six months starts that day and you pay the new six-month price minus the value of the months you already paid for and have not used. A downgrade starts at your next billing month.</li>
          <li>Your plan, dates and amounts are shown at checkout, in your order confirmation email and in your dashboard.</li>
        </UL>

        <H2 id="cancel-capture">4. Cancelling a Thread plan and early termination</H2>
        <UL>
          <li>You can cancel your Thread plan online in your dashboard at any time, in the same way you signed up. We send a confirmation email. You can also email <a className="underline" href={`mailto:${SUPPORT}`}>{SUPPORT}</a>.</li>
          <li><strong>Starter plan ($0):</strong> you can cancel at any time. Nothing further is owed, and the lower device price stays yours.</li>
          <li><strong>Plus and Pro plans (paid):</strong> you may cancel at any time. Six-month enrollments are paid up front, so nothing more is charged for them, the prepaid months are not refunded, and your plan keeps working until the six months end. For example, cancelling a Plus plan after 2 months leaves 4 prepaid months of Plus that you can keep using. Month-to-month plans end after the month you have paid for.</li>
          <li>After the six months, your plan continues month to month at the regular price (Plus $29, Pro $49) until you cancel, or you can sign up for another six months at the lower price.</li>
          <li>We refund the unused prepaid months if you return the device in the return window, if a warranty refund applies, or if we materially change or discontinue the service during your enrollment.</li>
        </UL>

        <H2 id="cancel-spark">5. Spark plans and cancelling Spark</H2>
        <UL>
          <li><strong>Spark Business is $249 per user per month</strong>, billed monthly with no commitment. Each user includes 250 usage credits a month (1 credit is $0.20 of usage); included credits do not roll over. Spark does not include transcription minutes. Founder OS is included at no extra platform charge. Spark Starter and Spark Growth are no longer sold; accounts that already have them keep them.</li>
          <li>Cancel Spark online in your dashboard any time. Cancellation takes effect at the end of the billing month you have already paid for, and we do not refund part of a month.</li>
          <li><strong>Spark Scale</strong> ($649 per independent line per month, 5 to 50 lines) is sold by quote. Each line has its own account, data, usage and integrations, with no shared workspace and no pooled allowance. For more than 50 lines, contact Enterprise Sales. Terms for Scale and enterprise orders are in your written quote.</li>
        </UL>

        <H2 id="changes">6. Plan changes, top-ups and usage</H2>
        <UL>
          <li>Upgrades take effect right away. Downgrades take effect at the next billing month.</li>
          <li>We never upgrade you automatically, add overage charges or buy extra minutes for you, and we only add Spark credit automatically if you have turned on automatic top-up. If you reach an allowance, we warn you at 80% and pause new metered AI work at 100%. Your notes, downloads and ordinary navigation stay available.</li>
          <li>Founder OS AI assistance uses monthly assist credits per line, 10 with a Thread plan; the highest allowance that applies is used, and allowances are not added together or pooled across people. Work done by Spark Business is paid from your Spark usage credits.</li>
          <li>Minutes are shared across your workspace. Buying a second device does not add another minute allowance or another promotion.</li>
        </UL>

        <H2 id="billing">7. Billing and failed payments</H2>
        <UL>
          <li>Paid Thread plans and Spark are billed monthly to the card you provide. The device is charged once at purchase.</li>
          <li>If a payment fails we retry it and email you. After {T.graceDays} days without a successful payment, access to paid features is paused until you pay.</li>
          <li>Your dashboard shows each upcoming charge and when prices change, for example the end of a Spark introductory period.</li>
        </UL>

        <H2 id="refunds">8. Refunds, taxes and disputes</H2>
        <UL>
          <li>Refunds go to the original payment method. Sales tax is calculated from your shipping address and shown before you pay. Refunds include the tax we collected on the refunded item.</li>
          <li>If you have a billing problem, please contact us first at <a className="underline" href={`mailto:${SUPPORT}`}>{SUPPORT}</a>. We aim to reply within 2 business days.</li>
        </UL>

        <H2 id="data">9. Your data when you cancel</H2>
        <p>You can export your notes and transcripts for {T.exportDays} days after your plans end. After that we delete them as described in our <Link className="underline" to="/privacy-policy">Privacy Policy</Link>.</p>

        {(LEGAL.entityName || LEGAL.mailingAddress) && (
          <p className="text-sm text-white/70">
            {LEGAL.entityName}{LEGAL.entityName && LEGAL.mailingAddress ? ", " : ""}{LEGAL.mailingAddress}
          </p>
        )}
      </LegalLayout>
    </>
  );
}
