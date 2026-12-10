import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, Check } from "lucide-react";
import { FlowPage } from "../components/flow/SiteChrome";
import WaitlistForm from "../components/WaitlistForm";
import { C, R, btnDark, btnLine, eyebrow, wrapX } from "../components/flow/style";
import { SPARK, usd } from "../lib/catalog";
import { captureAttribution, initMetaPixel, track } from "../lib/tracking";
import { ctaMode, startCheckout } from "../lib/orderFlow";
import EarlyAccessModal from "../components/EarlyAccessModal";

// Spark-Y launch landing page (/spark-y), for ads and launch emails. One goal: get a person to start Spark-Y.
// Write the product name as "Spark-Y" on this page. Price comes from catalog.js so it matches checkout.
// Screens show sample people and companies, not real ones. No customer quotes or results until we have real ones.
const NAME = "Spark-Y";
const PRICE = SPARK[0].price;
// While true the page only collects early-access emails, even if checkout is switched on. Set false to sell Spark-Y here.
const EARLY_ACCESS_ONLY = true;
const DISMISS_KEY = "yati_spark_popup_dismissed";

const PROBLEM = [
  ["Finding the right people takes hours", "You search, check, copy, paste. Then you do it again tomorrow."],
  ["Writing to each one is slow", "A first email that sounds like you takes real time, so most never get written."],
  ["Follow-up slips", "Replies arrive, meetings pile up, and the next step is forgotten."],
];

const HOW = [
  ["Tell Spark-Y who you sell to", "Set your industries, company sizes and regions once. Paste your website and Spark-Y drafts your company description for you."],
  ["Ask in plain words", "“Find 10 heads of operations at logistics companies in Texas.” Spark-Y searches, ranks each person Strong, Possible or Weak, and tells you why."],
  ["Approve what goes out", "Spark-Y writes a first email for each person in your voice. You read it, change it and tap Approve. It sends from your own Gmail."],
];

const GET = [
  "Finds people who fit who you sell to, and explains each fit",
  "Writes a first email per person, with three subject lines to choose from",
  "Sends from your own Gmail, only after you approve",
  "Shows replies in your Inbox and drafts follow-ups on request",
  "Prepares you for calls from your calendar",
  "Works from the iPhone app and the web; 1 to 5 users",
];

const CONTROL = [
  "No email is sent until you approve it.",
  "Connect Gmail, Google Calendar, HubSpot and Slack with their own sign-in. Disconnect any of them in one tap.",
  "Your data isn't used to train AI models.",
  "Delete your account and data from the app or the web, any time.",
];

const FAQ = [
  ["Will Spark-Y ever send an email on its own?", "No. Spark-Y writes drafts. Every email waits for your approval and goes out from your own Gmail."],
  ["Where do the contacts come from?", "From a licensed business-contact database, searched by role, company and region."],
  ["Do I need a Thread device?", "No. Spark-Y works on its own. With a Thread, Spark-Y can also draft follow-ups from your recorded meetings."],
  ["How much is it?", `${usd(PRICE)} per user per month, before tax. Teams of 6 or more can ask us for a tailored Spark Scale quote.`],
  ["Can I cancel?", "Yes. See the Terms for how cancellation and billing work."],
  ["Who is it for?", "Founders and small sales teams who sell to businesses and want help with prospecting and first outreach."],
];

// A single drawn example so visitors see the product, not just read about it.
function Demo() {
  return (
    <div className="mx-auto w-full max-w-[360px] rounded-[2.5rem] bg-[#21200b] p-2.5 shadow-xl">
      <div className="flex flex-col gap-3 rounded-[2rem] p-4" style={{ background: C.violet }}>
        <p className="ml-auto max-w-[85%] rounded-[1.25rem] rounded-br-md bg-[#21200b] px-4 py-3 text-sm text-[#f7f3f0]">Find 10 heads of operations at logistics companies in Texas.</p>
        <p className="rounded-2xl bg-white p-3.5 text-sm">Found 10. <b>4 Strong</b>, 5 Possible, 1 Weak.</p>
        <div className="rounded-2xl bg-white p-3.5">
          <div className="flex items-center justify-between gap-3"><div><p className="text-sm font-semibold">Emily Carter</p><p className="text-xs opacity-75">Head of Ops · Northline Freight</p></div><span className="rounded-full bg-[#ffd900] px-2.5 py-0.5 text-xs font-semibold">Strong</span></div>
        </div>
        <div className="rounded-2xl bg-white p-3.5 text-sm leading-relaxed">
          <p className="text-xs font-semibold opacity-75">Draft email</p>
          <p className="mt-1">Hi Emily, freight teams the size of Northline often lose hours a day planning dispatch by hand…</p>
        </div>
        <p className="rounded-full bg-[#21200b] py-2.5 text-center text-sm font-semibold text-[#f7f3f0]">Approve and send</p>
      </div>
      <p className="mt-2 text-center text-[11px] text-[#f7f3f0]/70">Sample people and companies</p>
    </div>
  );
}

export default function SparkY() {
  const navigate = useNavigate();
  const mode = EARLY_ACCESS_ONLY ? "notify" : ctaMode(false);
  const [modal, setModal] = useState(null); // where the dialog was opened from, or null
  const [showBar, setShowBar] = useState(false);
  const hero = useRef(null);

  useEffect(() => { captureAttribution(); initMetaPixel(); track("spark_view", { value: PRICE, currency: "USD", content_name: NAME }); }, []);
  useEffect(() => {
    if (!hero.current) return;
    const io = new IntersectionObserver(([e]) => setShowBar(!e.isIntersecting && window.scrollY > 200));
    io.observe(hero.current);
    return () => io.disconnect();
  }, []);

  function go(where) {
    track("spark_cta_click", { location: where, mode, value: PRICE, currency: "USD" });
    if (mode === "checkout") startCheckout({ deviceId: null, commitment: "none", captureId: null, sparkId: "spark-business", sparkUsers: 1 }, navigate);
    else setModal(where);
  }

  // Desktop only: one pop-up per visit, never for someone who already joined or closed it in the last 7 days.
  useEffect(() => {
    if (mode !== "notify" || window.matchMedia("(max-width: 767px)").matches) return;
    let done = false;
    const allowed = () => {
      try {
        if (localStorage.getItem("yati_wl_joined") || sessionStorage.getItem("yati_spark_popup_shown")) return false;
        const d = Number(localStorage.getItem(DISMISS_KEY) || 0);
        return !d || Date.now() - d > 7 * 864e5;
      } catch { return true; }
    };
    const show = (why) => {
      if (done || !allowed()) return;
      done = true;
      try { sessionStorage.setItem("yati_spark_popup_shown", "1"); } catch { /* ignore */ }
      track("spark_popup_view", { trigger: why });
      setModal("popup");
    };
    const t0 = Date.now();
    const onOut = (e) => { if (!e.relatedTarget && e.clientY <= 0 && Date.now() - t0 > 8000) show("exit_intent"); };
    const timer = setTimeout(() => show("timer"), 40000);
    document.addEventListener("mouseout", onOut);
    return () => { clearTimeout(timer); document.removeEventListener("mouseout", onOut); };
  }, [mode]);
  function closeModal() {
    if (modal === "popup") { try { localStorage.setItem(DISMISS_KEY, String(Date.now())); } catch { /* ignore */ } track("spark_popup_dismiss"); }
    setModal(null);
  }
  const label = mode === "checkout" ? `Start ${NAME} · ${usd(PRICE)}/mo` : `Get early access to ${NAME}`;

  return (
    <FlowPage path="/spark-y">
      <section ref={hero} className={`${wrapX} grid items-center gap-10 pt-10 md:grid-cols-2 md:gap-14 md:pt-20`}>
        <R>
          <p className={eyebrow}>{NAME} · Your AI sales teammate</p>
          <h1 className="dsp t-hero mt-5 font-bold">Find customers. Write to them. You say yes.</h1>
          <p className="mt-6 max-w-lg text-lg leading-relaxed opacity-80 md:text-xl">{NAME} finds people who fit your business, writes a first email to each one in your voice and sends it from your own Gmail. Nothing goes out until you approve it.</p>
          <p className="mt-6"><span className="dsp text-4xl font-bold">{usd(PRICE)}</span> <span className="opacity-75">per user per month, before tax</span></p>
          {mode === "notify" ? (
            <div className="mt-6">
              <WaitlistForm where="spark-y-hero" source="spark-y-hero" model="Spark-Y" askLocation={false} cta="Get early access" tone="light" successText="Done. We will email you as soon as you can start." />
              <p className="mt-3 text-sm opacity-75">Free to join. No card needed. <a href="#how" className="font-semibold underline underline-offset-2">See how it works</a></p>
            </div>
          ) : (
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <button type="button" onClick={() => go("hero")} className={btnDark}>{label} <ArrowRight size={16} aria-hidden="true" /></button>
              <a href="#how" className={btnLine}>See how it works</a>
            </div>
          )}
          <ul className="mt-6 space-y-2 text-sm">
            {["You approve every email", "Sends from your own Gmail", "Delete your data any time"].map((t) => <li key={t} className="flex items-center gap-2"><Check size={16} aria-hidden="true" />{t}</li>)}
          </ul>
        </R>
        <R delay={0.1}><Demo /></R>
      </section>

      <section className={`${wrapX} pt-16 md:pt-32`}>
        <R><h2 className="dsp t-1 max-w-[18ch] font-bold">The part of sales you never get to.</h2></R>
        <div className="mt-8 grid gap-3 md:grid-cols-3 md:gap-4">
          {PROBLEM.map(([t, d], i) => (
            <R key={t} delay={i * 0.05} className="rounded-[1.5rem] bg-white p-6 md:rounded-[2rem] md:p-8">
              <h3 className="dsp t-4 font-bold">{t}</h3><p className="mt-3 opacity-80">{d}</p>
            </R>
          ))}
        </div>
      </section>

      <section id="how" className={`${wrapX} scroll-mt-24 pt-16 md:pt-32`}>
        <R><p className={eyebrow}>How it works</p><h2 className="dsp t-1 mt-4 font-bold">Three steps, start to approved.</h2></R>
        <ol className="mt-8 grid gap-3 md:grid-cols-3 md:gap-4">
          {HOW.map(([t, d], i) => (
            <R key={t} delay={i * 0.05} className="rounded-[1.5rem] p-6 md:rounded-[2rem] md:p-8" style={{ background: i === 2 ? C.yellow : "#fff" }}>
              <p className="dsp text-5xl font-bold opacity-25">{i + 1}</p>
              <h3 className="dsp t-4 mt-2 font-bold">{t}</h3><p className="mt-3 opacity-80">{d}</p>
            </R>
          ))}
        </ol>
        <p className="mt-4 text-sm opacity-75">First setup takes about ten minutes.</p>
      </section>

      <section className={`${wrapX} pt-16 md:pt-32`}>
        <R className="grid gap-8 rounded-[2rem] p-6 md:grid-cols-2 md:gap-12 md:rounded-[3rem] md:p-14" style={{ background: C.violet }}>
          <div>
            <h2 className="dsp t-1 font-bold">What you get with {NAME}</h2>
            <p className="mt-5"><span className="dsp text-5xl font-bold">{usd(PRICE)}</span> <span className="opacity-75">/mo per user</span></p>
            <button type="button" onClick={() => go("pricing")} className={`${btnDark} mt-6`}>{label} <ArrowRight size={16} aria-hidden="true" /></button>
          </div>
          <ul className="space-y-3">
            {GET.map((x) => <li key={x} className="flex gap-2.5"><Check size={20} className="mt-0.5 shrink-0" aria-hidden="true" /><span>{x}</span></li>)}
          </ul>
        </R>
      </section>

      <section className={`${wrapX} pt-16 md:pt-32`}>
        <R className="grid gap-8 rounded-[2rem] bg-[#21200b] p-6 text-[#f7f3f0] md:grid-cols-2 md:gap-12 md:rounded-[3rem] md:p-14">
          <div><p className="text-sm font-semibold opacity-80">You stay in control</p><h2 className="dsp t-1 mt-4 font-bold">Nothing happens behind your back.</h2></div>
          <ul className="space-y-3">{CONTROL.map((x) => <li key={x} className="flex gap-2.5"><Check size={20} className="mt-0.5 shrink-0" aria-hidden="true" /><span>{x}</span></li>)}</ul>
        </R>
      </section>

      <section className={`${wrapX} pt-16 md:pt-32`}>
        <R className="rounded-[2rem] bg-white p-6 md:rounded-[3rem] md:p-12">
          <p className="text-sm font-semibold">Pairs with Thread</p>
          <h2 className="dsp t-2 mt-3 font-bold">Record a meeting. {NAME} drafts the follow-up.</h2>
          <p className="mt-3 max-w-2xl opacity-80">Thread records your conversations and sends the notes to your phone. {NAME} can use them to draft the follow-up: what was agreed, who owns what and the date you promised.</p>
          <Link to="/thread-one" onClick={() => track("spark_thread_click")} className={`${btnLine} mt-6`}>See Thread <ArrowRight size={16} aria-hidden="true" /></Link>
        </R>
      </section>

      <section className={`${wrapX} pt-16 md:pt-32`}>
        <R><h2 className="dsp t-1 font-bold">Questions, answered.</h2></R>
        <div className="mt-8 grid gap-3 md:grid-cols-2 md:gap-4">
          {FAQ.map(([q, a]) => (
            <div key={q} className="rounded-[1.5rem] border border-[#21200b]/10 p-6 md:rounded-[2rem] md:p-8"><h3 className="text-xl font-semibold">{q}</h3><p className="mt-2 opacity-80">{a}</p></div>
          ))}
        </div>
      </section>

      <section id="start" className={`${wrapX} scroll-mt-24 pb-24 pt-16 md:pb-8 md:pt-32`}>
        <R className="rounded-[2rem] p-6 md:rounded-[3rem] md:p-14" style={{ background: C.yellow }}>
          <h2 className="dsp t-1 max-w-[20ch] font-bold">Your next customer is one question away.</h2>
          <p className="mt-4 max-w-xl text-lg">{mode === "checkout" ? "Tell Spark-Y who you sell to, ask for ten people and approve your first emails today." : "Leave your email for early access and we will tell you the moment you can start."}</p>
          <div className="mt-6 max-w-lg">
            {mode === "checkout"
              ? <button type="button" onClick={() => go("footer")} className={btnDark}>{label} <ArrowRight size={16} aria-hidden="true" /></button>
              : <WaitlistForm where="spark-y-page" source="spark-y-page" model="Spark-Y" askLocation={false} cta="Get early access" tone="light" successText="Done. We will email you as soon as you can start." />}
          </div>
          <p className="mt-6 text-xs opacity-70">Prices in USD before tax. {NAME} sends email only after you approve it.</p>
        </R>
      </section>

      <EarlyAccessModal open={!!modal} where={modal || "sheet"} name={NAME} onClose={closeModal} onJoined={() => setShowBar(false)} />

      {showBar && (
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-[#21200b]/10 bg-[#f7f3f0]/95 px-4 py-3 backdrop-blur md:hidden" role="region" aria-label="Start">
          <button type="button" onClick={() => go("sticky")} className={`${btnDark} w-full`}>{label}</button>
        </div>
      )}
    </FlowPage>
  );
}
