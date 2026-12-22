import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { CheckCircle2, MinusCircle, Clock, Info, AlertTriangle, HardDrive } from "lucide-react";
import SEO from "../components/SEO";
import Sidebar from "../components/dashboard/Sidebar";
import { useAuth } from "../lib/auth";
import { clearEntitlementsCache } from "../lib/useEntitlements";
import InfoTip from "../components/InfoTip";
import UsageMeters from "../components/dashboard/UsageMeters";
import { track } from "../lib/tracking";
import { getEntitlements, changeSubscription, cancelSubscription, undoCancelSubscription, listOrders, openCardPage } from "../lib/api";
import { saveSelection } from "../lib/orderFlow";
import SparkWallet from "../components/dashboard/SparkWallet";
import { requestScaleQuote } from "../lib/orderApi";
import { SPARK_COPY, sparkName } from "../lib/catalog";
import { appleBilled, appleBilledText } from "../lib/appleBilling";
import { CAPTURE, SPARK, SPARK_SCALE, DEVICES, FLAGS, FOUNDER_OS_VALUE, CHANGE_PRICES, CAPTURE_RANK, getCapture, getSpark, toCredits, usd } from "../lib/catalog";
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

function PlanOption({ name, price, was, lines, current, action }) {
  return (
    <div className={`rounded-2xl border p-5 ${current ? "border-transparent bg-flow-stone ring-2 ring-flow-ink" : "border-flow-ink/10 bg-flow-white"}`}>
      {current && <p className="mb-2 text-xs font-bold text-flow-ink">✓ Your current plan</p>}
      <h4 className="font-display text-sm font-bold">{name}</h4>
      <p className="my-2 text-2xl font-bold">
        {price === 0 ? "Free" : usd(price)}<span className="text-sm font-normal text-flow-ink/75">/mo</span>
        {was ? <span className="ml-2 text-sm font-normal text-flow-ink/60 line-through">{usd(was)}</span> : null}
      </p>
      <ul className="space-y-1 text-sm text-flow-ink/75">{lines.map((l) => <li key={l}>{l}</li>)}</ul>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

const orderPlanNames = (o) => [o.captureId, o.sparkId].filter(Boolean).map((id) => (getCapture(id) || {}).name || sparkName(id) || id).join(" + ");

/** One line a customer can read: where their order is. */
function orderStatus(o) {
  if (o.paymentStatus === "refunded" || o.status === "refunded") return "Refunded";
  if (!o.deviceId) return "Plan active";
  if (o.shippedAt) return `Shipped ${fmtDate(o.shippedAt)}${o.carrier ? ` with ${o.carrier}` : ""}${o.tracking ? `, tracking ${o.tracking}` : ""}`;
  return "Paid. We are preparing it to ship, and will email you the tracking number.";
}

function YourOrders({ orders }) {
  if (!orders || orders.length === 0) return null;
  return (
    <section className="mt-8">
      <h3 className="dsp mb-2 text-xl font-bold">Your orders</h3>
      <div className="space-y-3">
        {orders.map((o) => (
          <div key={o.orderId} className="rounded-2xl border border-flow-ink/10 bg-flow-white p-4 text-sm">
            <p className="font-semibold">{[o.deviceId && (DEVICES.find((d) => d.id === o.deviceId)?.name || o.deviceId), orderPlanNames(o)].filter(Boolean).join(" with ") || "Order"}</p>
            <p className="text-xs text-flow-ink/70">Ordered {fmtDate(o.paidAt || o.createdAt)} · Order number {o.orderId}</p>
            <p className="mt-1">{orderStatus(o)}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

export default function PlanPage() {
  const { email, demo, logout } = useAuth();
  const navigate = useNavigate();
  const [orders, setOrders] = useState(null);
  const [ent, setEnt] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [confirm, setConfirm] = useState(null); // { kind: 'change'|'cancel', ... } waiting for the person to confirm
  const [busy, setBusy] = useState(false);
  const [cardBusy, setCardBusy] = useState(false);
  const [notice, setNotice] = useState(null); // { ok, text }
  const [reload, setReload] = useState(0);
  const [newUsers, setNewUsers] = useState(1); // people to cover when adding Spark Business
  const [scaleSent, setScaleSent] = useState(false);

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
  }, [demo, reload]);

  // Orders list. Hidden quietly if the email is not verified yet or the server cannot be reached.
  useEffect(() => {
    if (demo) return undefined;
    let off = false;
    listOrders()
      .then((all) => { if (!off) setOrders(all.filter((o) => o.kind === "device-order" && (o.paymentStatus === "paid" || o.paymentStatus === "refunded"))); })
      .catch(() => { if (!off) setOrders(null); });
    return () => { off = true; };
  }, [demo, reload]);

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
  const canManage = Boolean(p) && ent?.isOwner !== false && !demo;
  const pending = p?.pendingChange || null;
  // Plans bought in the iPhone app are billed by Apple: only Apple can change or cancel them, so no buttons for them here.
  const apple = appleBilled(p);
  // The free website Starter that an Apple plan replaced also has an end date. It is not theirs to keep: that would be a second bill.
  const captureCancelled = !apple.thread && p?.cancellation?.captureEndsAfterMonth != null;
  const sparkCancelled = p?.cancellation?.sparkEndsAfterMonth != null;
  const cancelling = captureCancelled || sparkCancelled;
  // What "Keep my plan" (and an upgrade made while a cancellation is scheduled) takes back.
  const undoTarget = captureCancelled && sparkCancelled ? "all" : sparkCancelled ? "spark" : "capture";
  // The date a plan ends, when it ends after the billing month that is running now; otherwise the month number.
  const endsLabel = (month) => (month === (p?.billedMonths || 1) && p?.cycle?.endsAt ? `on ${fmtDate(p.cycle.endsAt)}` : `after billing month ${month}`);
  const freeStarter = captureId === "capture-starter";
  // Someone with no active plan (free trial, or plans that ended) can add one here and pay in the secure checkout.
  // A free website Starter plan under an Apple plan still runs in Stripe, though the page shows only the Apple plan.
  const hasWebPlan = p?.billing?.website ?? ((Boolean(captureId) && !apple.thread) || (Boolean(sparkId) && !apple.spark));
  const noPlan = Boolean(ent) && !demo && ent.isOwner !== false && !hasWebPlan;
  const canBuy = noPlan && FLAGS.ordersOpen && FLAGS.planCheckout;
  const ownsDevice = Boolean(ent?.ownsDevice);
  function buyPlan(extra) {
    saveSelection({ deviceId: "", commitment: "none", captureId: null, sparkId: null, ...extra });
    navigate("/checkout");
  }
  const inCommitment = !apple.thread && Boolean(p?.commitment) && (p.billedMonths || 1) < p.commitment.months;

  // Why a Thread plan button is not offered, or null when it is.
  function captureBlock(id) {
    if (apple.thread) return "Your Thread plan is billed by Apple. Change it in the iPhone app.";
    if (!captureId) return canBuy && ownsDevice ? null : "A Thread plan comes with a Thread device.";
    if (CAPTURE_RANK[id] < CAPTURE_RANK[captureId] && inCommitment) return `You can move down to this smaller plan once your six-month enrollment ends${p.commitment.endsAt ? " on " + fmtDate(p.commitment.endsAt) : ""}. Until then your current plan stays.`;
    return null;
  }

  async function runConfirm() {
    if (!confirm) return;
    setBusy(true);
    setNotice(null);
    try {
      let out;
      // The API refuses a change while a cancellation is scheduled, so an upgrade or switch made now takes the cancellation back first.
      if (confirm.kind === "change" && confirm.undoFirst) {
        await undoCancelSubscription(undoTarget);
        clearEntitlementsCache();
        try {
          out = await changeSubscription(confirm.body);
        } catch (err) {
          setConfirm(null);
          setReload((n) => n + 1);
          setNotice({ ok: false, undone: true, text: `${err.message} Your cancellation was removed, so your current plan carries on. You can cancel again on this page.` });
          return;
        }
      } else {
        out = confirm.kind === "change" ? await changeSubscription(confirm.body) : await cancelSubscription(confirm.target);
      }
      clearEntitlementsCache(); // so the sidebar and every page see the new plan at once
      track(confirm.kind === "change" ? "plan_change" : "plan_cancel", confirm.kind === "change" ? { upgrade: Boolean(confirm.upgrade), plan: confirm.body?.captureId || confirm.body?.sparkId || "renew", enroll: Boolean(confirm.enroll), undid_cancel: Boolean(confirm.undoFirst) } : { target: confirm.target });
      setNotice({ ok: true, text: out.message });
      setConfirm(null);
      setReload((n) => n + 1);
    } catch (err) {
      setNotice({ ok: false, text: err.message });
    } finally {
      setBusy(false);
    }
  }

  async function keepPlan() {
    setBusy(true);
    try { const out = await undoCancelSubscription(undoTarget); clearEntitlementsCache(); setNotice({ ok: true, text: out.message || "Your plan will carry on. The cancellation is removed." }); setReload((n) => n + 1); }
    catch (err) { setNotice({ ok: false, text: err.message }); }
    finally { setBusy(false); }
  }

  const btn = "inline-flex items-center rounded-full border border-flow-ink/20 px-4 py-2 text-sm font-semibold hover:bg-flow-stone";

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

              {cancelling && canManage && (
                <div role="status" className="mt-4 flex flex-wrap items-center gap-3 rounded-xl border-2 border-flow-ink bg-flow-yellow px-4 py-3 text-sm font-semibold text-flow-ink">
                  <AlertTriangle size={18} className="shrink-0" aria-hidden="true" />
                  <span className="flex-1">
                    {[captureCancelled && `Your ${freeStarter ? "free Starter plan" : "Thread plan"} ends ${endsLabel(p.cancellation.captureEndsAfterMonth)}.`, sparkCancelled && `Spark ends ${endsLabel(p.cancellation.sparkEndsAfterMonth)}.`].filter(Boolean).join(" ")}{" "}
                    Changed your mind? Keep your plan, or pick a plan below to upgrade instead.
                  </span>
                  <button className="inline-flex items-center rounded-full bg-flow-ink px-4 py-2 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-60" disabled={busy} onClick={keepPlan}>Keep my plan</button>
                </div>
              )}

              {(apple.thread || apple.spark) && (
                <div className="mt-4 flex items-start gap-2 rounded-lg bg-flow-stone px-3 py-2 text-sm">
                  <Info size={15} className="mt-0.5 shrink-0" />
                  <span>{appleBilledText(p, fmtDate)}</span>
                </div>
              )}

              {pending && (
                <div className="mt-4 flex items-start gap-2 rounded-lg bg-flow-stone px-3 py-2 text-sm">
                  <Info size={15} className="mt-0.5 shrink-0" />
                  A plan change is scheduled{pending.effectiveOn ? ` for ${fmtDate(pending.effectiveOn)}` : ""}:{" "}
                  {[pending.captureId && getCapture(pending.captureId)?.name, pending.sparkId && sparkName(pending.sparkId)].filter(Boolean).join(" + ")}. Nothing is charged before then.
                </div>
              )}

              <ul className="mt-4 divide-y divide-flow-ink/10">
                <Row on={Boolean(capture) || founderOs} note={capture ? (capture.minutes.replace(/ a month$/, "") + (capture.minutes.startsWith("Unlimited") ? "" : " a month")) : null}>
                  Record and transcribe with Thread
                </Row>
                <Row on={founderOs}>Connect Gmail, Calendar, Slack and HubSpot</Row>
                <Row on={insights}>Founder OS insights from your Gmail</Row>
                <Row on={meetingPrep}>Meeting prep from your Calendar</Row>
                <Row on={sparkOn} note={sparkOn ? (p.spark?.usageBased ? `${p.spark.users} user${p.spark.users === 1 ? "" : "s"}, ${toCredits(p.spark.creditPerMonth)} usage credits a month` : (p.limits?.prospects ? `${p.limits.prospects} researched prospects and ${p.limits.actions} agent actions a month` : null)) : null}>
                  Spark sales agent: prospect research, outreach drafts, CRM updates
                </Row>
              </ul>

              <div className="mt-4 flex flex-wrap gap-x-8 gap-y-2 text-sm text-flow-ink/75">
                {storageGb > 0 && <span className="flex items-center gap-1.5"><HardDrive size={14} />{storageGb} GB storage</span>}
                {p?.commitment?.endsAt && <span>Six-month enrollment ends {fmtDate(p.commitment.endsAt)}</span>}
              </div>
              <p className="mt-4 text-xs text-flow-ink/70">
                Founder OS is included with every Thread plan, with an estimated value of ${FOUNDER_OS_VALUE} a month. It is never an extra charge.
              </p>
            </section>

            {notice && (
              <div role="dialog" aria-modal="true" aria-label={notice.ok ? "Plan updated" : "Plan not changed"} className="fixed inset-0 z-[70] flex items-center justify-center bg-black/40 p-4" onClick={() => setNotice(null)}>
                <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl" onClick={(e) => e.stopPropagation()}>
                  <h3 className="dsp text-xl font-bold">{notice.ok ? "Done" : "That did not go through"}</h3>
                  <p className={`mt-3 text-sm ${notice.ok ? "text-flow-ink" : "text-flow-ink/85"}`}>{notice.text}</p>
                  {!notice.ok && <p className="mt-3 text-xs text-flow-ink/65">{notice.undone ? "You were not charged." : "Nothing was changed and you were not charged."} If this keeps happening, email {SUPPORT_EMAIL} and quote the message above.</p>}
                  <button autoFocus className="btn-primary mt-5 w-full" onClick={() => setNotice(null)}>OK</button>
                </div>
              </div>
            )}

            {!demo && <UsageMeters className="mt-6 border border-flow-ink/10" />}

            <h3 className="dsp mb-1 mt-8 text-xl font-bold">Thread plans<InfoTip title="Six months or month to month?">Plus and Pro cost less when you pay for six months up front. After that the plan is month to month at the regular price unless you sign up for another six months. Upgrading inside the six months starts a new six months: you pay the new six-month price minus the unused months you already paid for. If you cancel, your plan keeps working until the six months end, nothing more is charged, and the prepaid months are not refunded.</InfoTip></h3>
            {canManage && <p className="mb-3 text-xs text-flow-ink/70">Plus and Pro cost less when you pay for six months up front, and the regular month-to-month price after it. An upgrade starts right away. Month to month, you pay only for the rest of this month, then the full price from your next billing date. Inside your six prepaid months, an upgrade starts a new six months today and you pay the new six-month price minus the unused months you already paid for. A smaller plan starts with your next billing month.</p>}
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
              {CAPTURE.map((c) => {
                const buyHere = canBuy && ownsDevice && !captureId;
                const block = (canManage || canBuy) && captureId !== c.id ? captureBlock(c.id) : null;
                const can = canManage && captureId && captureId !== c.id && !block && !pending;
                return (
                  <PlanOption key={c.id} name={c.name} price={CHANGE_PRICES.capture[c.id]} was={null}
                    lines={[c.minutes, "90-day searchable history", `1 user, ${c.storage} storage`, ...(c.price > 0 ? [`Month to month: ${usd(CHANGE_PRICES.capture[c.id])}/mo`, `Or ${usd(c.price * 6)} for six months paid up front (${usd(c.price)}/mo)`] : [`Free for the six months that come with your order, then ${usd(CHANGE_PRICES.capture[c.id])}/mo (one-time offer)`])]} current={captureId === c.id}
                    action={can ? (
                      <div className="flex flex-wrap gap-2">
                        {[...(c.price > 0 ? [true] : []), false].map((enroll) => (
                          <button key={String(enroll)} className={btn} onClick={() => setConfirm({ kind: "change", body: enroll ? { captureId: c.id, commitment: "6" } : { captureId: c.id }, title: `Switch your Thread plan to ${c.name}`, price: CHANGE_PRICES.capture[c.id], prepay: enroll ? c.price * 6 : 0, per: "Thread plan", enroll, then: enroll ? CHANGE_PRICES.capture[c.id] : null, upgrade: CAPTURE_RANK[c.id] > CAPTURE_RANK[captureId], credit: inCommitment && !enroll && c.price > 0, undoFirst: cancelling })}>
                            {CAPTURE_RANK[c.id] > CAPTURE_RANK[captureId] ? "Upgrade" : "Switch"}{enroll ? ` · six months, ${usd(c.price * 6)} up front` : ` · month to month, ${usd(CHANGE_PRICES.capture[c.id])}/mo`}
                          </button>
                        ))}
                      </div>
                    ) : buyHere ? (
                      <button className={btn} onClick={() => buyPlan({ captureId: c.id, ownsDevice: true })}>Add this plan · {usd(CHANGE_PRICES.capture[c.id])}/mo</button>
                    ) : block ? <p className="text-xs text-flow-ink/70">{block}</p> : null} />
                );
              })}
            </div>

            {canManage && captureId && !apple.thread && !inCommitment && !pending && !cancelling && getCapture(captureId)?.price > 0 && Boolean(p?.commitment) && (
              <div className="mt-4 rounded-2xl border border-flow-ink/10 bg-flow-white p-5 text-sm">
                <p className="font-semibold">Your six-month enrollment has ended, so your Thread plan is {usd(CHANGE_PRICES.capture[captureId])}/mo.</p>
                <p className="mt-1 text-flow-ink/75">Sign up for another six months for {usd(getCapture(captureId).price * 6)} up front ({usd(getCapture(captureId).price)}/mo), charged on your next billing date.</p>
                <button className={`${btn} mt-3`} onClick={() => setConfirm({ kind: "change", body: { commitment: "6" }, title: "Sign up for another six months", price: CHANGE_PRICES.capture[captureId], prepay: getCapture(captureId).price * 6, per: "Thread plan", enroll: true, renew: true, then: CHANGE_PRICES.capture[captureId], upgrade: false })}>Sign up for another six months</button>
              </div>
            )}

            {p?.spark?.usageBased && canManage && <div className="mt-8"><SparkWallet cardOnFile={hasWebPlan} /></div>}
            <h3 className="dsp mb-3 mt-8 text-xl font-bold">Spark<InfoTip title="Spark Business">Priced per user per month, 1 to 5 users, with 250 usage credits per user each month. Your price pays for the agent seat and support; credits are what it spends on AI and data. Adding users starts right away and you pay only for the days left in your billing month. Fewer users starts at your next billing month. For 6 or more, ask for Spark Scale.</InfoTip></h3>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
              {SPARK.map((sp) => {
                const sparkInApp = apple.spark || (apple.thread && hasWebPlan); // the ending Starter subscription cannot take Spark on
                const can = canManage && hasWebPlan && !sparkInApp && sparkId !== sp.id && !pending;
                const total = sp.price * newUsers;
                return (
                  <div key={sp.id} className="sm:col-span-2">
                    <PlanOption name={sp.name} price={sp.price}
                      lines={[SPARK_COPY.tagline, ...SPARK_COPY.bullets, `${newUsers} user${newUsers === 1 ? "" : "s"}: ${usd(total)}/mo, ${toCredits(newUsers * sp.creditPerUser)} credits/mo`]} current={sparkId === sp.id}
                      action={sparkInApp ? <p className="text-xs text-flow-ink/70">{apple.spark ? "Spark is billed by Apple. Change it in the iPhone app." : sparkId ? "Your Thread plan is billed by Apple. To change Spark, email support@yativerse.ai." : "Your Thread plan is billed by Apple. Add Spark in the iPhone app."}</p> : (can || canBuy) ? (
                        <div className="space-y-3">
                          <div className="flex items-center gap-3 text-sm">
                            <span>Users</span>
                            <button type="button" aria-label="One fewer user" className={btn} onClick={() => setNewUsers(Math.max(1, newUsers - 1))}>−</button>
                            <b>{newUsers}</b>
                            <button type="button" aria-label="One more user" className={btn} onClick={() => setNewUsers(Math.min(6, newUsers + 1))}>+</button>
                          </div>
                          {newUsers > 5 ? <p className="text-sm font-semibold">Spark Business is for 1 to 5 users. For 6 or more, use Contact sales for Spark Scale.</p>
                            : can ? (
                              <button className={btn} onClick={() => setConfirm({ kind: "change", body: { sparkId: sp.id, sparkUsers: newUsers }, title: sparkId ? `Switch Spark to ${sp.name}` : `Add ${sp.name}`, price: total, per: "Spark", upgrade: !sparkId || newUsers > (p?.spark?.users || 1), undoFirst: cancelling })}>{sparkId ? "Switch to this plan" : "Add Spark"}</button>
                            ) : (
                              <button className={btn} onClick={() => buyPlan({ sparkId: sp.id, sparkUsers: newUsers })}>Add Spark</button>
                            )}
                        </div>
                      ) : null} />
                  </div>
                );
              })}
              <div className="rounded-2xl border border-flow-ink/10 bg-flow-white p-5">
                <h4 className="font-display text-sm font-bold">{SPARK_SCALE.name}</h4>
                <p className="my-2 text-sm text-flow-ink/75">{SPARK_COPY.scale}</p>
                {scaleSent ? <p className="text-sm font-semibold">Thanks. We will email you.</p> : (
                  <button className={btn} onClick={async () => { try { await requestScaleQuote({ email, users: newUsers }); setScaleSent(true); } catch (e) { setNotice({ ok: false, text: "Could not send that. Email support@yativerse.ai." }); } }}>Contact sales</button>
                )}
              </div>
            </div>
            <p className="mt-3 text-xs text-flow-ink/70">Prices in USD before tax. The plan you choose is billed at the price shown when you choose it.</p>

            {canBuy && <p className="mt-3 text-xs text-flow-ink/70">You pay in our secure checkout. {ownsDevice ? "A plan added to your Thread is billed at its regular price." : "A Thread plan needs a Thread device, so order one first."}</p>}

            {confirm && (
              <div role="dialog" aria-modal="true" aria-label={confirm.title} className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 p-4">
              <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
                <h4 className="font-display text-base font-bold">{confirm.title}</h4>
                {confirm.kind === "change" ? (
                  <p className="mt-2 text-sm text-flow-ink/75">
                    {confirm.upgrade && confirm.prepay > 0
                      ? <>Your {confirm.per} upgrade starts now, with a new six months starting today. You pay {usd(confirm.prepay)} (before tax) for the six months, less credit for the unused months of your current plan that you already paid for; the exact amount is shown on your receipt. Your billing date stays the same{p?.cycle?.endsAt ? `: ${fmtDate(p.cycle.endsAt)}` : ""}. Nothing more is charged for the Thread plan until the six months end, then it is {usd(confirm.then)} a month unless you sign up again. The prepaid months are not refundable if you cancel, and your plan keeps working until they end.</>
                      : confirm.prepay > 0
                      ? <>On your next billing date{p?.cycle?.endsAt ? ` (${fmtDate(p.cycle.endsAt)})` : ""} we charge {usd(confirm.prepay)} (before tax) for six months of your {confirm.per}. Nothing is charged today, and your current plan keeps working until then. After the six months it is {usd(confirm.then)} a month unless you sign up again. The prepaid months are not refundable if you cancel, and your plan keeps working until they end.</>
                      : confirm.upgrade && confirm.credit
                      ? <>Your {confirm.per} upgrade starts now, month to month at {usd(confirm.price)} a month (before tax), and your six-month term ends. The months you already paid for and have not used are credited to your account and used against your charges. Your billing date stays the same{p?.cycle?.endsAt ? `: ${fmtDate(p.cycle.endsAt)}` : ""}.</>
                      : confirm.upgrade
                      ? <>Your {confirm.per} upgrade starts now. Today you pay only for the days left in this billing month (just the difference if you already pay for the plan you are leaving). Your billing date stays the same{p?.cycle?.endsAt ? `: ${fmtDate(p.cycle.endsAt)}` : ""}, and from then on {confirm.price === 0 ? "it is free" : `you pay the full ${usd(confirm.price)} a month (before tax)`}.</>
                      : <>Your {confirm.per} will be {confirm.price === 0 ? "free" : `${usd(confirm.price)} a month (before tax)`} from your next billing month. Nothing is charged today, and your current plan keeps working until then.</>}
                  </p>
                ) : (
                  <p className="mt-2 text-sm text-flow-ink/75">{confirm.text}</p>
                )}
                {confirm.undoFirst && (
                  <p className="mt-2 text-sm font-semibold">This also removes your scheduled cancellation{sparkCancelled && captureCancelled ? " of Spark and your Thread plan" : sparkCancelled ? " of Spark" : ""}, so your plan carries on.</p>
                )}
                <div className="mt-4 flex gap-3">
                  <button disabled={busy} onClick={runConfirm} className="inline-flex items-center rounded-full bg-flow-yellow px-5 py-2 text-sm font-semibold text-flow-ink disabled:opacity-60">
                    {busy ? "Working…" : "Confirm"}
                  </button>
                  <button disabled={busy} onClick={() => setConfirm(null)} className={btn}>Not now</button>
                </div>
              </div>
              </div>
            )}

            {canManage && hasWebPlan && (
              <div className="mt-8">
                <h3 className="dsp mb-2 text-xl font-bold">Payment method<InfoTip title="Paying with a different card">Your plan, upgrades and automatic top-ups are charged to the card on file. Add a new card and choose it as the one to use. The card page is run by Stripe; we never see your card number.</InfoTip></h3>
                <p className="mb-3 text-sm text-flow-ink/75">Want to pay with a different card? Add it on Stripe's secure page and we will use it from your next charge.</p>
                <button className={btn} disabled={cardBusy} onClick={async () => {
                  setCardBusy(true);
                  try { window.location.href = await openCardPage(); } catch (e) { setNotice({ ok: false, text: e.message }); setCardBusy(false); }
                }}>{cardBusy ? "Opening…" : "Update payment method"}</button>
              </div>
            )}
            {canManage && ((sparkId && !apple.spark) || (captureId && !apple.thread)) && !pending && !cancelling && (
              <div className="mt-8">
                <h3 className="dsp mb-2 text-xl font-bold">Cancel<InfoTip title="What happens when I cancel">Spark ends after the billing month you paid for. A paid Thread plan keeps working until the six months you paid for are over (nothing more is charged, and the prepaid months are not refunded), or until the end of the month you paid for if you are month to month. You keep your device and basic access, and you can undo before it takes effect.</InfoTip></h3>
                <p className="mb-3 text-sm text-flow-ink/75">Spark ends after the month you have paid for. A paid Thread plan ends when the six months you paid for are over, with nothing more to pay; a free Starter plan ends after the current month. You keep your device.</p>
                <div className="flex flex-wrap gap-3">
                  {sparkId && !apple.spark && <button className={btn} onClick={() => setConfirm({ kind: "cancel", target: "spark", title: "Cancel Spark", text: "Spark will end after the month you have already paid for. Your Thread plan continues." })}>Cancel Spark</button>}
                  {captureId && !apple.thread && (freeStarter
                    ? <button className={btn} onClick={() => setConfirm({ kind: "cancel", target: "capture", title: "Cancel your free Starter plan", text: `Your free Starter plan ends ${p?.cycle?.endsAt ? "on " + fmtDate(p.cycle.endsAt) : "at the end of this billing month"}. Nothing is charged, now or later: you will not move to the ${usd(CHANGE_PRICES.capture["capture-starter"])} a month price that starts after the six free months. You keep your Thread and what you paid for it. When it ends, your account moves to Basic access: Founder OS insights and meeting prep switch off. You can undo this until then, and later you can add a plan at its regular price.` })}>Cancel Starter plan</button>
                    : <button className={btn} onClick={() => setConfirm({ kind: "cancel", target: "capture", title: "Cancel your Thread plan", text: "Your Thread plan will end after the month you have paid for, or when your prepaid six months end if that is later. Nothing more is charged, and the prepaid months are not refunded." })}>Cancel Thread plan</button>)}
                  {sparkId && captureId && !apple.spark && !apple.thread && <button className={btn} onClick={() => setConfirm({ kind: "cancel", target: "all", title: "Cancel everything", text: "Spark and your Thread plan will both end on their dates. You keep your device and Basic Founder OS." })}>Cancel everything</button>}
                </div>
              </div>
            )}

            <YourOrders orders={orders} />

            <div className="mt-6 flex flex-wrap items-center gap-4 text-sm">
              <Link to={orderLink} className="inline-flex items-center rounded-full bg-flow-yellow px-5 py-2.5 font-semibold text-flow-ink">
                See plans and order
              </Link>
              <a href={`mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent("Plan question")}`} className="font-medium underline">
                Questions: email {SUPPORT_EMAIL}
              </a>
            </div>
          </>
        ) : null}
      </main>
    </div>
  );
}
