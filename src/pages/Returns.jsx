import { Link } from "react-router-dom";
import SEO from "../components/SEO";
import LegalLayout, { H2, UL } from "../legal/LegalLayout";
import { LEGAL } from "../legal/legalConfig";
import { FLAGS } from "../lib/catalog";

// Returns, replacements and refunds. Source: the "Returns, replacements and refunds" review draft of 3 Dec 2026 (bundle section and
// the Standard plan note removed; six-month plans are paid up front). The values below are the draft defaults. Change them here once the approver decides, then set VITE_POLICY_APPROVED=true to remove the draft banner.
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
  const mail = <a className="underline" href={`mailto:${SUPPORT}`}>{SUPPORT}</a>;
  const cell = "border border-white/10 p-3 align-top text-sm";
  return (
    <>
      <SEO title="Returns, replacements and refunds" description="How returns, replacements, refunds, warranty and plan cancellation work for Thread devices, Thread plans and Spark." path="/returns" noindex={!FLAGS.policyApproved} />
      <LegalLayout
        title="Returns, replacements and refunds"
        intro="Clear steps for getting help with your device, understanding refund options and managing your independent subscriptions. Prices are in US dollars. We ship within the United States."
        toc={[["scope", "Scope and definitions"], ["process", "Our resolution process"], ["first30", "First-30-day device refund"], ["six-months", "Optional return through six months"], ["limits", "Limits of the voluntary program"], ["warranty", "12-month limited warranty"], ["downtime", "Credit for verified downtime"], ["plans", "Thread plans and six-month prepay"], ["spark", "Spark and Founder OS"], ["shipping", "Return authorization and shipping"], ["timing", "Inspection and refund timing"], ["data", "Recordings and account data"], ["rights", "Your rights and contacting us"]]}
      >
        {!FLAGS.policyApproved && (
          <p className="rounded-xl border border-yellow-400/40 bg-yellow-400/10 p-4 text-sm text-yellow-100">
            Review draft, not yet effective: this policy is pending business and legal review. Your existing accepted order terms continue to apply.
          </p>
        )}

        <p>Having trouble with your Thread device? Contact {mail}. We first assess the problem and offer troubleshooting, repair or replacement. Eligible paid Thread plans receive a credit for verified downtime. If those options are not acceptable to you, a qualifying device return requested within {T.returnDays} days of delivery receives a full refund of the device amount actually paid.</p>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr><th className={cell}>Situation</th><th className={cell}>Device remedy</th><th className={cell}>What happens to your Thread plan</th></tr>
            </thead>
            <tbody>
              <tr><td className={cell}>First {T.returnDays} days from delivery</td><td className={cell}>Troubleshooting or replacement offered first. If declined or unsuccessful, a refund of the device amount actually paid. Plan charges are not part of the device refund.</td><td className={cell}>Plans are not cancelled automatically. Six months paid up front are not refunded; the plan keeps working until they end.</td></tr>
              <tr><td className={cell}>After {T.returnDays} days, through six calendar months from purchase</td><td className={cell}>If you decline a suitable repair or replacement and choose to return the device, a condition-based refund of up to 50% may apply.</td><td className={cell}>Prepaid months are not refunded; the plan keeps working until they end. Spark stays independent.</td></tr>
              <tr><td className={cell}>Covered defect during the {T.warrantyMonths}-month limited warranty</td><td className={cell}>Repair or suitable replacement at no charge. Unresolved failures get the remedy in section 6; the 50% cap does not apply.</td><td className={cell}>Downtime credits apply to the affected paid plan.</td></tr>
              <tr><td className={cell}>More than six months after purchase</td><td className={cell}>No ordinary voluntary device refund. Warranty and legal rights continue.</td><td className={cell}>Each subscription follows its own cancellation terms.</td></tr>
            </tbody>
          </table>
        </div>

        <H2 id="scope">1. Scope and definitions</H2>
        <p>This policy covers Thread One and Thread Max bought directly from us for delivery in the United States. Orders through a retailer, marketplace or app store follow that seller's refund procedure, without reducing your warranty or legal rights. A separately signed business agreement may set other commercial terms.</p>
        <p>"Thread plan" means the Starter, Plus or Pro transcription service. Spark is a separately purchased AI sales agent. Founder OS comes with eligible services at no separate platform charge. Refunds apply to amounts actually paid, not to a crossed-out price or an estimated included value.</p>

        <H2 id="process">2. Our resolution process</H2>
        <UL>
          <li>Contact {mail} with your order number, device serial number, delivery date and a short description of the issue. We may ask for photos, diagnostic logs or a short demonstration, but not private recordings or account passwords.</li>
          <li>We first check safety, setup, charging, pairing, app permissions, compatibility and firmware, and may offer guided troubleshooting, repair, or a new or certified-refurbished replacement.</li>
          <li>You do not have to complete repeated troubleshooting sessions or accept a replacement to keep an eligible first-{T.returnDays}-day return. Tell us if you prefer a refund. A safety concern or accessibility limitation is handled with an appropriate alternative.</li>
          <li>We record the date of your original request. Time spent waiting for our response, diagnosis or an agreed repair attempt does not make a timely request late.</li>
        </UL>

        <H2 id="first30">3. First-{T.returnDays}-day device refund</H2>
        <UL>
          <li>Request the return within {T.returnDays} calendar days after confirmed delivery. If troubleshooting, repair or replacement does not resolve your concern, or you decline those options, you may return the device for a full refund of the device price you actually paid, after any discount. The device must be returned: cancelling a plan does not produce a hardware refund.</li>
          <li>Reasonable trial use and the defect you are reporting do not disqualify the device. Include the device and supplied accessories. Original packaging is preferred; equivalent protective packaging is fine. Loss, a different returned device, fraud, or damage beyond reasonable trial use may affect eligibility; we explain any proposed reduction first and let you respond.</li>
          <li>A complete first-{T.returnDays}-day return has no restocking fee. Sales tax is refunded with the device amount. The {T.returnDays}-day window starts at delivery, including for a preorder. A replacement does not restart the window, but a timely claim stays open until resolved.</li>
          <li>A device refund does not refund a plan. If you paid for six months of Plus or Pro up front, those months are not refunded and your plan keeps working until they end. Your plan and any Spark subscription continue unless you cancel them.</li>
        </UL>

        <H2 id="six-months">4. Optional device return through six months</H2>
        <p>After the first {T.returnDays} days, you may request a voluntary return through the date six calendar months after the purchase date on your receipt. This applies when you do not want to keep the device and decline an available suitable repair or replacement. It is separate from warranty and legal remedies. The refund is up to 50% of the amount you actually paid for the device, set by condition on inspection:</p>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead><tr><th className={cell}>Condition on inspection</th><th className={cell}>Voluntary device refund</th></tr></thead>
            <tbody>
              <tr><td className={cell}>Complete device and accessories; normal cosmetic wear only. A covered manufacturing defect is not customer-caused damage.</td><td className={cell}>50% of device price paid</td></tr>
              <tr><td className={cell}>Significant cosmetic wear or missing nonessential accessories; otherwise safe and suitable for refurbishment.</td><td className={cell}>35%</td></tr>
              <tr><td className={cell}>Documented customer-caused, repairable damage or missing essential accessories; safe recovery is still practical.</td><td className={cell}>20%</td></tr>
              <tr><td className={cell}>No device returned; serial mismatch or confirmed fraud; damage makes safe recovery impractical.</td><td className={cell}>0% under this program (warranty and legal rights assessed separately)</td></tr>
            </tbody>
          </table>
        </div>
        <p>We send you the proposed grade, our findings and the refund amount before completing the refund. You may dispute the findings or decline the offer, and we then explain how to get your device back and any shipping cost. No extra condition deduction is applied on top of the table. Example: a device bought for $149 that qualifies for 50% receives $74.50, plus the tax adjustment.</p>

        <H2 id="limits">5. Limits of the voluntary program</H2>
        <p>After the six-month cutoff, ordinary change-of-mind returns are not refundable under this program. The {T.warrantyMonths}-month limited warranty and any longer legal rights still apply. The 50% cap never reduces a refund owed for an unresolved covered failure, misdelivery, a recall or another mandatory remedy.</p>

        <H2 id="warranty">6. {T.warrantyMonths}-month limited hardware warranty</H2>
        <UL>
          <li>Thread devices have a {T.warrantyMonths}-month limited warranty from delivery against defects in materials and workmanship under normal use. For a covered failure we repair the device or give you an equivalent working replacement at no charge, including covered shipping.</li>
          <li>A replacement may be new or certified refurbished, and we tell you which before it ships. A refurbished unit is tested and functionally equivalent. We do not substitute a materially lower-specification device without your agreement. Replacement coverage lasts for the longer of the original warranty's remaining time or 90 days after delivery.</li>
          <li>If repair or replacement attempts fail, or we cannot provide a working device within a reasonable time, we offer an appropriate remedy, including a refund of the device price actually paid. If we cannot supply a plan you have paid for, we credit or refund the part we could not supply.</li>
          <li>The warranty excludes loss, theft, ordinary cosmetic wear, and damage from misuse, accidental impact, liquid exposure contrary to the instructions, or third-party work that caused the failure. A broken seal or third-party service alone does not void coverage. Normal battery aging is different from a battery manufacturing defect. These exclusions do not limit rights that cannot lawfully be excluded.</li>
        </UL>

        <H2 id="downtime">7. Credit for verified downtime</H2>
        <UL>
          <li>When a covered device fault, or our repair or replacement process, prevents you from using a paid Thread plan, we credit the documented unusable period, normally from the date you reported it until service is restored or a working replacement is delivered.</li>
          <li>Credit = the plan's net monthly price (for a six-month prepay, the prepaid amount divided by six) divided by the days in that month, times the eligible downtime days. For example, a $19 plan in a 30-day month with 10 eligible days receives $6.33.</li>
          <li>Credits apply to your next Thread plan charge, including any new six-month prepay. If no further charge is due, we refund the credit to your original payment method where practicable. A $0 plan generates no cash credit. A repair credit does not restart or extend your six-month term.</li>
        </UL>

        <H2 id="plans">8. Thread plans and six-month prepay</H2>
        <UL>
          <li><strong>Starter is $0 a month</strong> (300 minutes). <strong>Plus is $114 for six months</strong> paid up front ($19 a month) or $29 a month month to month (1,800 minutes). <strong>Pro is $174 for six months</strong> paid up front ($29 a month) or $49 a month month to month (unlimited transcription minutes). Every plan includes 90-day searchable history while the plan is active. The device price ($119 Thread One, $149 Thread Max) is a separate holiday promotion that does not depend on your plan.</li>
          <li>A six-month plan is charged once, when you order or when the six months start. Returning or replacing a device does not by itself cancel its plan. If you cancel during the six months, your plan keeps working until they end, nothing more is charged, and the prepaid months are not refunded, except where we fail to supply the service, a charge was unauthorized or duplicated, or the law gives you a right to a refund.</li>
          <li>After six months your plan continues month to month at the regular price (Plus $29, Pro $49), billed monthly, until you cancel. We email you before the six months end. You can sign up for another six months at the lower price from your dashboard.</li>
          <li><strong>Changing plans.</strong> You can cancel online at any time. A downgrade starts at your next billing month, once the six months you paid for are over. An upgrade starts right away. If you are inside your six prepaid months, a new six months starts that day and you pay the new six-month price minus the value of the months you already paid for and have not used (for example, upgrading from Plus to Pro after three months: $174 minus 3 × $19 = $117). If you would rather not start a new six months, you can upgrade month to month at the regular price (Pro $49 a month): your six-month term ends and the months you paid for and have not used are credited to your account. If you are already month to month, you pay for the rest of the current month, then the full new price from your next billing date.</li>
          <li>A saved card for a $0 Starter plan authorizes no charge, and we never move you to a paid plan unless you choose it. Starter and Plus minutes reset every monthly cycle and do not roll over.</li>
        </UL>

        <H2 id="spark">9. Spark and Founder OS</H2>
        <UL>
          <li>Spark is an independent AI sales agent that can be used without a Thread device. A device return, device fault or Thread plan cancellation does not cancel Spark or create a Spark refund. Cancel Spark separately in your dashboard.</li>
          <li><strong>Spark Business is $249 per user per month</strong>, billed monthly with no commitment. Each user includes 250 usage credits a month (1 credit is $0.20 of usage); included credits do not roll over. Cancelling stops the next renewal, access continues through the month you paid for, and there is no refund of part of a month. Billing errors, material service failures and legal rights are exceptions.</li>
          <li><strong>Spark Scale</strong> is sold by quote, and terms for Scale and enterprise orders are in your written quote.</li>
          <li>Founder OS stays included while an eligible service is active. We do not deduct its estimated included value from a device refund.</li>
          <li>Top-ups: used credit is not refundable. Unused top-up credit follows the expiry and refund terms shown when you buy it, with legal and service-failure exceptions.</li>
        </UL>

        <H2 id="shipping">10. Return authorization and shipping</H2>
        <UL>
          <li>Contact {mail} before sending a device. We issue a return authorization (RMA), the return address and packing instructions. Ship within 14 days after the instructions are issued, unless we agree otherwise. Do not send a device to an unconfirmed address.</li>
          <li>We pay reasonable tracked shipping for covered defects, wrong items and delivery damage. For an ordinary voluntary return you pay return shipping. We never deduct hypothetical shipping from an order advertised with free shipping.</li>
          <li>Report swelling, overheating, smoke, leakage or battery damage before shipping. Stop using or charging an unsafe device, and do not place it in ordinary mail until we confirm a safe method.</li>
          <li>Keep your tracking receipt. A carrier loss is investigated separately and does not void your claim.</li>
        </UL>

        <H2 id="timing">11. Inspection and refund timing</H2>
        <UL>
          <li>We aim to reply within two business days and inspect a return within three business days of receiving it. We start an approved refund within {T.refundBusinessDays} business days after we have the device and the information needed to verify the claim, or sooner where the law requires.</li>
          <li>Refunds go to the original payment method unless we agree another lawful method. Tax on the refunded amount is refunded too. Your bank may take longer to show the funds. App-store purchases follow that store's refund process.</li>
          <li>If a plan payment fails we retry it and email you. After {T.graceDays} days without a successful payment, paid features pause until a payment succeeds.</li>
        </UL>

        <H2 id="data">12. Recordings and account data</H2>
        <p>Back up your recordings, notes and transcripts before sending a device. When safe, unlink it and erase its local data, and never send passwords. If it cannot be erased, tell us so we can restrict access and sanitize it. A return does not delete your cloud content or close your account. After your last eligible service ends you have {T.exportDays} days to export your notes and transcripts; after that we delete them as described in our <Link className="underline" to="/privacy-policy">Privacy Policy</Link>. Account deletion is a separate request.</p>

        <H2 id="rights">13. Your rights and contacting us</H2>
        <p>This limited warranty gives you specific legal rights, and you may have other rights that vary by state. Nothing here limits a mandatory refund, warranty, payment-dispute, cancellation or other legal right, and contacting us does not waive a legal deadline or your right to dispute a charge. We honor the policy you accepted for your order and do not reduce an existing customer's rights. Questions or a charge that looks wrong: {mail}.</p>

        {(LEGAL.entityName || LEGAL.mailingAddress) && (
          <p className="text-sm text-white/70">
            Seller and warrantor: {LEGAL.entityName}{LEGAL.entityName && LEGAL.mailingAddress ? ", " : ""}{LEGAL.mailingAddress}
          </p>
        )}
      </LegalLayout>
    </>
  );
}
