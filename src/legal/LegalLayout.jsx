import { Link } from "react-router-dom";
import { FLOW_CSS, wrapX, useFlowFonts } from "../components/flow/style";
import { SiteHeader, SiteFooter } from "../components/flow/SiteChrome";
import { LEGAL } from "./legalConfig";

// Legal pages in the yAtI Flow look (cream page, ink text), same header and footer as the rest of the site.
export function PrivacyEmail() {
  return <a className="font-semibold underline underline-offset-2 break-words" href={`mailto:${LEGAL.privacyEmail}`}>{LEGAL.privacyEmail}</a>;
}

export function H2({ id, children }) {
  return <h2 id={id} className="dsp mt-12 scroll-mt-24 text-2xl font-bold">{children}</h2>;
}
export function H3({ children }) {
  return <h3 className="mt-6 text-lg font-semibold">{children}</h3>;
}
export function UL({ children }) {
  return <ul className="list-disc space-y-2 pl-5 marker:text-[#21200b]/40">{children}</ul>;
}
export function A({ href, children }) {
  return <a href={href} target="_blank" rel="noopener noreferrer" className="font-semibold underline underline-offset-2 break-words">{children}</a>;
}

export default function LegalLayout({ title, intro, toc = [], updated, children }) {
  useFlowFonts();
  return (
    <div className="yf min-h-screen antialiased">
      <style>{FLOW_CSS}</style>
      <SiteHeader />
      <main className={`${wrapX} pb-8 pt-10 md:pt-16`}>
        <div className="mx-auto max-w-3xl">
          <h1 className="dsp text-4xl font-bold sm:text-5xl">{title}</h1>
          <p className="mt-4 text-sm opacity-70">Last updated: {updated || LEGAL.effectiveDate}</p>
          <p className="mt-6 text-base leading-7 opacity-90">{intro}</p>

          {toc.length > 0 && (
            <nav aria-label="On this page" className="mt-8 rounded-2xl bg-white p-5">
              <p className="text-xs font-semibold uppercase tracking-widest opacity-70">On this page</p>
              <ol className="mt-3 grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
                {toc.map(([id, label], i) => (
                  <li key={id}><a href={`#${id}`} className="underline-offset-2 hover:underline">{i + 1}. {label}</a></li>
                ))}
              </ol>
            </nav>
          )}

          <div className="mt-2 space-y-4 text-base leading-7 opacity-90">{children}</div>

          <p className="mt-12 border-t border-[#21200b]/10 pt-6 text-sm opacity-75">
            Related: <Link className="underline underline-offset-2" to="/privacy-policy">Privacy Policy</Link> ·{" "}
            <Link className="underline underline-offset-2" to="/cookie-policy">Cookie Policy</Link> ·{" "}
            <Link className="underline underline-offset-2" to="/">Home</Link>
          </p>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
