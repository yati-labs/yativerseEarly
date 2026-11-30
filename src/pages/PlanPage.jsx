import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { CheckCircle2, MinusCircle, Clock, Info, AlertTriangle, HardDrive } from "lucide-react";
import SEO from "../components/SEO";
import Sidebar from "../components/dashboard/Sidebar";
import { useAuth } from "../lib/auth";
import { getEntitlements } from "../lib/api";
import { CAPTURE, SPARK, SPARK_SCALE, FLAGS, FOUNDER_OS_VALUE, getCapture, getSpark, usd } from "../lib/catalog";
import { SAMPLE_ENTITLEMENTS } from "../lib/sampleRingData";

/**
 * Your Plan. Shows what the account bought, using the same plans and prices as /order (src/lib/catalog.js).
 * What the account may use comes from GET /api/entitlements (`product`, `founderOS`, `accessReason`); this page never
 * decides access itself. Accounts with no purchase yet are on the free trial.
 */

const SUPPORT_EMAIL = "support@yativerse.ai";
const GB = 1024 * 1024 * 1024;

function daysLeft(iso) {
  if (!iso) return null;
  return Math.max(0, Math.ceil((new Date(iso).getTime() - Date.now()) / (24 * 60 * 60 * 1000)));
}

function fmtDate(iso) {
  if (!iso) return null;
  return new Date(iso).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
}

function Tick({ on }) {
  return on
    ? <CheckCircle2 size={16} className="shrink-0 text-flow-success" aria-label="Included" />
    : <MinusCircle size={16} className="shrink-0 text-flow-ink/40" aria-label="Not included" />;
}

function Row({ on, children, note }) {
  return (
    <li className="flex items-start gap-2.5 py-2 text-sm">
      <span className="mt-0.5"><Tick on={on} /></span>
      <span className={on ? "text-flow-ink" : "text-flow-ink/60"}>
        {children}
        {note && <span className="text-flow-ink/70"> · {note}</span>}
      </span>
    </li>
  );
}

// Why Founder OS is off, in words for the person. Mirrors the app's messages.
function lockedMessage(ent) {
  if (ent.founderOS) return null;
  switch (ent.accessReason) {
    case "payment_failed": return "Your last payment did not go through, so Founder OS is paused. Update your payment to switch it back on.";
    case "canceled": return "Your plan was cancelled. Choose a plan to switch Founder OS back on.";
    case "trial_expired": return "Your free trial has ended. Choose a plan to keep using Founder OS.";
    default: return "Founder OS comes with every Thread plan, including the free Starter plan. Choose a plan to turn it on.";
  }
}

function PlanOption({ name, price, was, lines, current }) {
  return (
    <div className={`rounded-2xl border p-5 ${current ? "border-transparent bg-flow-stone ring-2 ring-flow-ink" : "border-flow-ink/10 bg-flow-white"}`}>
      {current && <p className="mb-2 text-xs font-bold text-flow-ink">✓ Your current plan</p>}
      <h4 className="font-display text-sm font-bold">{name}</h4>
      <p className="my-2 text-2xl font-bold">
        {price === 0 ? "Free" : usd(price)}<span className="text-sm font-normal text-flow-ink/75">/mo</span>
        {was ? <span className="ml-2 text-sm font-normal text-flow-ink/60 line-through">{usd(was)}</span> : null}
      </p>
      <ul className="space-y-1 text-sm text-flow-ink/75">{lines.map((l) => <li key={l}>{l}</li>)}</ul>
    </div>
  );
}

export default function PlanPage() {
  const { email, demo, logout } = useAuth();
  const [ent, setEnt] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (demo) {
        if (!cancelled) { setEnt(SAMPLE_ENTITLEMENTS); setLoading(false); }
        return;
      }
      try {
        const data = await getEntitlements();
        if (!cancelled) setEnt(data);
      } catch (err) {
        if (!cancelled) setError(err.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [demo]);

  const p = ent?.product || null; // null: free trial, or an account from before Thread plans
  const captureId = p?.planIds?.find((id) => id.startsWith("capture-")) || null;
  const sparkId = p?.planIds?.find((id) => id.startsWith("spark-")) || null;
  const capture = getCapture(captureId);
  const spark = getSpark(sparkId);
  const locked = ent ? lockedMessage(ent) : null;
  const trialDays = ent && !p && ent.status === "trial" ? daysLeft(ent.trialEndsAt) : null;
  const storageGb = p?.limits?.storageGb || (ent?.storage?.limitBytes ? Math.round(ent.storage.limitBytes / GB) : 0);
  const founderOs = Boolean(ent?.founderOS);
  // Accounts with no purchase record (trial) get Founder OS whole while the trial runs.
  const insights = p ? p.insights === true && founderOs : founderOs;
  const meetingPrep = p ? p.meetingPrep === true && founderOs : founderOs;
  const sparkOn = Boolean(p?.sparkAgent) && founderOs;
  const orderLink = FLAGS.ordersEnabled ? "/order" : "/yati-flow";

  return (
    <div className="flex min-h-screen bg-flow-cream font-body text-flow-ink">
      <SEO title="Your Plan — yAtIverse" description="Your Thread plan, Spark plan and what they include." />
      <Sidebar onLogout={logout} planLabel={ent?.planName} planStatus={ent?.status} />

      <main className="flex-1 px-5 py-8 sm:px-8 lg:px-10">
        <div className="mb-6">
          <h1 className="dsp text-[2.25rem] font-bold sm:text-[3rem]">Your Plan</h1>
          <p className="mt-0.5 text-sm text-flow-ink/75">{email}</p>
        </div>

        {(demo || error) && (
          <div className="mb-6 flex items-start gap-2.5 rounded-xl border border-flow-ink/15 bg-flow-stone px-4 py-3 text-sm">
            <Info size={16} className="mt-0.5 shrink-0" />
            <span>{error ? `Couldn't reach yati-api (${error}).` : "Sample data. This is demo mode; log in to see your real plan."}</span>
          </div>
        )}

        {loading ? (
          <div className="h-56 animate-pulse rounded-2xl bg-flow-white" />
        ) : ent ? (
          <>
            <section className="rounded-2xl border border-flow-ink/10 bg-flow-white p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-xs text-flow-ink/70">Plan</p>
                  <h2 className="dsp text-2xl font-bold">{ent.planName}</h2>
                </div>
                <div className="flex items-center gap-3">
                  {trialDays !== null && (
                    <span className="flex items-center gap-1.5 text-xs font-medium text-flow-ink/75">
                      <Clock size={13} />{trialDays === 0 ? "Trial ends today" : `${trialDays} day${trialDays === 1 ? "" : "s"} left in trial`}
                    </span>
                  )}
                  {ent.status && <span className="rounded-full bg-flow-stone px-3 py-1 text-xs font-semibold capitalize">{ent.status}</span>}
                </div>
              </div>

              {locked && (
                <div className="mt-4 flex items-start gap-2 rounded-lg bg-flow-stone px-3 py-2 text-sm">
                  <AlertTriangle size={15} className="mt-0.5 shrink-0" />{locked}
                </div>
              )}
              {p?.paymentIssueSince && founderOs && (
                <div className="mt-4 flex items-start gap-2 rounded-lg bg-flow-stone px-3 py-2 text-sm">
                  <AlertTriangle size={15} className="mt-0.5 shrink-0" />
                  A payment did not go through on {fmtDate(p.paymentIssueSince)}. Founder OS keeps working for {p.graceDays} days, then pauses until it is fixed.
                </div>
              )}

              <ul className="mt-4 divide-y divide-flow-ink/10">
                <Row on={Boolean(capture) || founderOs} note={capture ? (capture.minutes.replace(/ a month$/, "") + (capture.minutes.startsWith("Unlimited") ? "" : " a month")) : null}>
                  Record and transcribe with Thread
                </Row>
                <Row on={founderOs}>Connect Gmail, Calendar, Slack and HubSpot</Row>
                <Row on={insights}>Founder OS insights from your Gmail</Row>
                <Row on={meetingPrep}>Meeting prep from your Calendar</Row>
                <Row on={sparkOn} note={sparkOn && p.limits ? `${p.limits.prospects} researched prospects and ${p.limits.actions} agent actions a month` : null}>
                  Spark sales agent: prospect research, outreach drafts, CRM updates
                </Row>
              </ul>

              <div className="mt-4 flex flex-wrap gap-x-8 gap-y-2 text-sm text-flow-ink/75">
                {storageGb > 0 && <span className="flex items-center gap-1.5"><HardDrive size={14} />{storageGb} GB storage</span>}
                {p?.commitment?.endsAt && <span>Six-month enrollment ends {fmtDate(p.commitment.endsAt)}</span>}
                {p?.cancellation?.captureEndsAfterMonth != null && <span>Thread plan ends after billing month {p.cancellation.captureEndsAfterMonth}</span>}
                {p?.cancellation?.sparkEndsAfterMonth != null && <span>Spark ends after billing month {p.cancellation.sparkEndsAfterMonth}</span>}
              </div>
              <p className="mt-4 text-xs text-flow-ink/70">
                Founder OS is included with every Thread plan, with an estimated value of ${FOUNDER_OS_VALUE} a month. It is never an extra charge.
              </p>
            </section>

            <h3 className="dsp mb-3 mt-8 text-xl font-bold">Thread plans</h3>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
              {CAPTURE.map((c) => (
                <PlanOption key={c.id} name={c.name} price={c.price} was={FLAGS.showReferencePrices ? c.reference : null}
                  lines={[c.minutes, "90-day searchable history", `1 user, ${c.storage} storage`]} current={captureId === c.id} />
              ))}
            </div>

            <h3 className="dsp mb-3 mt-8 text-xl font-bold">Spark</h3>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
              {SPARK.map((s) => (
                <PlanOption key={s.id} name={s.name} price={s.price}
                  lines={[`${s.prospects} researched prospects a month`, `${s.actions} agent actions a month`, `1 user, ${s.storage} storage`]} current={sparkId === s.id} />
              ))}
              <div className="rounded-2xl border border-flow-ink/10 bg-flow-white p-5">
                <h4 className="font-display text-sm font-bold">{SPARK_SCALE.name}</h4>
                <p className="my-2 text-2xl font-bold">{usd(SPARK_SCALE.pricePerLine)}<span className="text-sm font-normal text-flow-ink/75"> per line/mo</span></p>
                <p className="text-sm text-flow-ink/75">{SPARK_SCALE.minLines} to {SPARK_SCALE.maxLines} lines, by quote.</p>
              </div>
            </div>
            <p className="mt-3 text-xs text-flow-ink/70">Prices in USD before tax. Spark prices shown are the regular monthly prices; early-signup introductory prices are on the order page.</p>

            <div className="mt-6 flex flex-wrap items-center gap-4 text-sm">
              <Link to={orderLink} className="inline-flex items-center rounded-full bg-flow-yellow px-5 py-2.5 font-semibold text-flow-ink">
                See plans and order
              </Link>
              <a href={`mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent("Change my plan")}`} className="font-medium underline">
                Change or cancel a plan: email {SUPPORT_EMAIL}
              </a>
            </div>
          </>
        ) : null}
      </main>
    </div>
  );
}
