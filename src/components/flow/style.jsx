import { useEffect } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { FLOW_FONT_HREF } from "../../seo/yatiFlow";

// The yAtI Flow look shared by the light pages (/yati-flow, the homepage): warm off-white base,
// near-black ink, oversized display type, big rounded cards and full-bleed color blocks.
// Palette reference: the "yAtI Flow palette" design system.
export const C = { bg: "#f7f3f0", ink: "#21200b", stone: "#ededf1", yellow: "#ffd900", violet: "#d2c4ff", poppy: "#ef4e44" };

// Scoped under .yf. Put <style>{FLOW_CSS}</style> once on the page and className="yf" on its root.
export const FLOW_CSS = `
.yf { font-family: 'Inter', system-ui, sans-serif; background: ${C.bg}; color: ${C.ink}; }
.yf .dsp { font-family: 'Archivo', system-ui, sans-serif; font-stretch: 112%; letter-spacing: -0.035em; line-height: 0.95; }
.yf .t-display { font-size: clamp(3rem, 1.2rem + 7.25vw, 7.75rem); }
.yf .t-hero { font-size: clamp(2.75rem, 1.4rem + 4.2vw, 5.5rem); }
.yf .t-1 { font-size: clamp(2.75rem, 1.9rem + 4.2vw, 5.75rem); }
.yf .t-2 { font-size: clamp(2.25rem, 1.4rem + 3.2vw, 4rem); }
.yf .t-3 { font-size: clamp(1.75rem, 1.2rem + 2vw, 2.75rem); }
.yf .t-4 { font-size: clamp(1.5rem, 1rem + 1.1vw, 2rem); }
`;

// Archivo + Inter, loaded only by pages that use this look. The static head of those routes links
// them too (scripts/route-heads.mjs); this covers client-side navigation.
export function useFlowFonts() {
  useEffect(() => {
    if (document.getElementById("yf-fonts")) return;
    const l = document.createElement("link");
    l.id = "yf-fonts"; l.rel = "stylesheet"; l.href = FLOW_FONT_HREF;
    document.head.appendChild(l);
  }, []);
}

// Fade-and-rise on first scroll into view; static for reduced motion.
export function R({ children, className = "", delay = 0, style }) {
  const reduce = useReducedMotion();
  if (reduce) return <div className={className} style={style}>{children}</div>;
  return <motion.div className={className} style={style} initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-60px" }} transition={{ duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] }}>{children}</motion.div>;
}

export const Pill = ({ children, className = "" }) => <span className={`inline-flex items-center rounded-full bg-[#21200b]/[0.07] px-3 py-1 text-xs font-semibold ${className}`}>{children}</span>;
export const btnDark = "inline-flex items-center justify-center gap-2 rounded-full bg-[#21200b] px-7 py-3.5 font-semibold text-[#f7f3f0] transition hover:bg-black";
export const btnLine = "inline-flex items-center justify-center gap-2 rounded-full border border-[#21200b]/20 px-7 py-3.5 font-semibold transition hover:border-[#21200b]";
export const eyebrow = "text-sm font-semibold tracking-tight opacity-75";
export const wrapX = "mx-auto max-w-[1320px] px-4 md:px-8";
