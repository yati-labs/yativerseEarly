import { useEffect, useRef, useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { ArrowRight, Check, ChevronDown, ListChecks, Lock, Mail, FileText, Search, Truck } from "lucide-react"
import SEO from "../components/SEO"
import WaitlistForm from "../components/WaitlistForm"
import useFlowTheme from "../components/flow/useFlowTheme"
import { SiteFooter } from "../components/flow/SiteChrome"
import { C, FLOW_CSS, btnDark, btnLine, eyebrow, wrapX } from "../components/flow/style"
import { LAUNCH_LABEL, POLICY, usd } from "../lib/catalog"
import { captureAttribution, initMetaPixel, track } from "../lib/tracking"
import { ctaMode, startCheckout } from "../lib/orderFlow"
import { BENEFITS, FAQ, PRODUCTS, PROMO_END_LABEL, STEPS, planRows, priceFor } from "../lib/threadPages"

// One sales page per device (/thread-one, /thread-max). Built for paid and organic traffic:
// the price and the buy button sit in the first screen, and a bar keeps the button in reach on a phone.
const ICONS = [FileText, Search, ListChecks, Mail, Lock, Truck]

export default function ThreadProduct({ productId }) {
  useFlowTheme()
  const p = PRODUCTS[productId]
  const other = PRODUCTS[p.other]
  const navigate = useNavigate()
  const { now, was } = priceFor(p.id)
  const mode = ctaMode(true) // 'checkout' when orders are open, otherwise 'notify'
  const [showBar, setShowBar] = useState(false)
  const [open, setOpen] = useState(0)
  const hero = useRef(null)

  useEffect(() => {
    captureAttribution(); initMetaPixel()
    track("product_view", { device: p.id, value: now, currency: "USD", content_name: p.short })
  }, [p.id, now, p.short])

  useEffect(() => {
    if (!hero.current) return
    const io = new IntersectionObserver(([e]) => setShowBar(!e.isIntersecting && window.scrollY > 200))
    io.observe(hero.current)
    return () => io.disconnect()
  }, [])

  function buy(where) {
    track("product_cta_click", { device: p.id, location: where, mode, value: now, currency: "USD" })
    if (mode === "checkout") {
      startCheckout({ deviceId: p.id, commitment: "6", captureId: "capture-starter", sparkId: null, sparkUsers: 1 }, navigate)
    } else {
      document.getElementById("notify")?.scrollIntoView({ behavior: "smooth", block: "center" })
    }
  }
  const label = mode === "checkout" ? `Order ${p.short} · ${usd(now)}` : "Get notified when orders open"
  const faq = FAQ(p)

  const ld = {
    "@context": "https://schema.org", "@type": "Product", name: p.short, description: p.seo.description,
    image: `https://yativerse.ai${p.image}`, brand: { "@type": "Brand", name: "yAtIverse" },
  }

  return (
    <div className="yf min-h-screen pb-24 antialiased md:pb-0">
      <style>{FLOW_CSS}</style>
      <SEO title={p.seo.title} description={p.seo.description} path={p.path} image={`https://yativerse.ai${p.image}`} schema={ld} />

      <header className="sticky top-0 z-30 px-3 pt-3">
        <div className="mx-auto flex h-14 max-w-[1320px] items-center justify-between rounded-full border border-[#21200b]/[0.06] bg-[#f7f3f0]/90 pl-3 pr-2 backdrop-blur-md md:h-16">
          <Link to="/" aria-label="yAtIverse home"><img src="/logo.jpeg" alt="yAtIverse" width="44" height="44" className="h-10 w-10 rounded-full object-contain md:h-11 md:w-11" /></Link>
          <nav aria-label="Page" className="hidden items-center gap-7 text-sm font-medium md:flex">
            <a href="#how" className="opacity-70 hover:opacity-100">How it works</a>
            <a href="#plans" className="opacity-70 hover:opacity-100">Plans</a>
            <a href="#faq" className="opacity-70 hover:opacity-100">FAQ</a>
          </nav>
          <button type="button" onClick={() => buy("header")} className={`${btnDark} !px-5 !py-2.5 text-sm`}>{mode === "checkout" ? `Order · ${usd(now)}` : "Notify me"}</button>
        </div>
      </header>

      <main>
        <section ref={hero} className={`${wrapX} grid items-center gap-8 pt-8 md:grid-cols-[1.1fr_0.9fr] md:gap-14 md:pt-16`}>
          <div>
            <p className={eyebrow}>{p.short} · {p.tag}</p>
            <h1 className="dsp t-hero mt-3 font-bold">{p.h1}</h1>
            <p className="mt-5 max-w-lg text-lg leading-relaxed opacity-80">{p.sub}</p>

            <div className="mt-6 flex items-baseline gap-3">
              <span className="dsp text-5xl font-bold">{usd(now)}</span>
              <span className="text-lg line-through opacity-50">{usd(was)}</span>
              <span className="rounded-full bg-[#ffd900] px-3 py-1 text-xs font-bold text-[#21200b]">Holiday price until {PROMO_END_LABEL}</span>
            </div>
            <p className="mt-2 max-w-md text-sm opacity-80">Includes the Starter plan, free for six months, then {usd(19)} a month. Free US shipping. Cancel any time.</p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button type="button" onClick={() => buy("hero")} className={`${btnDark} w-full sm:w-auto`}>{label} <ArrowRight size={18} aria-hidden="true" /></button>
              <Link to={`/order?device=${p.id}`} onClick={() => track("product_plans_click", { device: p.id })} className={`${btnLine} w-full sm:w-auto`}>Compare plans</Link>
            </div>
            {mode === "notify" && <p className="mt-3 text-sm font-semibold">Orders open {LAUNCH_LABEL}. We will email you the moment you can order.</p>}
            <ul className="mt-6 grid gap-2 text-sm sm:grid-cols-2">
              {["Free shipping in the US", POLICY.deliveryEstimate.replace(/\.$/, ""), "12-month limited warranty", "Faulty device refunded or replaced"].map((t) => (
                <li key={t} className="flex items-center gap-2"><Check size={16} className="shrink-0 text-[#21200b]" aria-hidden="true" />{t}</li>
              ))}
            </ul>
          </div>
          <div className="flex justify-center">
            <div className="rounded-[32px] bg-[#ededf1] p-8 md:p-12">
              <img src={p.image} alt={p.alt} width={p.w} height={p.h} fetchpriority="high" className="mx-auto max-h-[420px] w-auto object-contain drop-shadow-xl" />
            </div>
          </div>
        </section>

        <section className={`${wrapX} mt-8`} aria-label="Key facts">
          <ul className="flex flex-wrap gap-2">
            {p.facts.map((f) => <li key={f} className="rounded-full bg-[#21200b]/[0.07] px-4 py-2 text-sm font-semibold">{f}</li>)}
          </ul>
          <p className="mt-3 text-sm opacity-80">{p.fit}</p>
        </section>

        <section id="how" className={`${wrapX} pt-16 md:pt-24`}>
          <h2 className="dsp t-h2 font-bold">From conversation to next step in three moves</h2>
          <ol className="mt-8 grid gap-4 md:grid-cols-3">
            {STEPS.map(([t, d], i) => (
              <li key={t} className="rounded-[24px] bg-white/70 p-6">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#21200b] text-sm font-bold text-[#f7f3f0]">{i + 1}</span>
                <h3 className="mt-4 text-lg font-bold">{t}</h3>
                <p className="mt-2 text-sm leading-relaxed opacity-80">{d}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className={`${wrapX} pt-16 md:pt-24`}>
          <h2 className="dsp t-h2 font-bold">What you get</h2>
          <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {BENEFITS.map(([t, d], i) => {
              const Icon = ICONS[i]
              return (
                <li key={t} className="rounded-[24px] bg-white/70 p-6">
                  <Icon size={22} aria-hidden="true" />
                  <h3 className="mt-3 font-bold">{t}</h3>
                  <p className="mt-1 text-sm leading-relaxed opacity-80">{d}</p>
                </li>
              )
            })}
          </ul>
        </section>

        <section id="plans" className={`${wrapX} pt-16 md:pt-24`}>
          <h2 className="dsp t-h2 font-bold">Pick your plan after you order, or start free</h2>
          <p className="mt-3 max-w-2xl opacity-80">Every order starts on Starter. You can move to Plus or Pro whenever you like.</p>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {planRows().map((r) => (
              <div key={r.id} className={`rounded-[24px] p-6 ${r.id === "capture-starter" ? "bg-[#21200b] text-[#f7f3f0]" : "bg-white/70"}`}>
                <h3 className="text-lg font-bold">{r.name}{r.id === "capture-starter" && <span className="ml-2 rounded-full bg-[#ffd900] px-2 py-0.5 text-xs font-bold text-[#21200b]">Included</span>}</h3>
                <p className="mt-2 text-2xl font-bold">{r.first}</p>
                <p className="text-sm opacity-80">{r.then}</p>
                <p className="mt-3 text-sm opacity-80">{r.minutes}. {r.storage} storage.</p>
              </div>
            ))}
          </div>
          <p className="mt-4 text-sm opacity-70">Plus and Pro are paid up front for the first six months and then continue month to month. Prices exclude sales tax. See the full terms on the <Link className="underline" to="/terms">Terms</Link> page.</p>
        </section>

        <section className={`${wrapX} pt-16 md:pt-24`}>
          <div className="rounded-[32px] bg-[#ededf1] p-6 md:p-10">
            <h2 className="dsp text-2xl font-bold">Not sure it is the right one?</h2>
            <p className="mt-2 opacity-80">{p.compareLine}</p>
            <Link to={other.path} onClick={() => track("product_switch_click", { from: p.id, to: other.id })} className={`${btnLine} mt-5`}>See {other.short} <ArrowRight size={16} aria-hidden="true" /></Link>
          </div>
        </section>

        <section id="faq" className={`${wrapX} pt-16 md:pt-24`}>
          <h2 className="dsp t-h2 font-bold">Questions, answered</h2>
          <div className="mt-6 max-w-3xl divide-y divide-[#21200b]/10">
            {faq.map(([q, a], i) => (
              <div key={q} className="py-4">
                <button type="button" aria-expanded={open === i} onClick={() => { setOpen(open === i ? -1 : i); open !== i && track("faq_open", { question: q, device: p.id }) }} className="flex w-full items-center justify-between gap-4 text-left font-semibold">
                  {q}<ChevronDown size={18} className={`shrink-0 transition ${open === i ? "rotate-180" : ""}`} aria-hidden="true" />
                </button>
                {open === i && <p className="mt-3 text-sm leading-relaxed opacity-80">{a}</p>}
              </div>
            ))}
          </div>
        </section>

        <section id="notify" className={`${wrapX} py-16 md:py-24`}>
          <div className="rounded-[32px] bg-[#21200b] p-8 text-[#f7f3f0] md:p-14">
            <h2 className="dsp text-3xl font-bold md:text-4xl">{mode === "checkout" ? `Get ${p.short} for ${usd(now)}` : `${p.short} is coming ${LAUNCH_LABEL}`}</h2>
            <p className="mt-3 max-w-xl opacity-80">{mode === "checkout" ? "Holiday price, free US shipping, and six months of Starter included." : "Leave your email and we will tell you the moment you can order, at the holiday price of " + usd(now) + "."}</p>
            <div className="mt-6 max-w-lg">
              {mode === "checkout"
                ? <button type="button" onClick={() => buy("footer")} className="inline-flex items-center justify-center gap-2 rounded-full bg-[#ffd900] px-7 py-3.5 font-semibold text-[#21200b]">{label} <ArrowRight size={18} aria-hidden="true" /></button>
                : <WaitlistForm where={`${p.id}-page`} source={`${p.id}-page`} model={p.short} askLocation={false} cta="Notify me" tone="dark" successText="Done. We will email you the moment orders open." />}
            </div>
            <p className="mt-6 text-xs opacity-70">Only record people with their permission. Tax is calculated at checkout. US shipping only.</p>
          </div>
        </section>
      </main>
      <SiteFooter />

      {showBar && (
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-[#21200b]/10 bg-[#f7f3f0]/95 px-4 py-3 backdrop-blur md:hidden" role="region" aria-label="Order">
          <button type="button" onClick={() => buy("sticky")} className={`${btnDark} w-full`}>{mode === "checkout" ? `Order ${p.short} · ${usd(now)}` : "Notify me when orders open"}</button>
        </div>
      )}
    </div>
  )
}

export const ThreadOnePage = () => <ThreadProduct productId="thread-one" />
export const ThreadMaxPage = () => <ThreadProduct productId="thread-max" />
