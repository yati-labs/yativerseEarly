import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { FlowPage } from "../components/flow/SiteChrome";
import { C, R, Pill, btnDark, eyebrow, wrapX } from "../components/flow/style";

// Digital C-Suite (/agents) in the yAtI Flow look. The C-Suite is "coming next": nothing here claims it runs today.
const ROLES = [
  { r: "CMO", n: "Chief Marketing Officer · Brand & demand", d: "Creates positioning, content strategy, campaigns, product messaging and audience insights.", tasks: ["Brand positioning", "Content strategy", "Campaign ideas"], tone: "bg-[#ffd900]" },
  { r: "CRO", n: "Chief Revenue Officer · Revenue growth", d: "Scores leads, drafts outreach, supports deal coaching and recommends next best actions.", tasks: ["Lead scoring", "Warm outreach", "Deal coaching"], tone: "bg-[#d2c4ff]" },
  { r: "CFO", n: "Chief Financial Officer · Financial discipline", d: "Tracks budgets, runway, unit economics, investor updates and financial scenarios.", tasks: ["Runway tracking", "Unit economics", "Investor updates"], tone: "bg-white" },
  { r: "COO", n: "Chief Operating Officer · Execution engine", d: "Turns goals into workflows, routines, delivery systems and operating dashboards.", tasks: ["Goal-to-workflow", "Daily routines", "Operating dashboards"], tone: "bg-[#21200b] text-[#f7f3f0]" },
];

const HOW = [
  ["Each agent owns a function", "Strategy, marketing, sales, finance and operations, each run inside its own domain, with you approving the output."],
  ["They report to you", "No agent acts unsupervised on anything that matters. Recommendations and drafts come to you for review."],
  ["They connect through Founder OS", "The same daily rhythm as everything else in yAtIverse. One system, not four separate tools."],
];

export default function AgentsPage() {
  return (
    <FlowPage path="/agents">
      <section className={`${wrapX} pt-12 text-center md:pt-24`}>
        <R><Pill>Digital C-Suite · Your AI team · Coming next</Pill></R>
        <R delay={0.05}><h1 className="dsp t-display mx-auto mt-6 max-w-[12ch] font-bold">Your executive team, without the overhead.</h1></R>
        <R delay={0.1}>
          <p className="mx-auto mt-7 max-w-2xl text-lg leading-relaxed opacity-75 md:text-xl">Role-based AI agents (CMO, CRO, CFO, COO) built to run workflows in your business, with you reviewing every draft and decision.</p>
          <Link to="/waitlist" className={`${btnDark} mt-8`}>Join the waitlist <ArrowRight size={16} aria-hidden="true" /></Link>
        </R>
      </section>

      <section className={`${wrapX} pt-16 md:pt-36`}>
        <R><p className={eyebrow}>Meet the team</p><h2 className="dsp t-1 mt-4 font-bold">One invisible team.</h2></R>
        <div className="mt-8 grid gap-3 sm:grid-cols-2 md:mt-12 md:gap-4 lg:grid-cols-4">
          {ROLES.map((x, i) => {
            const dark = i === 3;
            return (
              <R key={x.r} delay={i * 0.04} className={`flex flex-col rounded-[2rem] p-6 md:rounded-[2.5rem] md:p-8 ${x.tone}`}>
                <p className={`text-sm font-semibold ${dark ? "opacity-80" : ""}`}>{x.n}</p>
                <p className={`dsp mt-4 text-6xl font-bold md:text-7xl ${dark ? "text-[#ffd900]" : ""}`}>{x.r}</p>
                <p className={`mt-5 ${dark ? "opacity-85" : "opacity-80"}`}>{x.d}</p>
                <ul className="mt-5 flex flex-wrap gap-1.5">
                  {x.tasks.map((t) => <li key={t} className={`rounded-full px-3 py-1 text-xs font-semibold ${dark ? "bg-[#f7f3f0]/15" : "bg-[#21200b]/[0.08]"}`}>{t}</li>)}
                </ul>
              </R>
            );
          })}
        </div>
      </section>

      <section className={`${wrapX} pt-16 md:pt-36`}>
        <R><p className={eyebrow}>How it works</p><h2 className="dsp t-1 mt-4 font-bold">Leverage, without the org chart.</h2></R>
        <ol className="mt-8 grid gap-3 md:mt-12 md:grid-cols-3 md:gap-4">
          {HOW.map(([t, d], i) => (
            <li key={t} className="rounded-[1.5rem] bg-white p-6 md:rounded-[2rem] md:p-8">
              <p className="dsp text-4xl font-bold">0{i + 1}</p>
              <h3 className="mt-5 text-lg font-semibold">{t}</h3>
              <p className="mt-1.5 opacity-75">{d}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className={`${wrapX} pt-16 md:pt-36`}>
        <R className="rounded-[2rem] bg-[#21200b] p-6 text-[#f7f3f0] md:rounded-[3rem] md:p-16">
          <p className="text-sm font-semibold opacity-80">What you save</p>
          <h2 className="dsp t-1 mt-4 font-bold">A real <span className="whitespace-nowrap">C-Suite</span> costs <span className="text-[#ffd900]">$750K+</span> a year.</h2>
          <div className="mt-8 grid gap-3 md:mt-12 md:grid-cols-2 md:gap-4">
            <div className="rounded-[1.5rem] border border-[#f7f3f0]/20 p-6 md:rounded-[1.75rem]">
              <p className="text-sm opacity-80">Full C-Suite hire</p>
              <p className="dsp mt-3 text-4xl font-bold md:text-5xl">$750,000+ / year</p>
              <p className="mt-3 text-sm opacity-80">Base salaries only for a CMO, CRO, CFO and COO. Benefits, bonuses and equity extra.</p>
            </div>
            <div className="rounded-[1.5rem] p-6 text-[#21200b] md:rounded-[1.75rem]" style={{ background: C.yellow }}>
              <p className="text-sm">Your Digital C-Suite</p>
              <p className="dsp mt-3 text-4xl font-bold md:text-5xl">A fraction of that</p>
              <p className="mt-3 text-sm">Coming next · no hiring process · every draft reviewed by you.</p>
            </div>
          </div>
          <p className="mt-6 text-sm opacity-75">Salary data from Built In, ZipRecruiter and Salary.com, 2025–2026.</p>
        </R>
      </section>

      <section className={`${wrapX} pt-16 md:pt-36`}>
        <R className="grid gap-8 rounded-[2rem] p-6 md:grid-cols-2 md:items-center md:gap-12 md:rounded-[3rem] md:p-16" style={{ background: C.violet }}>
          <h2 className="dsp t-1 font-bold">Build your invisible team.</h2>
          <div>
            <p className="text-lg">Join the waitlist to hear first when your Digital C-Suite opens.</p>
            <Link to="/waitlist" className={`${btnDark} mt-6`}>Join the waitlist <ArrowRight size={16} aria-hidden="true" /></Link>
          </div>
        </R>
      </section>
    </FlowPage>
  );
}
