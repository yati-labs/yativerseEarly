import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { FlowPage } from "../components/flow/SiteChrome";
import { C, R, btnLine, eyebrow, wrapX } from "../components/flow/style";

// Our AI providers (/ai-providers). The consent screen in the app and on the dashboard links here
// (App Store guideline 5.1.2(i): say who data is sent to). Keep in step with the Privacy Policy, section 6.
const PROVIDERS = [
  { t: "Mistral AI", d: "Turns your recordings into transcripts.", gets: "Your audio recordings.", tone: C.yellow },
  {
    t: "Anthropic (Claude)",
    d: "Writes summaries and notes, and powers Spark.",
    gets: "Your transcripts and, only if you connect them, relevant emails, calendar events and CRM records.",
    tone: C.violet,
  },
];

export default function AiProviders() {
  return (
    <FlowPage path="/ai-providers">
      <section className={`${wrapX} pt-12 md:pt-24`}>
        <R>
          <p className={eyebrow}>AI providers</p>
          <h1 className="dsp t-hero mt-5 max-w-[16ch] font-bold">Who processes your data.</h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed opacity-75 md:text-xl">
            Nothing is sent until you allow AI processing in the app. You can turn it off any time in More → AI processing.
          </p>
        </R>
        <div className="mt-10 grid gap-3 md:mt-16 md:grid-cols-2 md:gap-4">
          {PROVIDERS.map((p, i) => (
            <R key={p.t} delay={i * 0.05} className="flex flex-col rounded-[2rem] p-6 md:rounded-[2.5rem] md:p-10" style={{ background: p.tone }}>
              <h2 className="dsp t-3 font-bold">{p.t}</h2>
              <p className="mt-3 text-lg opacity-80">{p.d}</p>
              <p className="mt-6 text-base"><strong>What it receives:</strong> {p.gets}</p>
            </R>
          ))}
        </div>
        <R className="mt-8 max-w-2xl text-lg leading-relaxed opacity-80">
          <p>These providers process your data only to return results to us. Their terms don't allow them to use it to train their AI, and they delete it within 30 days.</p>
        </R>
        <R className="mt-10 flex flex-wrap gap-3">
          <Link to="/privacy-policy" className={btnLine}>Privacy Policy <ArrowRight size={16} aria-hidden="true" /></Link>
          <Link to="/contact" className={btnLine}>Contact us <ArrowRight size={16} aria-hidden="true" /></Link>
        </R>
      </section>
    </FlowPage>
  );
}
