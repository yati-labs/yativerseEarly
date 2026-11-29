import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { FlowPage } from "../components/flow/SiteChrome";
import { C, R, btnDark, eyebrow, wrapX } from "../components/flow/style";

// yAtI — Your Story (/yAtI) in the yAtI Flow look. The one restyled page that keeps its wilderness photos (Unsplash).
const U = "https://images.unsplash.com/";
const uSrc = (id, w) => `${U}${id}?auto=format&fit=crop&w=${w}&q=80`;
const uSrcset = (id, widths) => widths.map((w) => `${uSrc(id, w)} ${w}w`).join(", ");

const HERO = "photo-1464822759023-fed622ff2c3b";
const FOREST = "photo-1511497584788-876760111969";

const CHAPTERS = [
  { k: "Walk your own path", t: "Followers optimize. Founders pioneer.", d: "Founders create categories, behaviors and entirely new directions. They move before there is a trail to follow.", q: "Invisible today. Unstoppable tomorrow.", id: "photo-1469474968028-56623f02e42e", tone: "bg-[#ffd900]" },
  { k: "Massive footprints", t: "Impact larger than the company.", d: "The best entrepreneurs leave traces everywhere: markets, culture, behavior. Their influence expands beyond the company itself.", q: "Footprints matter more than followers.", id: "photo-1500530855697-b586d89ba3ee", tone: "bg-[#d2c4ff]" },
  { k: "Harsh conditions", t: "Startup winter.", d: "Rejection. Failed launches. Investor silence. Sleepless nights. Founders are forged through resistance.", q: "Winter builds the ones who endure.", id: "photo-1482192596544-9eb780fc7f66", tone: "bg-white" },
];

export default function YATI() {
  return (
    <FlowPage path="/yAtI">
      <section className={`${wrapX} pt-8 md:pt-12`}>
        <div className="relative flex min-h-[560px] flex-col justify-end overflow-hidden rounded-[2rem] bg-[#21200b] p-6 text-[#f7f3f0] md:min-h-[720px] md:rounded-[3rem] md:p-16">
          <img src={uSrc(HERO, 1600)} srcSet={uSrcset(HERO, [800, 1600, 2400])} sizes="100vw" alt="" fetchpriority="high" decoding="async" className="absolute inset-0 h-full w-full object-cover" />
          <div aria-hidden="true" className="absolute inset-0 bg-[#21200b]/45" />
          <R className="relative">
            <p className="text-sm font-semibold text-[#ffd900]">Your Story</p>
            <h1 className="dsp t-display mt-5 font-bold">yAtI. Your story.</h1>
            <p className="mt-6 max-w-xl text-lg md:text-2xl">The path you carve, the wilderness you walk, and the future only you can see.</p>
          </R>
        </div>
      </section>

      <section className={`${wrapX} grid items-center gap-10 pt-16 md:grid-cols-2 md:gap-14 md:pt-36`}>
        <R>
          <p className={eyebrow}>Built for wilderness</p>
          <h2 className="dsp t-1 mt-4 max-w-[14ch] font-bold">Forged by uncertainty.</h2>
          <p className="mt-6 max-w-lg text-lg leading-relaxed opacity-75">Real builders operate in ambiguity. Low resources, impossible odds, unclear maps: this is where startups are born. The wilderness is not a threat; it is the proving ground.</p>
          <p className="dsp mt-7 text-2xl font-bold">The wilderness reveals the founders who endure.</p>
        </R>
        <R delay={0.1}>
          <img src={uSrc(FOREST, 1000)} srcSet={uSrcset(FOREST, [600, 1000, 1600])} sizes="(max-width: 768px) 100vw, 50vw" alt="Sunset behind pine trees and mountain peaks" loading="lazy" decoding="async" className="aspect-[4/5] w-full rounded-[2rem] object-cover md:rounded-[3rem]" />
        </R>
      </section>

      <section className={`${wrapX} pt-16 md:pt-36`}>
        <div className="grid gap-3 md:grid-cols-3 md:gap-4">
          {CHAPTERS.map((c, i) => (
            <R key={c.k} delay={i * 0.05} className={`rounded-[2rem] p-3 pb-7 md:rounded-[2.5rem] md:pb-9 ${c.tone}`}>
              <img src={uSrc(c.id, 900)} srcSet={uSrcset(c.id, [500, 900, 1300])} sizes="(max-width: 768px) 100vw, 33vw" alt="" loading="lazy" decoding="async" className="aspect-[4/3] w-full rounded-[1.5rem] object-cover md:rounded-[2rem]" />
              <div className="px-3 pt-6 md:px-5">
                <p className="text-sm font-semibold opacity-80">{c.k}</p>
                <h3 className="dsp t-3 mt-3 font-bold">{c.t}</h3>
                <p className="mt-4 opacity-80">{c.d}</p>
                <p className="dsp mt-6 text-xl font-bold">{c.q}</p>
              </div>
            </R>
          ))}
        </div>
      </section>

      <section className={`${wrapX} pt-16 md:pt-36`}>
        <R className="border-y border-[#21200b]/10 py-12 md:py-20">
          <p className="dsp max-w-[22ch] text-[clamp(2rem,1.2rem+3.2vw,4rem)] font-bold leading-[1.05]">Pioneers move before the map exists. The wilderness rewards those who walk alone.</p>
        </R>
      </section>

      <section className={`${wrapX} pt-16 md:pt-36`}>
        <R className="grid gap-8 rounded-[2rem] p-6 md:grid-cols-2 md:items-center md:gap-12 md:rounded-[3rem] md:p-16" style={{ background: C.yellow }}>
          <h2 className="dsp t-1 font-bold">Leave footprints. Not excuses.</h2>
          <div>
            <p className="text-lg">Ready to build? Start with yAtI Flow, add Founder OS, and grow into your Digital C-Suite.</p>
            <Link to="/" className={`${btnDark} mt-6`}>Enter the yAtIverse <ArrowRight size={16} aria-hidden="true" /></Link>
          </div>
        </R>
      </section>
    </FlowPage>
  );
}
