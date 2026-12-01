import { useState } from "react";
import { adminGrantPlan, adminRevokePlan } from "../../lib/api";

const field = "rounded-lg border border-flow-ink/20 bg-flow-white px-3 py-2 text-sm";
const btn = "inline-flex items-center rounded-full border border-flow-ink/20 px-4 py-2 text-sm font-semibold hover:bg-flow-stone disabled:opacity-60";
const primary = "inline-flex items-center rounded-full bg-flow-yellow px-5 py-2 text-sm font-semibold text-flow-ink disabled:opacity-60";

/** Admin: give someone a plan without payment, or end a plan given this way. Paying customers are refused by the server. */
export default function AdminGrantPlan() {
  const [email, setEmail] = useState("");
  const [capture, setCapture] = useState("");
  const [spark, setSpark] = useState("");
  const [users, setUsers] = useState(1);
  const [endsOn, setEndsOn] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState(null);

  async function run(fn, okText) {
    setBusy(true); setMsg(null);
    try { await fn(); setMsg({ ok: true, text: okText }); } catch (e) { setMsg({ ok: false, text: e.message }); } finally { setBusy(false); }
  }
  const grant = (e) => { e.preventDefault(); run(() => adminGrantPlan({ email, captureId: capture || null, sparkId: spark || null, sparkUsers: users, endsOn: endsOn || undefined, note }), `Done. ${email} now has the plan, and was emailed.`); };

  return (
    <section className="mb-8 rounded-2xl border border-flow-ink/10 bg-flow-white p-5">
      <h2 className="font-display text-lg font-bold">Give someone a plan by hand</h2>
      <p className="mt-1 max-w-2xl text-sm text-flow-ink/75">For partners, friends or replacements. No payment is taken. The person must already have an account. Someone who pays through Stripe cannot be changed here.</p>
      <form onSubmit={grant} className="mt-4 grid gap-3 sm:grid-cols-2">
        <label className="text-sm">Their sign-in email<input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} className={`${field} mt-1 w-full`} /></label>
        <label className="text-sm">Thread plan
          <select value={capture} onChange={(e) => setCapture(e.target.value)} className={`${field} mt-1 w-full`}>
            <option value="">None</option><option value="capture-starter">Starter</option><option value="capture-plus">Plus</option><option value="capture-pro">Pro</option>
          </select></label>
        <label className="text-sm">Spark plan
          <select value={spark} onChange={(e) => setSpark(e.target.value)} className={`${field} mt-1 w-full`}>
            <option value="">None</option><option value="spark-business">Spark Business</option>
          </select></label>
        {spark === "spark-business" && <label className="text-sm">Spark users (1 to 5)<input type="number" min="1" max="5" value={users} onChange={(e) => setUsers(Number(e.target.value))} className={`${field} mt-1 w-full`} /></label>}
        <label className="text-sm">Ends on (optional)<input type="date" value={endsOn} onChange={(e) => setEndsOn(e.target.value)} className={`${field} mt-1 w-full`} /></label>
        <label className="text-sm">Note to yourself (optional)<input value={note} onChange={(e) => setNote(e.target.value)} className={`${field} mt-1 w-full`} /></label>
        <div className="flex flex-wrap gap-2 sm:col-span-2">
          <button className={primary} disabled={busy || (!capture && !spark)} type="submit">Give this plan</button>
          <button type="button" className={btn} disabled={busy || !email} onClick={() => window.confirm(`End the hand-given plan for ${email}?`) && run(() => adminRevokePlan({ email }), `The hand-given plan for ${email} has ended.`)}>End their hand-given plan</button>
        </div>
      </form>
      {msg && <p role="status" className={`mt-3 text-sm ${msg.ok ? "text-flow-success" : "font-semibold"}`}>{msg.text}</p>}
    </section>
  );
}
