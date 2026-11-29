import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { FlowPage } from "../components/flow/SiteChrome";
import { C, R, Pill, btnDark, eyebrow, wrapX } from "../components/flow/style";

// The Journey (/journey) in the yAtI Flow look. Steps use today's product names; the Digital C-Suite is "coming next".
const STEPS = [
  { t: "Claim your yAtI", s: "Identity is the foundation.", d: "Before tools and tactics, get clear on who you are and what you're building: your goals, context, brand and vision. Everything else connects to this.", tone: "bg-white", num: "text-[#ffd900] [-webkit-text-stroke:2px_#21200b]" },
  { t: "Capture with yAtI Flow", s: "Never rely on memory.", d: "Thread One or Thread Max records your conversations and turns them into summaries, action items and drafts you approve.", tone: "bg-[#ffd900]", num: "" },
  { t: "Open Founder OS", s: "Turn chaos into one daily rhythm.", d: "One place for priorities, meetings, drafts and progress, instead of switching between a dozen tools.", tone: "bg-[#d2c4ff]", num: "" },
  { t: "Grow into your Digital C-Suite", s: "Build without a full team. Coming next.", d: "AI executives for marketing, revenue, finance and operations draft and recommend while you decide.", tone: "bg-[#21200b] text-[#f7f3f0]", num: "text-[#ffd900]" },
];

const TIMELINE = [
  ["Week 1–2", "Set up", "Define your goals and connect Gmail, Calendar, Slack and HubSpot."],
  ["Week 3–4", "First rhythm", "Daily check-ins live. Conversations captured and followed up."],
  ["Month 2", "Compounding", "Drafts, decisions and deals in one queue. Fewer dropped follow-ups."],
  ["Month 3+", "Add your team", "Digital C-Suite agents as they open to waitlist members."],
];

export default function Journey() {
  return (
    <FlowPage path="/journey">
      <section className={`${wrapX} pt-12 md:pt-24`}>
        <R>
          <p className={eyebrow}>The path</p>
          <h1 className="dsp t-display mt-5 max-w-[13ch] font-bold">From idea to a connected ecosystem.</h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed opacity-75 md:text-xl">Four steps. One connected ecosystem. A rhythm that compounds every week.</p>
        </R>
      </section>

      <section className={`${wrapX} pt-16 md:pt-28`}>
        <ol className="flex flex-col gap-3 md:gap-4">
          {STEPS.map((x, i) => (
            <li key={x.t}>
              <R delay={0.04} className={`grid items-center gap-6 rounded-[2rem] p-6 md:grid-cols-2 md:gap-12 md:rounded-[3rem] md:p-16 ${x.tone}`}>
                <p className={`dsp text-[clamp(4rem,2rem+6vw,7.5rem)] font-bold ${x.num}`}>0{i + 1}</p>
                <div>
                  <h2 className="dsp t-3 font-bold">{x.t.endsWith("C-Suite") ? <>{x.t.slice(0, -7)}<span className="whitespace-nowrap">C-Suite</span></> : x.t}</h2>
                  <p className="mt-2 font-semibold">{x.s}</p>
                  <p className={`mt-3 ${i === 3 ? "opacity-85" : "opacity-80"}`}>{x.d}</p>
                </div>
              </R>
            </li>
          ))}
        </ol>
      </section>

      <section className={`${wrapX} pt-16 md:pt-36`}>
        <R>
          <p className={eyebrow}>What to expect</p>
          <h2 className="dsp t-1 mt-4 font-bold">Your first 90 days.</h2>
          <p className="mt-4 max-w-xl text-lg opacity-75">A sample path. Timing depends on which products you have access to as they roll out.</p>
        </R>
        <div className="mt-8 grid gap-3 sm:grid-cols-2 md:mt-12 md:gap-4 lg:grid-cols-4">
          {TIMELINE.map(([p, t, d], i) => (
            <R key={p} delay={i * 0.04} className={`rounded-[1.5rem] p-6 md:rounded-[2rem] md:p-8 ${i === 3 ? "bg-[#ffd900]" : "bg-white"}`}>
              <Pill className={i === 3 ? "!bg-[#21200b]/10" : ""}>{p}</Pill>
              <h3 className="mt-5 text-lg font-semibold">{t}</h3>
              <p className="mt-1.5 opacity-75">{d}</p>
            </R>
          ))}
        </div>
      </section>

      <section className={`${wrapX} pt-16 md:pt-36`}>
        <R className="grid gap-8 rounded-[2rem] p-6 md:grid-cols-2 md:items-center md:gap-12 md:rounded-[3rem] md:p-16" style={{ background: C.violet }}>
          <h2 className="dsp t-1 font-bold">Ready to start up right?</h2>
          <div>
            <p className="text-lg">Join the waitlist. Be first into the ecosystem.</p>
            <Link to="/waitlist" className={`${btnDark} mt-6`}>Begin your journey <ArrowRight size={16} aria-hidden="true" /></Link>
          </div>
        </R>
      </section>
    </FlowPage>
  );
}
