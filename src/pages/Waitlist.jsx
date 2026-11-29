import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ChevronDown } from "lucide-react";
import { FlowPage } from "../components/flow/SiteChrome";
import { C, R, eyebrow, wrapX } from "../components/flow/style";
import { joinWaitlist } from "../lib/api";
import { getAttribution } from "../lib/tracking";

// Waitlist (/waitlist) in the yAtI Flow look. The form sends the same payload as before (source: "waitlist-page").
const PERKS = [
  ["Early pricing", "Waitlist members hear pricing first, with early pricing on the devices and platform.", "bg-[#ffd900]"],
  ["Shape the product", "Your feedback directly influences what gets built.", "bg-white"],
  ["Community access", "First invites to the private Discord for builders and founders when it opens.", "bg-white"],
];

const FAQS = [
  ["Is yAtIverse available right now?", "We're in early access. Joining the waitlist puts you first in line when we open doors."],
  ["What does it cost?", "We'll share pricing with waitlist members first, with founder-friendly tiers for early-stage builders."],
  ["Do I need the wearables?", "No. You can start with Founder OS. yAtI Flow devices deepen the experience but aren't required."],
  ["What happens after I join?", "A confirmation email, then early updates on launch timing and community invites as they open."],
  ["Who is yAtIverse built for?", "Founders, creators, operators and builders who want to turn ideas into action."],
];

const STAGES = [
  ["aspiring", "Aspiring founder"], ["building", "Currently building"], ["operator", "Operator / freelancer"],
  ["creator", "Creator / personal brand"], ["student", "Student with big ideas"],
];

const field = "w-full rounded-2xl border border-[#21200b]/15 bg-white px-4 py-3.5 text-[#21200b] outline-none placeholder:text-[#21200b]/45 focus:border-[#21200b]";

export default function Waitlist() {
  const [form, setForm] = useState({ name: "", email: "", role: "" });
  const [status, setStatus] = useState("idle"); // idle | loading | success | error
  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  function submit(e) {
    e.preventDefault();
    setStatus("loading");
    joinWaitlist({ ...form, source: "waitlist-page", landing: window.location.pathname, ...getAttribution() })
      .then(() => { setStatus("success"); setForm({ name: "", email: "", role: "" }); })
      .catch(() => setStatus("error"));
  }

  return (
    <FlowPage path="/waitlist">
      <section className={`${wrapX} grid items-start gap-10 pt-12 md:grid-cols-2 md:gap-14 md:pt-24`}>
        <R>
          <p className={eyebrow}>Early access</p>
          <h1 className="dsp t-hero mt-5 font-bold">Start up right inside the yAtIverse.</h1>
          <p className="mt-6 max-w-lg text-lg leading-relaxed opacity-75 md:text-xl">Get launch updates for yAtI Flow, Founder OS and your Digital C-Suite. No purchase required.</p>
        </R>
        <R delay={0.1} className="rounded-[2rem] p-5 md:rounded-[3rem] md:p-10" style={{ background: C.violet }}>
          <h2 className="dsp t-3 font-bold">Claim your spot</h2>
          <p className="mt-2 text-sm">No credit card. No commitments.</p>
          <form onSubmit={submit} className="mt-6 flex flex-col gap-4">
            <div>
              <label htmlFor="name" className="mb-1.5 block text-sm font-semibold">Your name</label>
              <input id="name" name="name" type="text" required autoComplete="name" placeholder="Arjun Sharma" value={form.name} onChange={change} className={field} />
            </div>
            <div>
              <label htmlFor="email" className="mb-1.5 block text-sm font-semibold">Email address</label>
              <input id="email" name="email" type="email" required autoComplete="email" placeholder="you@example.com" value={form.email} onChange={change} className={field} />
            </div>
            <div>
              <label htmlFor="role" className="mb-1.5 block text-sm font-semibold">I am a…</label>
              <select id="role" name="role" value={form.role} onChange={change} className={field}>
                <option value="">Select your stage</option>
                {STAGES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
              </select>
            </div>
            <button type="submit" disabled={status === "loading"} className="mt-1 inline-flex items-center justify-center gap-2 rounded-full bg-[#21200b] px-7 py-4 font-semibold text-[#f7f3f0] transition hover:bg-black disabled:opacity-50">
              {status === "loading" ? "Submitting…" : "Join the waitlist"} <ArrowRight size={16} aria-hidden="true" />
            </button>
            {status === "success" && <p role="status" className="rounded-2xl bg-[#f7f3f0] p-3 text-center text-sm font-semibold">Thank you. You're on the waitlist. We will email you with launch updates.</p>}
            {status === "error" && <p role="alert" className="rounded-2xl bg-[#f7f3f0] p-3 text-center text-sm font-semibold text-[#b42318]">Something went wrong. Please try again.</p>}
            <p className="text-xs leading-5">We will email you about launch timing and availability. Unsubscribe anytime. See our <Link to="/privacy-policy" className="underline underline-offset-2">Privacy Policy</Link>.</p>
          </form>
        </R>
      </section>

      <section className={`${wrapX} pt-16 md:pt-36`}>
        <R><p className={eyebrow}>Why join now</p><h2 className="dsp t-1 mt-4 font-bold">Be first, and shape it.</h2></R>
        <div className="mt-8 grid gap-3 md:mt-12 md:grid-cols-3 md:gap-4">
          {PERKS.map(([t, d, tone], i) => (
            <R key={t} delay={i * 0.04} className={`rounded-[1.5rem] p-6 md:rounded-[2rem] md:p-8 ${tone}`}>
              <h3 className="dsp t-3 font-bold">{t}</h3>
              <p className="mt-3 opacity-80">{d}</p>
            </R>
          ))}
        </div>
      </section>

      <section className={`${wrapX} grid gap-10 pt-16 md:grid-cols-[0.8fr_1.2fr] md:pt-36`}>
        <R><h2 className="dsp t-1 font-bold">Questions, answered.</h2></R>
        <div className="divide-y divide-[#21200b]/10 border-y border-[#21200b]/10">
          {FAQS.map(([q, a]) => (
            <details key={q} className="group py-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-lg font-semibold">{q}<span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#21200b]/[0.07] transition-transform group-open:rotate-180"><ChevronDown size={16} aria-hidden="true" /></span></summary>
              <p className="mt-3 max-w-2xl leading-relaxed opacity-75">{a}</p>
            </details>
          ))}
        </div>
      </section>
    </FlowPage>
  );
}
