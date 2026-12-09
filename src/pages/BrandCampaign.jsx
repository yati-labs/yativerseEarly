import { useEffect } from "react";
import { Link } from "react-router-dom";
import { ChevronDown } from "lucide-react";
import SEO from "../components/SEO";
import useFlowTheme from "../components/flow/useFlowTheme";
import WaitlistForm from "../components/WaitlistForm";
import FlowHeroMedia from "../components/FlowHeroMedia";
import { captureAttribution, initMetaPixel, track } from "../lib/tracking";
import { getDevice, usd } from "../lib/catalog";

// Campaign 1: introduce the brand. One goal: join the waitlist (brand + first product, yAtI Flow).
const PROBLEMS = [
  "You are the seller, the marketer, the operator and the finance lead, all before lunch.",
  "The follow-up after a good conversation is the first thing to slip.",
  "Sleep and recovery get managed last, even though everything else depends on them.",
];

const SYSTEM = [
  { t: "yAtI Flow: Thread One and Thread Max", tag: "First in line", d: "Captures your conversations. yAtI turns them into summaries, action items and a follow-up draft." },
  { t: "Signal Ring", tag: "Coming", d: "Tracks steps, sleep and recovery, so your energy is part of how you plan your day." },
  { t: "Spark", tag: "Available", d: "Your AI sales teammate: finds people who fit and drafts outreach you approve." },
];

const FAQ = [
  ["What is yAtIverse?", "An AI ecosystem for founders: Thread recorders and Spark, an AI sales teammate."],
  ["What is early access?", "A free list that gets you the news first. We will email you the moment you can order Thread One or Thread Max."],
  ["How much are Thread One and Thread Max?", `At the holiday price, Thread One is ${usd(getDevice("thread-one").committed)} (list ${usd(getDevice("thread-one").standalone)}) and Thread Max is ${usd(getDevice("thread-max").committed)} (list ${usd(getDevice("thread-max").standalone)}), until Jan 30. Shipping in the US is free, and it ships within 2 to 3 business days. Each comes with the Starter plan: free for six months, then $19 a month.`],
  ["Does it cost anything to join?", "No. Joining is free and carries no obligation."],
  ["Do the AI agents act without me?", "No. Agents draft and suggest. You review and approve before anything is sent."],
  ["Which phones are supported?", "iPhone and Mac first. Tell us your phone when you join and we will let you know about Android."],
];

export default function BrandCampaign() {
  useFlowTheme();
  useEffect(() => {
    captureAttribution();
    initMetaPixel();
    const m = document.createElement("meta");
    m.name = "robots"; m.content = "noindex, follow";
    document.head.appendChild(m);
    track("campaign_view", { campaign: "brand" });
    return () => m.remove();
  }, []);

  function toForm() {
    track("cta_click", { location: "header" });
    document.getElementById("hero-form")?.scrollIntoView({ behavior: "smooth", block: "center" });
    setTimeout(() => document.getElementById("email-hero")?.focus({ preventScroll: true }), 400);
  }

  return (
    <div className="min-h-screen font-body text-[#21200b]">
      <SEO title="Start up right" description="yAtIverse brings AI wearables and agents together for founders. Get early access to Thread One and Thread Max." path="/start" />

      <header className="sticky top-0 z-30 border-b border-[#21200b]/10 bg-[#f7f3f0]/90 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-5">
          <Link to="/" aria-label="yAtIverse home" className="flex items-center gap-2">
            <img src="/logo.jpeg" alt="yAtIverse" width="48" height="48" className="h-12 w-12 object-contain" />
          </Link>
          <button onClick={toForm} className="btn-primary !px-5 !py-2">Get early access</button>
        </div>
      </header>

      <main>
        <section className="mx-auto grid max-w-6xl items-center gap-12 px-5 pb-20 pt-12 md:grid-cols-[1.15fr_0.85fr] md:pt-20">
          <div>
            <h1 className="font-body text-4xl font-semibold leading-[1.1] tracking-tight md:text-6xl">AI that lives in your day, not in another tab.</h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-[#21200b]/70">
              yAtIverse brings wearables and AI agents together for founders. First up is yAtI Flow, which captures your conversations and drafts the follow-up. You stay in charge.
            </p>
            <div id="hero-form" className="mt-8"><WaitlistForm tone="light" where="hero" source="brand-campaign" cta="Get early access" /></div>
            <p className="mt-4 text-sm text-[#21200b]/65">Free to join. We will email you the moment you can order.</p>
          </div>
          <div className="flex justify-center">
            <FlowHeroMedia className="aspect-square w-full max-w-md overflow-hidden rounded-3xl bg-[#ededf1]" />
          </div>
        </section>

        <section className="border-y border-[#21200b]/10 bg-[#ededf1] py-20">
          <div className="mx-auto max-w-3xl px-5">
            <h2 className="font-display text-3xl font-bold md:text-4xl">Founders do everything. Something always slips.</h2>
            <ul className="mt-8 space-y-4 text-lg text-[#21200b]/70">{PROBLEMS.map((p) => <li key={p}>{p}</li>)}</ul>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-5 py-20">
          <h2 className="font-display text-3xl font-bold md:text-4xl">One ecosystem, built around the founder</h2>
          <p className="mt-4 max-w-2xl text-lg text-[#21200b]/65">We are launching in order, starting with yAtI Flow. Early access puts you first in line for all of it.</p>
          <div className="mt-10 grid gap-10 sm:grid-cols-2">
            {SYSTEM.map((s) => (
              <div key={s.t}>
                <div className="flex items-baseline gap-3">
                  <h3 className="font-display text-xl font-bold">{s.t}</h3>
                  <span className="text-sm font-semibold">{s.tag}</span>
                </div>
                <p className="mt-2 leading-relaxed text-[#21200b]/65">{s.d}</p>
              </div>
            ))}
          </div>
          <div className="mt-12 max-w-lg"><WaitlistForm tone="light" where="system" source="brand-campaign" cta="Get early access" /></div>
        </section>

        <section className="border-y border-[#21200b]/10 bg-[#ededf1] py-20">
          <div className="mx-auto max-w-3xl px-5">
            <h2 className="font-display text-3xl font-bold md:text-4xl">AI that drafts. You decide.</h2>
            <p className="mt-5 text-lg leading-relaxed text-[#21200b]/70">
              Every yAtIverse agent works the same way: it prepares the work and waits for your approval. Nothing is sent to a customer without you reading it first.
            </p>
          </div>
        </section>

        <section className="mx-auto max-w-3xl px-5 py-20">
          <h2 className="font-display text-3xl font-bold md:text-4xl">Questions, answered</h2>
          <div className="mt-8 divide-y divide-[#21200b]/10 border-y border-[#21200b]/10">
            {FAQ.map(([q, a]) => (
              <details key={q} className="group py-4" onToggle={(e) => e.currentTarget.open && track("faq_open", { question: q })}>
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-display text-lg font-semibold">
                  {q}<ChevronDown size={18} className="shrink-0 transition-transform group-open:rotate-180" aria-hidden="true" />
                </summary>
                <p className="mt-3 leading-relaxed text-[#21200b]/65">{a}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="border-t border-[#21200b]/10 bg-[#ededf1] py-24 text-center">
          <div className="mx-auto flex max-w-2xl flex-col items-center px-5">
            <h2 className="font-display text-3xl font-bold md:text-5xl">Start up right. Be first in line.</h2>
            <p className="mb-8 mt-4 text-lg text-[#21200b]/65">Get early access and we will email you the moment you can order.</p>
            <WaitlistForm tone="light" where="final" source="brand-campaign" cta="Get early access" />
          </div>
        </section>
      </main>

      <footer className="border-t border-[#21200b]/10 py-8">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 text-sm text-[#21200b]/65">
          <span>© {new Date().getFullYear()} yAtIverse</span>
          <nav aria-label="Legal" className="flex gap-5">
            <Link to="/privacy-policy" className="hover:text-[#21200b]">Privacy Policy</Link>
            <Link to="/cookie-policy" className="hover:text-[#21200b]">Cookie Policy</Link>
            <a href="mailto:support@yativerse.ai" className="hover:text-[#21200b]">support@yativerse.ai</a>
          </nav>
        </div>
      </footer>
    </div>
  );
}
