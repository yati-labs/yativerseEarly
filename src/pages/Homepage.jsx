import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Menu, X } from "lucide-react";
import SEO from "../components/SEO";
import WaitlistForm from "../components/WaitlistForm";
import { C, FLOW_CSS, R, Pill, btnDark, btnLine, eyebrow, wrapX, useFlowFonts } from "../components/flow/style";

// Homepage in the yAtI Flow look (same palette and type as /yati-flow). Claims match the previous homepage:
// yAtI Flow and Founder OS are in early access, the Digital C-Suite is "coming next".
const NAV = [
  { l: "yAtI Flow", h: "/yati-flow" },
  { l: "Founder OS", h: "/founder-os" },
  { l: "Digital C-Suite", h: "/agents" },
  { l: "Our story", h: "/yAtI" },
];

const PILLARS = [
  { n: "yAtI Flow", tag: "Early access", tone: C.yellow, d: "Thread One and Thread Max capture what was said and what comes next.", h: "/yati-flow" },
  { n: "Founder OS", tag: "Early access", tone: C.violet, d: "Your command center: Gmail, Calendar, Slack and HubSpot in one place to decide.", h: "/founder-os" },
  { n: "Digital C-Suite", tag: "Coming next", tone: null, d: "AI executives for marketing, revenue, finance and operations. All of them report to you.", h: "/agents" },
];

const DAY = [
  ["07:30", "Morning check-in", "Founder OS surfaces your top priority for the day."],
  ["3 ready", "Decision queue", "Drafts and flags ready for review. Each takes under a minute."],
  ["Day closed", "Agents keep working", "Content drafted. Leads scored. Numbers updated. You live your life."],
];

const AGENTS = [
  ["CMO", "Positioning, content strategy, campaigns, product messaging and audience insights."],
  ["CRO", "Scores leads, drafts outreach, supports deal coaching and recommends next best actions."],
  ["CFO", "Tracks budgets, runway, unit economics, investor updates and financial scenarios."],
  ["COO", "Turns goals into workflows, routines, delivery systems and operating dashboards."],
];

const BEFORE_AFTER = [
  ["10 tools open. None of them talking to each other.", "One OS. Gmail, Calendar, Slack and HubSpot connected. One place to decide."],
  ["Follow-ups slip because the details lived in your head.", "Thread captures what was said. You decide from the record, not from memory."],
  ["Hiring a CMO, CFO and COO costs $600K+ a year.", "Your Digital C-Suite, coming next, is built to take on that work."],
];

const PATH = [
  ["Wear it", "Start with yAtI Flow. Thread One or Thread Max goes where you go."],
  ["Capture", "Conversations, ideas and voice notes recorded and turned into summaries and next steps."],
  ["Build", "Activate Founder OS. Scattered thoughts become structured priorities and plans."],
  ["Scale", "Join the waitlist for your Digital C-Suite. AI executives draft and recommend while you decide."],
];

const AUDIENCE = [
  ["First-time founders", "Stop guessing what to do next. A repeatable launch rhythm from day one."],
  ["Operators and builders", "Connect strategy, execution, content and follow-up without adding another tool to your stack."],
  ["Vision-led creators", "Keep identity, audience, product and momentum aligned as your personal brand becomes a business."],
];

const FOOTER = [
  ["Products", [["yAtI Flow", "/yati-flow"], ["Founder OS", "/founder-os"], ["Digital C-Suite", "/agents"]]],
  ["Company", [["yAtI — Your Story", "/yAtI"], ["Journey", "/journey"], ["Community", "/community"], ["Waitlist", "/waitlist"]]],
  ["Legal", [["Privacy Policy", "/privacy-policy"], ["Cookie Policy", "/cookie-policy"], ["Terms", "/terms"]]],
];

function Header() {
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-30 px-3 pt-3">
      <div className="mx-auto max-w-[1320px] rounded-[28px] border border-[#21200b]/[0.06] bg-[#f7f3f0]/85 backdrop-blur-md">
        <div className="flex h-14 items-center justify-between pl-3 pr-2 md:h-16">
          <Link to="/" aria-label="yAtIverse home" className="flex items-center gap-2.5">
            <img src="/logo.jpeg" alt="" width="44" height="44" className="h-10 w-10 rounded-full object-contain md:h-11 md:w-11" />
            <span className="hidden font-bold sm:inline"><span>yAtI</span>verse</span>
          </Link>
          <nav aria-label="Main" className="hidden items-center gap-7 text-sm font-medium md:flex">
            {NAV.map((n) => <Link key={n.h} to={n.h} className="opacity-75 hover:opacity-100">{n.l}</Link>)}
          </nav>
          <div className="flex items-center gap-1">
            <Link to="/yati-flow" className={`${btnDark} !px-5 !py-2.5 text-sm`}>Get early access</Link>
            <button onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-controls="home-menu" aria-label={open ? "Close menu" : "Open menu"}
              className="flex h-11 w-11 items-center justify-center rounded-full md:hidden">
              {open ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
            </button>
          </div>
        </div>
        {open && (
          <nav id="home-menu" aria-label="Main" className="flex flex-col border-t border-[#21200b]/10 px-3 py-2 md:hidden">
            {NAV.map((n) => <Link key={n.h} to={n.h} onClick={() => setOpen(false)} className="rounded-2xl px-3 py-3 font-medium hover:bg-[#21200b]/[0.05]">{n.l}</Link>)}
          </nav>
        )}
      </div>
    </header>
  );
}

export default function Homepage() {
  useFlowFonts();

  return (
    <div className="yf min-h-screen antialiased">
      <style>{FLOW_CSS}</style>
      <SEO
        path="/"
        title="yAtIverse — AI Lifestyle for Founders. yAtI Flow, Digital C-Suite & OS."
        description="yAtIverse is an AI lifestyle for founders, built on three pillars: yAtI Flow (Thread One and Thread Max, with the Signal Ring to follow), a Digital C-Suite of AI executives, and a Founder OS connecting it all into one daily rhythm."
        canonical="https://yativerse.ai/"
        ogImage="https://yativerse.ai/og-image.png"
      />
      <Header />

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
            <p className="mx-auto mt-7 max-w-2xl text-lg leading-relaxed opacity-75 md:text-xl">yAtI Flow captures your conversations. Founder OS organizes your priorities in early access. Your Digital C-Suite, coming next, will support marketing, revenue, finance and operations.</p>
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
          <div className="mt-8 grid gap-3 md:mt-12 md:grid-cols-3 md:gap-4">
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

        {/* Founder OS */}
        <section className={`${wrapX} pt-16 md:pt-36`}>
          <R className="rounded-[2rem] p-6 md:rounded-[3rem] md:p-16" style={{ background: C.violet }}>
            <p className="text-sm font-semibold">Pillar 03 · Your command center · Early access</p>
            <h2 className="dsp t-1 mt-4 max-w-[13ch] font-bold">Your day, without the chaos.</h2>
            <p className="mt-5 max-w-2xl text-lg leading-relaxed opacity-80">Founder OS replaces scattered tabs, morning confusion and end-of-day guilt with one clear operating rhythm. Know what matters. Let agents handle the rest.</p>
            <div className="mt-8 grid gap-3 md:mt-12 md:grid-cols-3 md:gap-4">
              {DAY.map(([big, t, d], i) => (
                <div key={t} className={`rounded-[1.5rem] p-6 md:rounded-[1.75rem] ${i === 2 ? "bg-[#21200b] text-[#f7f3f0]" : "bg-[#f7f3f0]"}`}>
                  <p className={`dsp text-4xl font-bold md:text-5xl ${i === 2 ? "text-[#ffd900]" : ""}`}>{big}</p>
                  <h3 className="mt-5 text-lg font-semibold">{t}</h3>
                  <p className="mt-1.5 opacity-80">{d}</p>
                </div>
              ))}
            </div>
            <Link to="/founder-os" className={`${btnDark} mt-8`}>See Founder OS <ArrowRight size={16} aria-hidden="true" /></Link>
          </R>
        </section>

        {/* Digital C-Suite */}
        <section className={`${wrapX} pt-16 md:pt-36`}>
          <R className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className={eyebrow}>Pillar 02 · Your AI team · Coming next</p>
              <h2 className="dsp t-1 mt-4 font-bold">You stay in charge.</h2>
              <p className="mt-4 max-w-xl text-lg opacity-75">Role-based AI executives, each owning a function. All of them report to you.</p>
            </div>
            <Link to="/waitlist" className={btnLine}>Join the waitlist <ArrowRight size={16} aria-hidden="true" /></Link>
          </R>
          <div className="mt-8 grid gap-3 sm:grid-cols-2 md:mt-12 md:gap-4 lg:grid-cols-4">
            {AGENTS.map(([r, d], i) => (
              <R key={r} delay={i * 0.04} className="rounded-[1.5rem] bg-white p-6 md:rounded-[2rem] md:p-8">
                <p className="dsp text-4xl font-bold md:text-5xl">{r}</p>
                <p className="mt-4 opacity-75">{d}</p>
              </R>
            ))}
          </div>
        </section>

        {/* Cost */}
        <section className={`${wrapX} pt-16 md:pt-36`}>
          <R className="grid gap-8 rounded-[2rem] bg-[#21200b] p-6 text-[#f7f3f0] md:grid-cols-2 md:items-end md:gap-12 md:rounded-[3rem] md:p-16">
            <div>
              <p className="text-sm font-semibold opacity-80">What you save</p>
              <h2 className="dsp t-1 mt-4 font-bold">A real <span className="whitespace-nowrap">C-Suite</span> costs <span className="text-[#ffd900]">$750K+</span> a year.</h2>
            </div>
            <div>
              <p className="text-lg leading-relaxed">Base salaries only for a CMO, CRO, CFO and COO; benefits, bonuses and equity extra. Your Digital C-Suite, coming next: no hiring process, every draft reviewed by you.</p>
              <p className="mt-4 text-sm opacity-75">Salary data from Built In, ZipRecruiter and Salary.com, 2025–2026.</p>
            </div>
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
              <p className="mt-6 text-lg opacity-80">The founders building with AI today will be the ones everyone else studies tomorrow. yAtI Flow ships first; Founder OS is in early access and your Digital C-Suite is coming next.</p>
            </div>
            <div className="rounded-[1.5rem] bg-[#f7f3f0] p-5 md:rounded-[1.75rem] md:p-7">
              <WaitlistForm tone="light" where="home_final" source="homepage" stacked askConsent cta="Get in early" />
              <p className="mt-3 text-xs opacity-75">Free to join · No credit card · Limited spots</p>
            </div>
          </div>
        </section>
      </main>

      <footer className={`${wrapX} pt-16 md:pt-28`}>
        <div className="grid gap-8 sm:grid-cols-3">
          {FOOTER.map(([h, links]) => (
            <nav key={h} aria-label={h}>
              <p className="text-sm font-semibold">{h}</p>
              <ul className="mt-3 space-y-2">{links.map(([l, to]) => <li key={to}><Link to={to} className="opacity-75 hover:opacity-100">{l}</Link></li>)}</ul>
            </nav>
          ))}
        </div>
        <p className="dsp mt-12 select-none text-[clamp(4rem,17vw,15rem)] font-bold leading-none opacity-[0.07]" aria-hidden="true">yAtIverse</p>
        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#21200b]/10 py-8 text-sm opacity-75">
          <span>© {new Date().getFullYear()} yAtIverse · Start Up Right!</span>
          <a href="mailto:support@yativerse.ai" className="hover:opacity-100">support@yativerse.ai</a>
        </div>
      </footer>
    </div>
  );
}
