import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { FlowPage } from "../components/flow/SiteChrome";
import { C, R, Pill, btnDark, btnLine, eyebrow, wrapX } from "../components/flow/style";

// Founder OS (/founder-os) in the yAtI Flow look. Founder OS is in early access; the Digital C-Suite is "coming next".
const DAY = [
  ["07:30", "Morning check-in", "Yesterday's conversations, summarized. Founder OS surfaces your top priority for the day.", "bg-white"],
  ["3 ready", "Decision queue", "Three items ready for review. Market note flagged. Draft approved. Each takes under a minute.", "bg-[#ffd900]"],
  ["Day closed", "You live your life", "Your Digital C-Suite, coming next, will draft content and score leads for your review.", "bg-[#21200b] text-[#f7f3f0]"],
];

const PARTS = [
  ["Goals", "One place for what you're trying to do this week, this month, this quarter. Not scattered across docs and apps."],
  ["Priorities", "What matters today, pulled from your captured conversations and your agents' overnight work."],
  ["Decisions", "A clear queue of what needs your call. Not a flood of notifications, just the things only you can decide."],
  ["Rhythm", "A weekly operating cadence that compounds, instead of starting from zero every Monday."],
];

export default function OSPage() {
  return (
    <FlowPage path="/founder-os">
      <section className={`${wrapX} grid items-center gap-10 pt-12 md:grid-cols-2 md:gap-14 md:pt-24`}>
        <R>
          <p className={eyebrow}>Founder OS · Your command center · Early access</p>
          <h1 className="dsp t-hero mt-5 font-bold">Your day, without the chaos.</h1>
          <p className="mt-6 max-w-lg text-lg leading-relaxed opacity-75 md:text-xl">Founder OS connects what you capture and what your agents produce into a single daily view. One operating rhythm for goals, priorities and decisions.</p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link to="/waitlist" className={btnDark}>Join the waitlist <ArrowRight size={16} aria-hidden="true" /></Link>
            <Link to="/" className={btnLine}>How it fits together</Link>
          </div>
        </R>
        <R delay={0.1} className="flex flex-col gap-3 rounded-[2rem] p-5 md:rounded-[3rem] md:p-8" style={{ background: C.violet }}>
          <p className="text-xs font-semibold">Illustration · not a product screenshot</p>
          <div className="rounded-[1.5rem] bg-[#f7f3f0] p-5">
            <p className="text-sm font-semibold opacity-75">Today's priority</p>
            <p className="dsp mt-2 text-3xl font-bold">Send the pilot proposal</p>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-[1.5rem] bg-white p-5"><p className="dsp text-4xl font-bold">3</p><p className="mt-1.5 text-sm">Decisions waiting</p></div>
            <div className="rounded-[1.5rem] bg-[#21200b] p-5 text-[#f7f3f0]"><p className="dsp text-4xl font-bold text-[#ffd900]">2</p><p className="mt-1.5 text-sm">Drafts to approve</p></div>
          </div>
          <div className="rounded-[1.5rem] bg-white p-5">
            <p className="text-sm font-semibold">Yesterday, summarized</p>
            <p className="mt-1.5 text-sm opacity-75">Pilot review: ten seats, review in March. Proposal due Friday.</p>
          </div>
        </R>
      </section>

      <section className={`${wrapX} pt-16 md:pt-36`}>
        <R><p className={eyebrow}>A day with Founder OS</p><h2 className="dsp t-1 mt-4 max-w-[15ch] font-bold">Know what matters before you open ten tabs.</h2></R>
        <div className="mt-8 grid gap-3 md:mt-12 md:grid-cols-3 md:gap-4">
          {DAY.map(([big, t, d, tone], i) => (
            <R key={t} delay={i * 0.05} className={`rounded-[1.5rem] p-6 md:rounded-[2rem] md:p-8 ${tone}`}>
              <p className={`dsp text-4xl font-bold md:text-5xl ${i === 2 ? "text-[#ffd900]" : ""}`}>{big}</p>
              <h3 className="mt-5 text-lg font-semibold">{t}</h3>
              <p className="mt-1.5 opacity-80">{d}</p>
            </R>
          ))}
        </div>
      </section>

      <section className={`${wrapX} pt-16 md:pt-36`}>
        <R className="flex flex-wrap items-end justify-between gap-6">
          <div><p className={eyebrow}>What it organizes</p><h2 className="dsp t-1 mt-4 font-bold">Four moving parts.</h2></div>
          <Pill className="!bg-[#d2c4ff]">Founder OS is in early access</Pill>
        </R>
        <div className="mt-8 grid gap-3 sm:grid-cols-2 md:mt-12 md:gap-4 lg:grid-cols-4">
          {PARTS.map(([t, d], i) => (
            <R key={t} delay={i * 0.04} className="rounded-[1.5rem] bg-white p-6 md:rounded-[2rem] md:p-8">
              <p className="text-sm opacity-75">0{i + 1}</p>
              <h3 className="dsp t-4 mt-2 font-bold">{t}</h3>
              <p className="mt-3 opacity-75">{d}</p>
            </R>
          ))}
        </div>
      </section>

      <section className={`${wrapX} pt-16 md:pt-36`}>
        <R className="grid gap-8 rounded-[2rem] p-6 md:grid-cols-2 md:items-center md:gap-12 md:rounded-[3rem] md:p-16" style={{ background: C.yellow }}>
          <h2 className="dsp t-1 font-bold">Get early access to Founder OS.</h2>
          <div>
            <p className="text-lg">Join the waitlist and we'll email you when your spot opens. It connects to Gmail, Google Calendar, Slack and HubSpot.</p>
            <Link to="/waitlist" className={`${btnDark} mt-6`}>Join the waitlist <ArrowRight size={16} aria-hidden="true" /></Link>
          </div>
        </R>
      </section>
    </FlowPage>
  );
}
