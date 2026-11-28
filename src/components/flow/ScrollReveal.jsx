import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";

// Scroll-driven word highlight, adapted from 21st.dev "Reading Text Reveal" (waleedkibhen).
// Words go from muted to full ink as the block passes eye level. Reduced motion shows the text fully inked.
export default function ScrollReveal({ text, className = "", muted = "#21200b33", ink = "#21200b" }) {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  const words = text.split(" ");
  const [count, setCount] = useState(reduce ? words.length : 0);

  useEffect(() => {
    if (reduce) { setCount(words.length); return; }
    let raf = null, target = 0, current = 0;
    const step = () => {
      current += (target - current) * 0.12;
      setCount(Math.floor(current * words.length));
      raf = Math.abs(target - current) > 0.001 ? requestAnimationFrame(step) : null;
      if (!raf) setCount(Math.floor(target * words.length));
    };
    const onScroll = () => {
      if (!ref.current) return;
      const r = ref.current.getBoundingClientRect();
      const eye = window.innerHeight * 0.7;
      target = Math.max(0, Math.min(1, (eye - r.top) / r.height));
      if (raf) cancelAnimationFrame(raf);
      raf = requestAnimationFrame(step);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => { window.removeEventListener("scroll", onScroll); if (raf) cancelAnimationFrame(raf); };
  }, [reduce, words.length]);

  return (
    <p ref={ref} className={className}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {words.map((w, i) => <span key={i} style={{ color: i < count ? ink : muted, transition: "color 0.3s ease-out" }}>{w} </span>)}
      </span>
    </p>
  );
}
