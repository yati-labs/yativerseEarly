import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import SEO from "../components/SEO";
import WaitlistForm from "../components/WaitlistForm";
import { C, FLOW_CSS, R, Pill, btnDark, btnLine, eyebrow, wrapX, useFlowFonts } from "../components/flow/style";
import { SiteHeader, SiteFooter } from "../components/flow/SiteChrome";

// Homepage in the yAtI Flow look (same palette and type as /yati-flow). Two products: yAtI Flow (Thread
// recorders, early access) and Spark, the AI sales teammate (/spark).
const PILLARS = [
  { n: "yAtI Flow", tag: "Early access", tone: C.yellow, d: "Thread One and Thread Max capture what was said and what comes next.", h: "/yati-flow" },
  { n: "Spark", tag: "Available now", tone: C.violet, d: "Your AI sales teammate: finds people who fit, drafts outreach, and sends only what you approve.", h: "/spark" },
];

const SPARK_STEPS = [
  ["1", "Tell it who you sell to", "Industries, company sizes, regions and the problems you solve."],
  ["2", "Ask in plain words", "\u201cFind 10 heads of operations at logistics companies in India.\u201d"],
  ["3", "Approve and send", "Spark drafts each email. Nothing goes out from your Gmail until you say yes."],
];

const BEFORE_AFTER = [
  ["Hours lost finding the right people and writing to them one by one.", "Spark finds who fits and drafts each email. You approve what gets sent."],
  ["Follow-ups slip because the details lived in your head.", "Thread captures what was said. You decide from the record, not from memory."],
  ["Meeting notes sit in a notebook and the follow-up never goes out.", "Spark drafts the follow-up from your Thread recording: what was agreed and who owns what."],
];

const PATH = [
  ["Wear it", "Start with yAtI Flow. Thread One or Thread Max goes where you go."],
  ["Capture", "Conversations, ideas and voice notes recorded and turned into summaries and next steps."],
  ["Reach out", "Add Spark. It finds people who fit your business and drafts the first email to each."],
  ["Grow", "Replies come back to your inbox. Spark preps you for each call and drafts the follow-up."],
];

const AUDIENCE = [
  ["First-time founders", "Stop guessing what to do next. A repeatable launch rhythm from day one."],
  ["Operators and builders", "Connect strategy, execution, content and follow-up without adding another tool to your stack."],
  ["Vision-led creators", "Keep identity, audience, product and momentum aligned as your personal brand becomes a business."],
];

export default function Homepage() {
  useFlowFonts();

  return (
    <div className="yf min-h-screen antialiased">
      <style>{FLOW_CSS}</style>
      <SEO
        path="/"
        title="yAtIverse — AI Lifestyle for Founders. yAtI Flow & Spark."
        description="yAtIverse is an AI lifestyle for founders, built on yAtI Flow (Thread One and Thread Max, with the Signal Ring to follow) and Spark, an AI sales teammate that finds customers and drafts outreach you approve."
        canonical="https://yativerse.ai/"
        ogImage="https://yativerse.ai/og-image.png"
      />
      <SiteHeader />

      <main>
        {/* Hero */}
        <section className={`${wrapX} pt-14 text-center md:pt-24`}>
          <R>
            <Link to="/yati-flow" className="inline-flex items-center gap-1.5 rounded-full bg-[#ffd900] px-4 py-2 text-sm font-semibold">
              New: yAtI Flow · Thread One &amp; Thread Max <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </R>
          <R delay={0.05}><h1 className="dsp t-display mx-auto mt-7 max-w-[12ch] font-bold">Build what matters.</h1></R>
          <R delay={0.1}>
            <p className="mx-auto mt-7 max-w-2xl text-lg leading-relaxed opacity-75 md:text-xl">yAtI Flow captures your conversations. Spark, your AI sales teammate, finds customers and drafts the emails you approve.</p>
          </R>
          <R delay={0.15}>
            <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
              <Link to="/yati-flow" className={btnDark}>Get early access to yAtI Flow <ArrowRight size={16} aria-hidden="true" /></Link>
              <Link to="/waitlist" className={btnLine}>Join the general waitlist</Link>
            </div>
            <p className="mt-4 text-xs opacity-75">Free to join · No credit card · Orders for Thread One and Thread Max are not open yet</p>
          </R>
        </section>

        {/* yAtI Flow */}
        <section className={`${wrapX} pt-12 md:pt-20`}>
          <R className="grid items-center gap-8 overflow-hidden rounded-[2rem] p-6 md:grid-cols-[1.05fr_1fr] md:gap-12 md:rounded-[3rem] md:p-16" style={{ background: C.yellow }}>
            <div>
              <p className="text-sm font-semibold">Pillar 01 · Wearables · Early access</p>
              <h2 className="dsp t-1 mt-4 font-bold">It's just the beginning.</h2>
              <p className="mt-5 max-w-lg text-lg leading-relaxed opacity-80">Thread One and Thread Max record your conversations, turn them into summaries and action items, and draft the follow-up for you to review and send. The Signal Ring follows later.</p>
              <Link to="/yati-flow" className={`${btnDark} mt-8`}>Explore Thread One &amp; Thread Max <ArrowRight size={16} aria-hidden="true" /></Link>
            </div>
            <img src="/flow/flow-devices.jpg" width="580" height="578" alt="yAtI Flow Thread Max capsule and Thread One card side by side" className="aspect-square w-full rounded-[1.5rem] object-cover md:rounded-[2rem]" />
          </R>
        </section>

        {/* Ecosystem */}
        <section className={`${wrapX} pt-16 md:pt-36`}>
          <R>
            <p className={eyebrow}>The ecosystem</p>
            <div className="mt-4 flex flex-wrap items-end justify-between gap-6">
              <h2 className="dsp t-1 font-bold">One lifestyle.</h2>
              <p className="max-w-sm text-lg opacity-75">Each one stands on its own. Together, they compound.</p>
            </div>
          </R>
          <div className="mt-8 grid gap-3 md:mt-12 md:grid-cols-2 md:gap-4">
            {PILLARS.map((p, i) => (
              <R key={p.n} delay={i * 0.05}>
                <Link to={p.h} className="flex h-full flex-col gap-4 rounded-[1.5rem] bg-white p-6 transition hover:-translate-y-0.5 md:rounded-[2rem] md:p-8">
                  <Pill className="self-start" >{p.tag}</Pill>
                  <h3 className="dsp t-3 font-bold">{p.n}</h3>
                  <p className="opacity-75">{p.d}</p>
                  <span className="mt-auto inline-flex items-center gap-1.5 pt-2 text-sm font-semibold">Learn more <ArrowRight size={15} aria-hidden="true" /></span>
                </Link>
              </R>
            ))}
          </div>
        </section>

        {/* Spark */}
        <section className={`${wrapX} pt-16 md:pt-36`}>
          <R className="rounded-[2rem] p-6 md:rounded-[3rem] md:p-16" style={{ background: C.violet }}>
            <p className="text-sm font-semibold">Pillar 02 · Your AI sales teammate · Available now</p>
            <h2 className="dsp t-1 mt-4 max-w-[14ch] font-bold">Find customers. Write to them. You say yes.</h2>
            <p className="mt-5 max-w-2xl text-lg leading-relaxed opacity-80">Spark finds people who fit your business, writes a first email to each one in your voice, and sends it from your own Gmail. Nothing goes out until you approve it.</p>
            <div className="mt-8 grid gap-3 md:mt-12 md:grid-cols-3 md:gap-4">
              {SPARK_STEPS.map(([big, t, d], i) => (
                <div key={t} className={`rounded-[1.5rem] p-6 md:rounded-[1.75rem] ${i === 2 ? "bg-[#21200b] text-[#f7f3f0]" : "bg-[#f7f3f0]"}`}>
                  <p className={`dsp text-4xl font-bold md:text-5xl ${i === 2 ? "text-[#ffd900]" : ""}`}>{big}</p>
                  <h3 className="mt-5 text-lg font-semibold">{t}</h3>
                  <p className="mt-1.5 opacity-80">{d}</p>
                </div>
              ))}
            </div>
            <Link to="/spark" className={`${btnDark} mt-8`}>See how Spark works <ArrowRight size={16} aria-hidden="true" /></Link>
          </R>
        </section>

        {/* Before / after */}
        <section className={`${wrapX} pt-16 md:pt-36`}>
          <R><p className={eyebrow}>The difference</p><h2 className="dsp t-1 mt-4 font-bold">After yAtIverse.</h2></R>
          <div className="mt-8 space-y-3 md:mt-12">
            {BEFORE_AFTER.map(([b, a], i) => (
              <R key={b} delay={i * 0.04} className="grid gap-3 md:grid-cols-2 md:gap-4">
                <div className="rounded-[1.5rem] bg-[#ededf1] p-6 md:rounded-[1.75rem]"><p className="text-xs font-semibold opacity-75">Before</p><p className="mt-2 text-lg">{b}</p></div>
                <div className="rounded-[1.5rem] bg-white p-6 md:rounded-[1.75rem]"><p className="text-xs font-semibold opacity-75">After</p><p className="mt-2 text-lg font-semibold">{a}</p></div>
              </R>
            ))}
          </div>
        </section>

        {/* The path */}
        <section className={`${wrapX} pt-16 md:pt-36`}>
          <R>
            <p className={eyebrow}>The path</p>
            <h2 className="dsp t-1 mt-4 max-w-[16ch] font-bold">Start with a conversation. End up running a company.</h2>
            <p className="mt-4 max-w-xl text-lg opacity-75">Every product you add compounds the one before it.</p>
          </R>
          <ol className="mt-8 grid gap-3 sm:grid-cols-2 md:mt-12 md:gap-4 lg:grid-cols-4">
            {PATH.map(([t, d], i) => (
              <li key={t} className={`rounded-[1.5rem] p-6 md:rounded-[2rem] md:p-8 ${i === 3 ? "bg-[#ffd900]" : "bg-white"}`}>
                <p className="text-sm opacity-75">Step {i + 1}</p>
                <h3 className="dsp t-3 mt-2 font-bold">{t}</h3>
                <p className="mt-3 opacity-80">{d}</p>
              </li>
            ))}
          </ol>
          <Link to="/yAtI" className="mt-8 inline-flex items-center gap-1.5 font-semibold underline-offset-4 hover:underline">Read yAtI — Your Story <ArrowRight size={16} aria-hidden="true" /></Link>
        </section>

        {/* Audience */}
        <section className={`${wrapX} pt-16 md:pt-36`}>
          <R>
            <p className={eyebrow}>Who it's for</p>
            <h2 className="dsp t-1 mt-4 font-bold">Not just tech tourists.</h2>
            <p className="mt-4 max-w-2xl text-lg opacity-75">Whether you're validating your first idea or running a lean operation solo, yAtIverse gives you the infrastructure that used to take a full-time staff.</p>
          </R>
          <div className="mt-8 grid gap-3 md:mt-12 md:grid-cols-3 md:gap-4">
            {AUDIENCE.map(([t, d], i) => (
              <R key={t} delay={i * 0.04} className="rounded-[1.5rem] border border-[#21200b]/10 p-6 md:rounded-[2rem] md:p-8">
                <h3 className="text-xl font-semibold">{t}</h3>
                <p className="mt-2 opacity-75">{d}</p>
              </R>
            ))}
          </div>
        </section>

        {/* Join */}
        <section id="join" className={`${wrapX} pt-16 md:pt-36`}>
          <div className="grid gap-8 rounded-[2rem] p-5 pt-8 md:grid-cols-2 md:items-center md:gap-10 md:rounded-[3rem] md:p-16" style={{ background: C.violet }}>
            <div>
              <h2 className="dsp t-1 font-bold">Your AI lifestyle starts here.</h2>
              <p className="mt-6 text-lg opacity-80">The founders building with AI today will be the ones everyone else studies tomorrow. yAtI Flow is in early access and Spark is available now.</p>
            </div>
            <div className="rounded-[1.5rem] bg-[#f7f3f0] p-5 md:rounded-[1.75rem] md:p-7">
              <WaitlistForm tone="light" where="home_final" source="homepage" stacked askConsent cta="Get in early" />
              <p className="mt-3 text-xs opacity-75">Free to join · No credit card · Limited spots</p>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
