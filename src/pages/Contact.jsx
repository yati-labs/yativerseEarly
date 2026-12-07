import { Link } from "react-router-dom";
import { ArrowRight, Mail } from "lucide-react";
import { FlowPage } from "../components/flow/SiteChrome";
import { C, R, btnLine, eyebrow, wrapX } from "../components/flow/style";

// Contact us (/contact, also served at /support). This is the App Store support URL, so it must
// always show a way to reach us.
const CONTACTS = [
  { t: "Product info and sales", d: "Questions about Thread, Spark, plans or a quote for your team.", email: "info@yativerse.ai", tone: C.yellow },
  { t: "Support for existing customers", d: "Help with your account, the app, your Thread device or billing.", email: "support@yativerse.ai", tone: C.violet },
];

export default function Contact({ path = "/contact" }) {
  return (
    <FlowPage path={path}>
      <section className={`${wrapX} pt-12 md:pt-24`}>
        <R>
          <p className={eyebrow}>Contact us</p>
          <h1 className="dsp t-hero mt-5 max-w-[14ch] font-bold">We're here to help.</h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed opacity-75 md:text-xl">Email the right team and we'll get back to you.</p>
        </R>
        <div className="mt-10 grid gap-3 md:mt-16 md:grid-cols-2 md:gap-4">
          {CONTACTS.map((c, i) => (
            <R key={c.email} delay={i * 0.05} className="flex flex-col rounded-[2rem] p-6 md:rounded-[2.5rem] md:p-10" style={{ background: c.tone }}>
              <h2 className="dsp t-3 font-bold">{c.t}</h2>
              <p className="mt-3 text-lg opacity-80">{c.d}</p>
              <a href={`mailto:${c.email}`} className="mt-8 inline-flex items-center gap-2 self-start text-lg font-semibold underline underline-offset-4">
                <Mail size={20} aria-hidden="true" />{c.email}
              </a>
            </R>
          ))}
        </div>
        <R className="mt-10 flex flex-wrap gap-3">
          <Link to="/privacy-policy" className={btnLine}>Privacy Policy <ArrowRight size={16} aria-hidden="true" /></Link>
          <Link to="/terms" className={btnLine}>Terms <ArrowRight size={16} aria-hidden="true" /></Link>
        </R>
      </section>
    </FlowPage>
  );
}
