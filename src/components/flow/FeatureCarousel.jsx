import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Pause, Play } from "lucide-react";

// Auto-playing feature carousel, adapted from 21st.dev "Feature Carousel" (0xUrvish).
// Left: a rolling column of chips. Right: stacked cards, the active one in front.
// Autoplay pauses on hover or focus, and the visible pause button stops it for good. On touch screens the front card swipes.
// Each item: { id, label, Icon, title, description, tag?, render: () => JSX }.
const INTERVAL = 3500;
const ITEM_H = 64;

const wrap = (min, max, v) => { const r = max - min; return ((((v - min) % r) + r) % r) + min; };

export default function FeatureCarousel({ items, accent = "#d2c4ff", onSelect }) {
  const [step, setStep] = useState(0);
  const [paused, setPaused] = useState(false);
  const [stopped, setStopped] = useState(false);
  const reduce = useReducedMotion();
  const n = items.length;
  const current = ((step % n) + n) % n;

  const next = useCallback(() => setStep((s) => s + 1), []);
  useEffect(() => {
    if (paused || stopped || reduce) return;
    const t = setInterval(next, INTERVAL);
    return () => clearInterval(t);
  }, [next, paused, stopped, reduce]);

  function choose(i) {
    let diff = (i - current + n) % n;
    if (diff > n / 2) diff -= n; // go the short way round, so swiping back is one step back
    if (diff) setStep((s) => s + diff);
    onSelect?.(items[i].id);
  }

  function status(i) {
    let d = i - current;
    if (d > n / 2) d -= n;
    if (d < -n / 2) d += n;
    return d === 0 ? "active" : d === -1 ? "prev" : d === 1 ? "next" : "hidden";
  }

  const spring = reduce ? { duration: 0 } : { type: "spring", stiffness: 90, damping: 22 };

  return (
    <div className="relative flex flex-col overflow-hidden rounded-[2.5rem] lg:min-h-[640px] lg:flex-row lg:rounded-[3rem]"
      onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}>
      <div className="relative z-30 flex min-h-[280px] w-full items-center overflow-hidden px-6 md:min-h-[440px] md:px-14 lg:w-[42%]" style={{ background: accent }}>
        <div className="pointer-events-none absolute inset-x-0 top-0 z-40 h-16" style={{ background: `linear-gradient(${accent}, transparent)` }} />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-40 h-16" style={{ background: `linear-gradient(transparent, ${accent})` }} />
        <div className="relative flex h-full w-full items-center justify-center lg:justify-start" role="tablist" aria-label="yAtI Flow features">
          {items.map((it, i) => {
            const active = i === current;
            const dist = wrap(-n / 2, n / 2, i - current);
            return (
              <motion.div key={it.id} className="absolute flex items-center" style={{ height: ITEM_H }} transition={spring}
                animate={{ y: dist * ITEM_H, opacity: Math.max(0, 1 - Math.abs(dist) * 0.28) }}>
                <button role="tab" aria-selected={active} tabIndex={active ? 0 : -1} onClick={() => choose(i)}
                  onKeyDown={(e) => { if (e.key === "ArrowDown" || e.key === "ArrowRight") { e.preventDefault(); choose((current + 1) % n); } if (e.key === "ArrowUp" || e.key === "ArrowLeft") { e.preventDefault(); choose((current - 1 + n) % n); } }}
                  className={`flex items-center gap-3 whitespace-nowrap rounded-full border px-6 py-3.5 text-[15px] font-medium tracking-tight transition-all duration-500 ${active ? "border-[#21200b] bg-[#21200b] text-[#f7f3f0]" : "border-[#21200b]/25 text-[#21200b]/75 hover:border-[#21200b]/50 hover:text-[#21200b]"}`}>
                  <it.Icon size={18} aria-hidden="true" />{it.label}
                  {it.tag && <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${active ? "bg-[#f7f3f0]/15" : "bg-[#21200b]/10"}`}>{it.tag}</span>}
                </button>
              </motion.div>
            );
          })}
        </div>
      </div>

      {!reduce && (
        <button onClick={() => setStopped((s) => !s)} aria-label={stopped ? "Play feature slideshow" : "Pause feature slideshow"}
          className="absolute bottom-5 right-5 z-50 flex h-11 w-11 items-center justify-center rounded-full bg-white text-[#21200b] shadow-md transition hover:scale-105">
          {stopped ? <Play size={16} aria-hidden="true" /> : <Pause size={16} aria-hidden="true" />}
        </button>
      )}
      <div className="relative flex min-h-[500px] flex-1 items-center justify-center overflow-hidden bg-[#ededf1] px-5 pb-20 pt-10 md:min-h-[560px] md:px-12 md:py-14">
        <div className="relative aspect-[4/5] w-full max-w-[400px]">
          {items.map((it, i) => {
            const s = status(i);
            const active = s === "active", side = s === "prev" || s === "next";
            return (
              <motion.div key={it.id} initial={false} aria-hidden={!active} role="tabpanel"
                drag={active && !reduce ? "x" : false} dragConstraints={{ left: 0, right: 0 }} dragElastic={0.6}
                onDragStart={() => setPaused(true)}
                onDragEnd={(_, info) => { setPaused(false); if (Math.abs(info.offset.x) > 60) choose((current + (info.offset.x < 0 ? 1 : -1) + n) % n); }}
                animate={{ x: active ? 0 : s === "prev" ? -90 : s === "next" ? 90 : 0, scale: active ? 1 : side ? 0.86 : 0.7, opacity: active ? 1 : side ? 0.35 : 0, rotate: s === "prev" ? -3 : s === "next" ? 3 : 0, zIndex: active ? 20 : side ? 10 : 0 }}
                transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 260, damping: 25, mass: 0.8 }}
                className={`absolute inset-0 flex touch-pan-y flex-col overflow-hidden rounded-[2rem] border-[6px] border-white bg-white shadow-xl shadow-black/5 ${active ? "" : "pointer-events-none"}`}>
                <div className={`flex-1 overflow-hidden transition duration-700 ${active ? "" : "blur-[2px] grayscale"}`}>{it.render()}</div>
                <AnimatePresence>
                  {active && (
                    <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8 }} className="border-t border-black/5 px-6 py-5">
                      <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#21200b]/70">{i + 1} · {it.label}</p>
                      <p className="mt-1.5 text-lg font-medium leading-snug tracking-tight text-[#21200b]">{it.description}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
