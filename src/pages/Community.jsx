import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { FlowPage } from "../components/flow/SiteChrome";
import { C, R, Pill, btnDark, eyebrow, wrapX } from "../components/flow/style";

// Community (/community) in the yAtI Flow look. Every program is "coming soon"; each card points to the waitlist.
const PROGRAMS = [
  ["Discord", "A live community of builders, operators and founders. Share progress and find your people."],
  ["Founder Stories", "Real stories from people using yAtIverse to build. Honest, documented progress."],
  ["Ambassadors", "Share the ecosystem, earn perks and shape what gets built next."],
  ["Live Events", "Monthly founder sprints, agent workshops and community builds. Online and in person."],
];

// Decorative shapes beside the hero: brand colors in pills and rounded squares.
const SHAPES = [
  ["rounded-full", C.yellow], ["rounded-[2rem]", C.ink], ["rounded-full", C.violet],
  ["rounded-[2rem]", C.violet], ["rounded-full", "#ffffff"], ["rounded-[2rem]", C.yellow],
];

export default function Community() {
  return (
    <FlowPage path="/community">
      <section className={`${wrapX} grid items-center gap-10 pt-12 md:grid-cols-2 md:gap-14 md:pt-24`}>
        <R>
          <p className={eyebrow}>Community · Coming soon</p>
          <h1 className="dsp t-hero mt-5 font-bold">You are not building alone.</h1>
          <p className="mt-6 max-w-lg text-lg leading-relaxed opacity-75 md:text-xl">A community for founders, builders and operators, launching alongside the ecosystem.</p>
          <Link to="/waitlist" className={`${btnDark} mt-8`}>Join the waitlist <ArrowRight size={16} aria-hidden="true" /></Link>
        </R>
        <R delay={0.1}>
          <div className="grid grid-cols-3 gap-3" aria-hidden="true">
            {SHAPES.map(([shape, bg], i) => <div key={i} className={`aspect-square ${shape}`} style={{ background: bg }} />)}
          </div>
        </R>
      </section>

      <section className={`${wrapX} pt-16 md:pt-36`}>
        <R><p className={eyebrow}>Get involved</p><h2 className="dsp t-1 mt-4 font-bold">Four ways to connect.</h2></R>
        <div className="mt-8 grid gap-3 sm:grid-cols-2 md:mt-12 md:gap-4 lg:grid-cols-4">
          {PROGRAMS.map(([t, d], i) => (
            <R key={t} delay={i * 0.04} className="flex flex-col gap-3 rounded-[1.5rem] bg-white p-6 md:rounded-[2rem] md:p-8">
              <Pill className="self-start">Coming soon</Pill>
              <h3 className="dsp t-4 font-bold">{t}</h3>
              <p className="opacity-75">{d}</p>
              <Link to="/waitlist" className="mt-auto inline-flex items-center gap-1.5 pt-2 text-sm font-semibold">Get notified <ArrowRight size={15} aria-hidden="true" /></Link>
            </R>
          ))}
        </div>
      </section>

      <section className={`${wrapX} pt-16 md:pt-36`}>
        <R className="grid gap-8 rounded-[2rem] p-6 md:grid-cols-2 md:items-center md:gap-12 md:rounded-[3rem] md:p-16" style={{ background: C.yellow }}>
          <h2 className="dsp t-1 font-bold">Find your people here.</h2>
          <div>
            <p className="text-lg">Join the waitlist to hear when each community program opens.</p>
            <Link to="/waitlist" className={`${btnDark} mt-6`}>Join yAtIverse <ArrowRight size={16} aria-hidden="true" /></Link>
          </div>
        </R>
      </section>
    </FlowPage>
  );
}
