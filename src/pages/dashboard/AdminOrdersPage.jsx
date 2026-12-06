import { useEffect, useMemo, useState } from "react";
import { Package, AlertTriangle, CheckCircle2 } from "lucide-react";
import AdminGrantPlan from "../../components/dashboard/AdminGrantPlan";
import SEO from "../../components/SEO";
import Sidebar from "../../components/dashboard/Sidebar";
import { useAuth } from "../../lib/auth";
import { adminListOrders, adminShipOrder, adminMoveOrder } from "../../lib/api";
import { CAPTURE, SPARK, LEGACY_SPARK, DEVICES, usd } from "../../lib/catalog";

/**
 * Admin > Orders. Team only (the server checks the ADMIN_EMAILS setting, so anyone else just sees "Not allowed").
 * Every paid order, what to ship and where, a Mark shipped button that emails the customer, and a way to move an
 * order to a different email when the customer signed up with another address.
 */

const CARRIERS = ["UPS", "USPS", "FedEx", "DHL", "Other"];
const planName = (id) => (CAPTURE.find((c) => c.id === id) || SPARK.concat(LEGACY_SPARK).find((s) => s.id === id) || {}).name || id;
const deviceName = (id) => (DEVICES.find((d) => d.id === id) || {}).name || id || "No device";
const when = (iso) => (iso ? new Date(iso).toLocaleString("en-US", { month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit" }) : "");
const btn = "inline-flex items-center rounded-full border border-flow-ink/20 px-4 py-2 text-sm font-semibold hover:bg-flow-stone disabled:opacity-60";
const primary = "inline-flex items-center rounded-full bg-flow-yellow px-5 py-2 text-sm font-semibold text-flow-ink disabled:opacity-60";
const field = "rounded-lg border border-flow-ink/20 bg-flow-white px-3 py-2 text-sm";

function OrderCard({ o, onChanged }) {
  const [carrier, setCarrier] = useState("UPS");
  const [tracking, setTracking] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [showMove, setShowMove] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState(null);
  const a = o.shipTo;
  const address = [a.name, a.line1, a.line2, [a.city, a.state, a.postalCode].filter(Boolean).join(" "), a.country].filter(Boolean).join("\n");

  async function run(fn, okText) {
    setBusy(true); setMsg(null);
    try { await fn(); setMsg({ ok: true, text: okText }); onChanged(okText); } catch (e) { setMsg({ ok: false, text: e.message }); } finally { setBusy(false); }
  }

  const status = o.paymentStatus === "refunded" ? "Refunded" : o.shippedAt ? "Shipped" : o.needsShipping ? "Needs shipping" : "No device to ship";
  const tone = o.paymentStatus === "refunded" ? "bg-flow-stone" : o.needsShipping ? "bg-flow-yellow" : "bg-flow-stone";

  return (
    <article className="rounded-2xl border border-flow-ink/10 bg-flow-white p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="font-display text-base font-bold">{o.email}</h3>
          <p className="text-xs text-flow-ink/70">Paid {when(o.paidAt)} · Order {o.orderId}</p>
        </div>
        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${tone}`}>{status}</span>
      </div>

      <dl className="mt-3 grid gap-x-8 gap-y-1 text-sm sm:grid-cols-3">
        <div><dt className="text-xs text-flow-ink/70">Device</dt><dd>{deviceName(o.deviceId)}</dd></div>
        <div><dt className="text-xs text-flow-ink/70">Plans</dt><dd>{o.plans === "No plan" ? "No plan" : o.plans.split(" + ").map(planName).join(" + ")}</dd></div>
        <div><dt className="text-xs text-flow-ink/70">Charged today (with tax)</dt><dd>{o.totalCents ? usd(o.totalCents / 100) : "$0"}</dd></div>
      </dl>

      {o.deviceId && (
        <div className="mt-3">
          <p className="text-xs text-flow-ink/70">Ship to</p>
          <pre className="whitespace-pre-wrap font-body text-sm">{address || "No address saved. Open this order in Stripe."}</pre>
          {o.phone && <p className="mt-1 text-sm">Phone: <a className="underline" href={`tel:${o.phone}`}>{o.phone}</a></p>}
        </div>
      )}

      {o.problem && (
        <p className="mt-3 flex items-start gap-2 rounded-lg bg-flow-stone px-3 py-2 text-sm"><AlertTriangle size={15} className="mt-0.5 shrink-0" />Something did not finish for this order: {o.problem}. Stripe retries by itself. If it is still here tomorrow, ask your developer.</p>
      )}

      {o.shippedAt && <p className="mt-3 flex items-center gap-2 text-sm"><CheckCircle2 size={15} className="text-flow-success" />Shipped {when(o.shippedAt)} with {o.carrier}{o.tracking ? `, tracking ${o.tracking}` : ""}.</p>}

      {o.needsShipping && (
        <div className="mt-4 flex flex-wrap items-end gap-3">
          <label className="text-xs text-flow-ink/70">Carrier<br />
            <select value={carrier} onChange={(e) => setCarrier(e.target.value)} className={field}>{CARRIERS.map((c) => <option key={c}>{c}</option>)}</select>
          </label>
          <label className="text-xs text-flow-ink/70">Tracking number<br />
            <input value={tracking} onChange={(e) => setTracking(e.target.value)} className={field} placeholder="Optional" />
          </label>
          <button disabled={busy} className={primary} onClick={() => run(() => adminShipOrder({ orderId: o.orderId, email: o.email, carrier, tracking }), "Marked shipped. The customer was emailed.")}>
            <Package size={15} className="mr-2" />{busy ? "Working…" : "Mark shipped and email customer"}
          </button>
        </div>
      )}

      {o.paymentStatus === "paid" && (
        <div className="mt-4">
          <button className="text-xs font-medium underline" onClick={() => setShowMove(!showMove)}>{showMove ? "Hide" : "Customer signed up with a different email?"}</button>
          {showMove && (
            <div className="mt-2 flex flex-wrap items-end gap-3">
              <label className="text-xs text-flow-ink/70">Move this order and its plans to<br />
                <input type="email" value={newEmail} onChange={(e) => setNewEmail(e.target.value)} className={field} placeholder="their-other-email@example.com" />
              </label>
              <button disabled={busy || !newEmail} className={btn} onClick={() => run(() => adminMoveOrder({ orderId: o.orderId, email: o.email, newEmail }), `Moved to ${newEmail}. Both addresses were emailed.`)}>Move order</button>
            </div>
          )}
        </div>
      )}

      {msg && <p className={`mt-3 text-sm ${msg.ok ? "text-flow-success" : "text-flow-ink"}`} role="status">{msg.text}</p>}
    </article>
  );
}

export default function AdminOrdersPage() {
  const { logout } = useAuth();
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [tab, setTab] = useState("ship");
  const [n, setN] = useState(0);
  const [notice, setNotice] = useState(null);

  useEffect(() => {
    let off = false;
    adminListOrders().then((d) => { if (!off) { setData(d); setError(null); } }).catch((e) => { if (!off) setError(e.message); });
    return () => { off = true; };
  }, [n]);

  const shown = useMemo(() => {
    if (!data) return [];
    if (tab === "ship") return data.orders.filter((o) => o.needsShipping);
    if (tab === "problems") return data.orders.filter((o) => o.problem);
    return data.orders;
  }, [data, tab]);

  const tabBtn = (id, label, count) => (
    <button key={id} onClick={() => setTab(id)} className={`rounded-full px-4 py-2 text-sm font-semibold ${tab === id ? "bg-flow-ink text-flow-cream" : "border border-flow-ink/20"}`}>{label}{count != null ? ` (${count})` : ""}</button>
  );

  return (
    <div className="flex min-h-screen bg-flow-cream font-body text-flow-ink">
      <SEO title="Admin orders — yAtIverse" description="Team-only order list." />
      <Sidebar onLogout={logout} />
      <main className="flex-1 px-5 py-8 sm:px-8 lg:px-10">
        <h1 className="dsp text-[2.25rem] font-bold sm:text-[3rem]">Orders</h1>
        <p className="mb-6 mt-1 max-w-2xl text-sm text-flow-ink/75">Every paid order. When you post a device, press Mark shipped and the customer gets an email with the tracking number.</p>

        {error && <p className="rounded-xl border border-flow-ink/15 bg-flow-stone px-4 py-3 text-sm">{error === "Not allowed." ? "This page is for the yAtIverse team only. Your email is not on the admin list (the ADMIN_EMAILS setting)." : error}</p>}
        {!data && !error && <div className="h-40 animate-pulse rounded-2xl bg-flow-white" />}
        {notice && <p role="status" className="mb-4 flex items-center gap-2 rounded-xl border border-flow-success/30 bg-flow-success/10 px-4 py-3 text-sm text-flow-success"><CheckCircle2 size={15} />{notice}</p>}
        {data && <AdminGrantPlan />}
        {data && (
          <>
            <div className="mb-5 flex flex-wrap gap-2">
              {tabBtn("ship", "To ship", data.toShip)}
              {tabBtn("problems", "Problems", data.problems)}
              {tabBtn("all", "All paid orders", data.orders.length)}
            </div>
            {shown.length === 0 ? (
              <p className="rounded-2xl border border-flow-ink/10 bg-flow-white p-6 text-sm text-flow-ink/75">{tab === "ship" ? "Nothing to ship right now." : tab === "problems" ? "No problems. Every paid order finished setting up." : "No paid orders yet."}</p>
            ) : (
              <div className="space-y-4">{shown.map((o) => <OrderCard key={o.orderId} o={o} onChanged={(text) => { setNotice(text); setN((x) => x + 1); }} />)}</div>
            )}
          </>
        )}
      </main>
    </div>
  );
}
