import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { Menu, X } from "lucide-react";
import SEO from "../SEO";
import { ROUTE_SEO } from "../../seo/routes";
import { FLOW_CSS, btnDark, wrapX, useFlowFonts } from "./style";

// Light header and footer shared by the yAtI Flow-style site pages (home, Founder OS, Digital C-Suite,
// story, journey, community, waitlist). /yati-flow keeps its own campaign header.
const NAV = [
  { l: "yAtI Flow", h: "/yati-flow" },
  { l: "Founder OS", h: "/founder-os" },
  { l: "Digital C-Suite", h: "/agents" },
  { l: "Our story", h: "/yAtI" },
];

const FOOTER = [
  ["Products", [["yAtI Flow", "/yati-flow"], ["Founder OS", "/founder-os"], ["Digital C-Suite", "/agents"]]],
  ["Company", [["yAtI — Your Story", "/yAtI"], ["Journey", "/journey"], ["Community", "/community"], ["Waitlist", "/waitlist"]]],
  ["Legal", [["Privacy Policy", "/privacy-policy"], ["Cookie Policy", "/cookie-policy"], ["Terms", "/terms"]]],
];

const navClass = ({ isActive }) => (isActive ? "opacity-100 underline underline-offset-4" : "opacity-75 hover:opacity-100");

export function SiteHeader() {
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
            {NAV.map((n) => <NavLink key={n.h} to={n.h} className={navClass}>{n.l}</NavLink>)}
          </nav>
          <div className="flex items-center gap-1">
            <Link to="/yati-flow" className={`${btnDark} !px-5 !py-2.5 text-sm`}>Get early access</Link>
            <button onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-controls="site-menu" aria-label={open ? "Close menu" : "Open menu"}
              className="flex h-11 w-11 items-center justify-center rounded-full md:hidden">
              {open ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
            </button>
          </div>
        </div>
        {open && (
          <nav id="site-menu" aria-label="Main" className="flex flex-col border-t border-[#21200b]/10 px-3 py-2 md:hidden">
            {NAV.map((n) => <Link key={n.h} to={n.h} onClick={() => setOpen(false)} className="rounded-2xl px-3 py-3 font-medium hover:bg-[#21200b]/[0.05]">{n.l}</Link>)}
          </nav>
        )}
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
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
  );
}

// Whole-page shell for a yAtI Flow-style route: scoped styles, fonts, SEO from ROUTE_SEO, header, footer.
export function FlowPage({ path, children }) {
  useFlowFonts();
  return (
    <div className="yf min-h-screen antialiased">
      <style>{FLOW_CSS}</style>
      <SEO path={path} {...ROUTE_SEO[path]} />
      <SiteHeader />
      <main>{children}</main>
      <SiteFooter />
    </div>
  );
}
