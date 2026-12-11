import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Check, Lock, ShieldCheck, Truck, ChevronDown, ArrowRight } from 'lucide-react'
import { SiteHeader, SiteFooter } from '../components/flow/SiteChrome'
import useFlowTheme from '../components/flow/useFlowTheme'
import SEO from '../components/SEO'
import WaitlistForm from '../components/WaitlistForm'
import ExitIntent from '../components/ExitIntent'
import InfoTip from '../components/InfoTip'
import { fadeUp } from '../lib/motion'
import { track } from '../lib/tracking'
import { getOfferStatus } from '../lib/offers'
import { ctaMode, startCheckout } from '../lib/orderFlow'
import { requestScaleQuote } from '../lib/orderApi'
import { CAPTURE, DEVICES, FLAGS, LAUNCH_LABEL, POLICY, PROMO_END_LABEL, SHIPPING_STANDARD, SPARK, SPARK_SCALE, CHANGE_PRICES, computeQuote, usd } from '../lib/catalog'

// Selectable option cards: white on cream; the chosen one turns yellow (the palette's active state).
// Every Thread order includes a Thread plan (no device-only option); Starter is free, so it is the default.
const DEFAULT_PLAN = 'capture-starter'

const card = (sel) => `border-2 transition-colors ${sel ? 'border-flow-ink bg-flow-yellow' : 'border-transparent bg-flow-white hover:border-flow-ink/20'}`

function Price({ now, was, suffix = '', label }) {
  return (
    <span className="inline-flex flex-wrap items-baseline gap-x-2">
      {was != null && was !== now && <s className="text-sm text-flow-ink/75" aria-label={`was ${usd(was)}`}>{usd(was)}</s>}
      <span className="dsp text-[1.75rem] font-bold text-flow-ink">{label || usd(now)}{suffix}</span>
    </span>
  )
}
const Badge = ({ children }) => <span className="inline-block whitespace-nowrap rounded-full bg-flow-ink px-2.5 py-1 text-xs font-semibold text-flow-cream">{children}</span>

function Faq({ q, a }) {
  const [open, setOpen] = useState(false)
  return (
    <div className="border-b border-flow-ink/10">
      <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} className="flex w-full items-center justify-between gap-4 py-5 text-left">
        <span className="text-base font-semibold text-flow-ink md:text-lg">{q}</span>
        <span className={`flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full transition ${open ? 'rotate-180 bg-flow-yellow' : 'bg-flow-ink/[0.06]'}`}><ChevronDown className="h-4 w-4" aria-hidden="true" /></span>
      </button>
      {open && <p className="max-w-2xl pb-5 font-body leading-7 text-flow-ink/75">{a}</p>}
    </div>
  )
}

function Step({ n, title, hint, children }) {
  return (
    <div>
      <div className="mb-2 flex items-center gap-3"><span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-flow-ink text-sm font-bold text-flow-cream">{n}</span><h2 className="dsp text-[1.75rem] font-bold leading-tight md:text-[2rem]">{title}</h2></div>
      {hint && <p className="mb-5 max-w-2xl font-body text-sm leading-6 text-flow-ink/75">{hint}</p>}
      {!hint && <div className="mb-4" />}
      {children}
    </div>
  )
}

export default function Order() {
  useFlowTheme()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const wanted = params.get('device')
  const [deviceId, setDeviceId] = useState(wanted === 'thread-max' ? 'thread-max' : 'thread-one') // /thread-max links here with ?device=
  const [captureId, setCaptureId] = useState(DEFAULT_PLAN) // every Thread order includes a plan; Starter is free
  const [sparkId, setSparkId] = useState(null)
  const [sparkUsers, setSparkUsers] = useState(1)
  const [scaleSent, setScaleSent] = useState(false)
  const [offer, setOffer] = useState({ active: false })
  const [showNotify, setShowNotify] = useState(false)
  const summaryRef = useRef(null)

  useEffect(() => { track('order_view'); getOfferStatus().then(setOffer) }, [])

  // The device price is a holiday promotion either way. The Thread plan has a lower price with a six-month enrollment.
  const [enroll, setEnroll] = useState(true)
  const sel = { deviceId, commitment: captureId && enroll ? '6' : 'none', captureId, sparkId, sparkUsers }
  const q = useMemo(() => computeQuote(sel, offer.active), [deviceId, captureId, enroll, sparkId, sparkUsers, offer.active]) // eslint-disable-line react-hooks/exhaustive-deps
  const mode = ctaMode(q.hasPlan)
  const d = q.device || DEVICES[0] // used only for copy that needs a device name

  function touch(next) { setShowNotify(false); track('order_select', next) }
  function pickDevice(id) {
    setDeviceId(id)
    if (!id) { setCaptureId(null); setSparkId((cur) => cur || SPARK[0].id) } // Spark only: no device, no Thread plan, Spark is the order
    else if (!captureId) setCaptureId(DEFAULT_PLAN) // a Thread always comes with a plan
    touch({ device: id || 'none' })
  }
  function pickRoute(r) { pickDevice(r === 'thread' ? (deviceId || (wanted === 'thread-max' ? 'thread-max' : 'thread-one')) : '') }
  function pickCapture(id) { setCaptureId(id || DEFAULT_PLAN); touch({ device: deviceId, capture: id || '' }) }
  function pickSpark(id) { setSparkId(id); touch({ device: deviceId, spark: id || '' }) }

  function onCta() {
    if (mode === 'checkout') startCheckout(q.selection, navigate)
    else { setShowNotify(true); summaryRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' }) }
  }

  const ctaLabel = mode === 'checkout'
    ? 'Review order'
    : (FLAGS.ordersOpen ? 'Get notified when plans open' : 'Notify me when orders open')

  return (
    <>
      <SEO title="Order Thread One and Thread Max" description="Ready. Set. Start Up Right. Choose your Thread device, pick a Starter, Plus or Pro plan and add Spark. Free US shipping. Prices in USD before tax." path="/order" noindex={!FLAGS.ordersOpen} />
      <div className="min-h-screen bg-flow-cream pb-24 text-flow-ink lg:pb-0">
        <SiteHeader />

        <section className="px-4 pb-10 pt-10 md:pt-16">
          <div className="mx-auto max-w-6xl">
            <motion.div {...fadeUp(0)}>
              <span className="pill mb-6 !bg-flow-yellow">
                {FLAGS.ordersOpen ? 'Orders are open' : `Orders open ${LAUNCH_LABEL}`}
              </span>
              <h1 className="dsp t-1 max-w-5xl font-bold">
                Ready. Set. <span className="text-flow-ink/75">Start Up Right.</span>
              </h1>
              <p className="mt-6 max-w-2xl font-body text-lg leading-relaxed text-flow-ink/75 md:text-xl">
                Capture the conversation. Find your next opportunity. Choose the tools to make it happen.
              </p>
              <p className="mt-3 font-body text-base font-semibold">Your Thread. Your Spark. Your yAtIverse.</p>
              <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2 font-body text-sm font-medium">
                <li className="inline-flex items-center gap-2"><Truck className="h-4 w-4" aria-hidden="true" /> Free US device shipping</li>
                <li className="inline-flex items-center gap-2"><ShieldCheck className="h-4 w-4" aria-hidden="true" /> You approve Spark outreach</li>
                <li className="inline-flex items-center gap-2"><Lock className="h-4 w-4" aria-hidden="true" /> Tax shown before payment</li>
              </ul>
              {!FLAGS.ordersOpen && (
                <p className="mt-5 max-w-2xl rounded-2xl bg-flow-stone px-5 py-4 font-body text-sm">
                  Checkout opens {LAUNCH_LABEL}. Build your setup now and we will email you the moment you can order.
                </p>
              )}
            </motion.div>
          </div>
        </section>

        <section className="px-4 pb-16">
          <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-[1fr_400px]">
            <div className="min-w-0 space-y-16">
              <div role="radiogroup" aria-label="How would you like to start?" className="flex gap-1.5 rounded-full bg-flow-ink/[0.06] p-1.5">
                {[['thread', 'Start with Thread'], ['spark', 'Spark only']].map(([r, label]) => {
                  const on = (r === 'thread') === Boolean(deviceId)
                  return (
                    <button key={r} type="button" role="radio" aria-checked={on} onClick={() => pickRoute(r)} className={`flex-1 rounded-full px-4 py-3 text-sm font-semibold transition-colors ${on ? 'bg-flow-white shadow-sm' : 'text-flow-ink/75 hover:text-flow-ink'}`}>{label}</button>
                  )
                })}
              </div>

              {deviceId && (
                <Step n={1} title="Pick your Thread." hint="Same connected workflow. Two ways to carry it.">
                  <div role="radiogroup" aria-label="Device" className="grid gap-4 sm:grid-cols-2">
                    {DEVICES.map((x) => {
                      const on = x.id === deviceId
                      const c = computeQuote({ ...sel, deviceId: x.id }, offer.active)
                      return (
                        <button key={x.id} type="button" role="radio" aria-checked={on} onClick={() => pickDevice(x.id)} className={`rounded-flow-md p-5 text-left ${card(on)}`}>
                          <div className="mb-5 flex h-48 items-center justify-center rounded-flow-sm bg-flow-stone">
                            <img src={x.image} alt={`${x.name}, ${x.form.toLowerCase()}`} width={x.w} height={x.h} loading="lazy" className="h-full w-auto object-contain" />
                          </div>
                          <p className="dsp text-2xl font-bold">{x.name}</p>
                          <p className="mb-2 text-sm font-semibold text-flow-ink/75">{x.form}</p>
                          <p className="mb-4 font-body text-sm leading-6 text-flow-ink/75">{x.blurb}</p>
                          <div className="flex flex-wrap items-center gap-3">
                            <Price now={c.deviceNow} was={c.deviceNow !== x.standalone ? x.standalone : null} />
                            {c.commitSaving > 0 && <Badge>Holiday price · Save {usd(x.standalone - c.deviceNow)}</Badge>}
                          </div>
                        </button>
                      )
                    })}
                  </div>
                  <p className="mt-3 font-body text-sm text-flow-ink/75">Device paid once. A Thread plan is required. Starter is free for the first six months.{PROMO_END_LABEL ? ` Holiday price ends ${PROMO_END_LABEL}.` : ''}</p>
                </Step>
              )}

              {deviceId && (
                <Step n={2} title="Give your conversations a plan." hint="Choose your monthly minutes. Every plan includes 90-day searchable history.">
                  <div role="group" aria-label="Paid Thread plan billing" className="mb-4 flex flex-wrap items-center gap-3">
                    <div className="flex gap-1 rounded-full bg-flow-ink/[0.06] p-1">
                      {[[true, '6 months upfront'], [false, 'Monthly']].map(([v, label]) => (
                        <button key={label} type="button" aria-pressed={enroll === v} onClick={() => setEnroll(v)} className={`rounded-full px-4 py-2 text-sm font-semibold transition-colors ${enroll === v ? 'bg-flow-white shadow-sm' : 'text-flow-ink/75'}`}>{label}</button>
                      ))}
                    </div>
                    <span className="font-body text-xs text-flow-ink/75">{enroll ? 'Save on Plus and Pro' : 'No prepaid commitment'}</span>
                  </div>
                  <div role="radiogroup" aria-label="Thread plan" className="grid gap-4 sm:grid-cols-3">
                    {CAPTURE.map((c) => {
                      const on = captureId === c.id
                      return (
                        <button key={c.id} type="button" role="radio" aria-checked={on} onClick={() => pickCapture(c.id)} className={`flex flex-col items-stretch justify-start rounded-flow-md p-5 text-left ${card(on)}`}>
                          <p className="font-display text-base font-bold">{c.name.replace(' plan', '')}</p>
                          <div className="my-2">
                            {c.price === 0
                              ? <Price now={0} label="$0" />
                              : enroll
                                ? <Price now={c.price * 6} />
                                : <Price now={CHANGE_PRICES.capture[c.id]} suffix="/mo" />}
                          </div>
                          <p className="mb-3 min-h-[2.5rem] font-body text-xs leading-5 text-flow-ink/75">
                            {c.price === 0
                              ? 'for the first 6 months'
                              : enroll ? `for 6 months · ${usd(c.price)}/mo equivalent` : 'per month, billed monthly'}
                          </p>
                          {c.price > 0 && enroll && <p className="mb-3"><Badge>{`Save ${usd((CHANGE_PRICES.capture[c.id] - c.price) * 6)}`}</Badge></p>}
                          <ul className="font-body text-xs leading-5 text-flow-ink/75">
                            <li>✓ {c.minutes}</li>
                            <li>✓ {c.storage} audio storage</li>
                            <li>✓ 1 user</li>
                          </ul>
                          <p className="mt-3 border-t border-flow-ink/10 pt-3 font-body text-xs leading-5 text-flow-ink/75">
                            {c.price === 0 ? `Then ${usd(CHANGE_PRICES.capture[c.id])}/month until cancelled.` : enroll ? `Then ${usd(CHANGE_PRICES.capture[c.id])}/month until cancelled.` : 'Cancel before the next monthly renewal.'}
                          </p>
                        </button>
                      )
                    })}
                  </div>
                  <p className="mt-4 rounded-flow-md bg-flow-stone p-4 font-body text-sm leading-6 text-flow-ink/80">
                    {captureId === 'capture-starter'
                      ? 'Starter is $0 for 6 months, then automatically renews at $19/month. Cancel before renewal to avoid the charge. One-time introductory offer.'
                      : enroll
                        ? `${usd(CAPTURE.find((c) => c.id === captureId).price * 6)} paid today for 6 months of ${CAPTURE.find((c) => c.id === captureId).name.replace(' plan', '')}. Then ${usd(CHANGE_PRICES.capture[captureId])}/month unless you enrol again. Cancel anytime; prepaid service runs to its end. No refund for voluntary cancellation.`
                        : `${usd(CHANGE_PRICES.capture[captureId])}/month for ${CAPTURE.find((c) => c.id === captureId).name.replace(' plan', '')}, starting today. Cancel before your next renewal to stop future charges.`}
                  </p>
                  <details className="mt-4">
                    <summary className="cursor-pointer text-sm font-semibold underline underline-offset-4">Compare what&rsquo;s included</summary>
                    <div className="mt-3 overflow-x-auto rounded-flow-md bg-flow-white">
                      <table className="w-full min-w-[480px] text-left font-body text-sm">
                        <caption className="sr-only">Thread plan comparison</caption>
                        <thead><tr className="bg-flow-stone"><th scope="col" className="px-4 py-3 font-display font-semibold">Feature</th>{CAPTURE.map((c) => <th key={c.id} scope="col" className="px-3 py-3 font-display font-semibold">{c.name.replace(' plan', '')}</th>)}</tr></thead>
                        <tbody>
                          <tr className="border-t border-flow-ink/10"><th scope="row" className="px-4 py-3 font-normal">Monthly minutes</th>{CAPTURE.map((c) => <td key={c.id} className="px-3 py-3">{c.minutes.replace(' minutes a month', '').replace(' transcription minutes', '').replace('Unlimited', 'Unlimited')}</td>)}</tr>
                          <tr className="border-t border-flow-ink/10"><th scope="row" className="px-4 py-3 font-normal">Audio storage</th>{CAPTURE.map((c) => <td key={c.id} className="px-3 py-3">{c.storage}</td>)}</tr>
                          <tr className="border-t border-flow-ink/10"><th scope="row" className="px-4 py-3 font-normal">Searchable history</th>{CAPTURE.map((c) => <td key={c.id} className="px-3 py-3">90 days</td>)}</tr>
                          <tr className="border-t border-flow-ink/10"><th scope="row" className="px-4 py-3 font-normal">Founder OS</th>{CAPTURE.map((c) => <td key={c.id} className="px-3 py-3">Included</td>)}</tr>
                          <tr className="border-t border-flow-ink/10"><th scope="row" className="px-4 py-3 font-normal">Founder OS AI assists</th>{CAPTURE.map((c) => <td key={c.id} className="px-3 py-3">{c.credits} credits/mo</td>)}</tr>
                          <tr className="border-t border-flow-ink/10"><th scope="row" className="px-4 py-3 font-normal">Standard monthly price</th>{CAPTURE.map((c) => <td key={c.id} className="px-3 py-3">{usd(CHANGE_PRICES.capture[c.id])}{c.price === 0 ? ' after intro' : ''}</td>)}</tr>
                        </tbody>
                      </table>
                    </div>
                  </details>
                </Step>
              )}

              <Step n={deviceId ? 3 : 1} title={deviceId ? 'Add a little Spark.' : 'Put Spark to work.'} hint={deviceId ? 'Optional. Turn conversations and goals into your next sales opportunity.' : 'Your AI sales agent. No Thread device or transcription plan needed.'}>
                {SPARK.map((s) => {
                  const on = sparkId === s.id
                  return (
                    <div key={s.id} className={`rounded-flow-md p-5 md:p-6 ${card(on)}`}>
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <p className="font-display text-lg font-bold">{s.name}</p>
                        <Price now={s.price} suffix=" per user/mo" />
                      </div>
                      <p className="mt-2 font-body text-sm leading-6 text-flow-ink">An AI sales agent to research prospects, draft outreach and prepare CRM updates. You approve each step.</p>
                      <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1 font-body text-xs text-flow-ink/75">
                        {['Prospect research', 'Outreach drafts', 'CRM updates'].map((b) => <li key={b}>✓ {b}</li>)}
                      </ul>
                      <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-t border-flow-ink/10 pt-4">
                        {deviceId ? (
                          <label className="inline-flex cursor-pointer items-center gap-3 text-sm font-semibold">
                            <input type="checkbox" checked={on} onChange={(e) => pickSpark(e.target.checked ? s.id : null)} className="h-5 w-5 accent-[#21200b]" />
                            Add Spark Business
                          </label>
                        ) : <span className="text-sm font-semibold">Spark Business selected</span>}
                        {on && (
                          <div className="flex items-center gap-2 text-sm">
                            <span id="spark-users-label">Users</span>
                            <button type="button" aria-label="One fewer user" className="btn-ghost !px-4 !py-2" onClick={() => setSparkUsers(Math.max(1, sparkUsers - 1))}>−</button>
                            <span aria-labelledby="spark-users-label" className="min-w-[2ch] text-center text-lg font-bold">{sparkUsers}</span>
                            <button type="button" aria-label="One more user" className="btn-ghost !px-4 !py-2" onClick={() => setSparkUsers(Math.min(6, sparkUsers + 1))}>+</button>
                          </div>
                        )}
                      </div>
                      {on && q.tooManyUsers && <p className="mt-3 font-body text-sm font-semibold">Spark Business is for 1 to 5 users. For 6 or more, ask us for a Spark Scale quote below.</p>}
                      <details className="mt-4">
                        <summary className="cursor-pointer text-sm font-semibold underline underline-offset-4">250 usage credits per user / month. How do they work?</summary>
                        <p className="mt-2 font-body text-sm leading-6 text-flow-ink/75">Spark uses credits for AI and data. One credit represents $0.20 of usage at list rates. Your seat price includes 250 credits each month; top-ups cost extra. Included credits do not roll over. Purchased credits last 12 months. This allowance is separate from Founder OS AI assists.</p>
                        <p className="mt-2 font-body text-sm leading-6 text-flow-ink/75">Research costs vary by the work requested. Credits do not promise a fixed number of leads, contacts or meetings. Spark is billed monthly and can be cancelled monthly.</p>
                      </details>
                    </div>
                  )
                })}
                <div className="mt-4 rounded-flow-md bg-flow-stone p-5">
                  <p className="font-body text-sm"><span className="font-semibold">Need tailored CRM or operational workflows?</span> Ask about {SPARK_SCALE.name}.</p>
                  {scaleSent ? (
                    <p className="mt-3 font-body text-sm font-semibold">Thanks. We will email you.</p>
                  ) : (
                    <form className="mt-3 flex flex-wrap items-center gap-2" onSubmit={async (e) => { e.preventDefault(); const email = new FormData(e.target).get('email'); try { await requestScaleQuote({ email, users: sparkUsers }); setScaleSent(true) } catch { window.location.href = 'mailto:support@yativerse.ai?subject=Spark%20Scale%20quote' } }}>
                      <input name="email" type="email" required placeholder="you@company.com" aria-label="Your email" className="rounded-flow-md border border-flow-ink/20 px-4 py-2.5 text-sm" />
                      <button className="btn-ghost !px-5 !py-2.5 text-sm" type="submit">Contact sales</button>
                    </form>
                  )}
                </div>
                {q.spark && !q.capture && <p className="mt-3 font-body text-sm text-flow-ink/75">Spark does not include transcription. Choose Start with Thread above if you want Thread recordings transcribed.</p>}
              </Step>

              <div className="flex items-center gap-4 rounded-flow-md bg-flow-lilac p-5">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-flow-ink text-flow-cream"><Check className="h-4 w-4" aria-hidden="true" /></span>
                <div className="font-body text-sm leading-6">
                  <p className="font-semibold">Founder OS comes with your setup.</p>
                  <p>Your workspace for conversations, insights and connected workflows. No separate platform fee while your eligible plan is active.</p>
                </div>
              </div>
            </div>

            <aside ref={summaryRef} className="lg:sticky lg:top-28 lg:self-start" aria-label="Your order">
              <div className="rounded-flow-md bg-flow-white p-6 md:rounded-flow-lg md:p-8">
                <h2 className="dsp text-2xl font-bold">Your yAtIverse<InfoTip title="How to read this">The device price is a holiday price. Plus and Pro are cheaper when you pay for six months up front and move to the month-to-month price after it unless you sign up again. Spark is billed monthly and includes 250 usage credits per user each month.</InfoTip></h2>
                <p className="mb-4 mt-1 font-body text-sm text-flow-ink/75">Your setup, without the guesswork.</p>

                <dl className="font-body text-sm">
                  {q.device && <Row label={`${d.name} · device-only price`} value={usd(d.standalone)} />}
                  {q.commitSaving > 0 && <Row green label="Holiday device saving" value={`−${usd(q.commitSaving)}`} />}
                  {q.bundleSavingHardware > 0 && <Row green label="Bundle saving after rounding · device" value={`−${usd(q.bundleSavingHardware)}`} />}
                  {q.capture && (q.committed && q.prepay > 0
                    ? <Row label={`${q.capture.name} · 6 months, paid today`} value={usd(q.prepay)} />
                    : <Row label={`${q.capture.name} · monthly`} value={q.phases[0].cap === 0 ? 'Free' : usd(q.phases[0].cap)} />)}
                  {q.prepaySaving > 0 && <Row green label="Saving against month to month" value={`−${usd(q.prepaySaving)}`} />}
                  {q.spark && <Row label={`${q.spark.name}${q.users > 1 ? ` × ${q.users} users` : ''} · monthly`} value={usd(q.phases[0].spark)} />}
                  <Row label="Founder OS · included" value="$0" />
                  {q.device && <div className="flex items-baseline justify-between gap-4 border-b border-flow-ink/10 py-2">
                    <dt className="text-flow-ink/75">Shipping (US)</dt>
                    <dd className="font-semibold"><s className="mr-2 text-flow-ink/75"><span className="sr-only">Was </span>{usd(SHIPPING_STANDARD)}</s><span className="rounded-full bg-flow-yellow px-2.5 py-0.5">Free shipping</span></dd>
                  </div>}
                  {q.bundleSavingServices > 0 && <Row green label="Bundle saving after rounding · plans" value={`−${usd(q.bundleSavingServices)}`} />}
                </dl>

                <div className="mt-4 flex items-baseline justify-between border-t border-flow-ink/10 pt-4">
                  <span className="font-semibold">Due today, before tax</span>
                  <span className="dsp text-[2.5rem] font-bold leading-none">{usd(q.firstCharge)}</span>
                </div>
                <p className="mt-1 font-body text-xs text-flow-ink/75">Sales tax is calculated from your shipping address at payment and shown before you pay.</p>

                {q.hasPlan && (
                  <div className="mt-4 border-t border-flow-ink/10 pt-4">
                    <p className="mb-2 text-sm font-semibold">Your ongoing payments</p>
                    <dl className="font-body text-sm">
                      {q.phases.map((p) => <Row key={p.label} label={p.label} value={p.net === 0 && q.prepay > 0 ? 'Prepaid, $0' : `${usd(p.net)}/mo`} />)}
                    </dl>
                    {q.early && <p className="mt-2 font-body text-xs leading-5 text-flow-ink/75">Months 4 to 6 assume honest feedback by day 75. Without it, regular pricing resumes in month 4.</p>}
                    {q.capture && q.committed && (
                      <p className="mt-2 font-body text-xs leading-5 text-flow-ink/75">
                        {q.capture.name}: {usd(q.prepay)} up front for six months ({usd(q.capture.price)}/mo), then {usd(q.threadMonthly)}/mo month to month unless you sign up again. Not refundable if you cancel. Illustrative {q.termMonths}-month total{q.spark ? ' if both plans stay active' : ''}: {usd(q.termTotal)}.
                        {q.spark && 'Spark is billed monthly and can be cancelled any time.'}
                      </p>
                    )}
                  </div>
                )}

                <p className="mt-4 border-t border-flow-ink/10 pt-4 font-body text-xs leading-5 text-flow-ink/75">
                  Prices are in USD and exclude sales tax and shipping. Any tax is worked out from your shipping address and shown before you pay. We ship within the United States.
                </p>

                <button type="button" onClick={onCta} className="btn-primary mt-6 w-full !py-4">
                  {ctaLabel} <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>

                {showNotify && (
                  <div className="mt-5">
                    <WaitlistForm tone="light" where="order-notify" source="order-page" model={q.device ? d.name : 'Spark'} cta="Notify me"
                      note={`We will email you when ${FLAGS.ordersOpen ? 'plans' : 'orders'} open.`}
                      successText={FLAGS.ordersOpen ? 'Done. We will email you when plans open.' : 'Done. We will email you the moment orders open.'} />
                  </div>
                )}
                {mode === 'checkout' && <p className="mt-3 text-center font-body text-xs text-flow-ink/75">Secure payment by Stripe.</p>}
              </div>
            </aside>
          </div>
        </section>

        <section className="px-4 pb-20">
          <div className="mx-auto max-w-3xl">
            <h2 className="dsp t-3 font-bold">A few things to know.</h2>
            <p className="mb-6 mt-2 font-body text-sm text-flow-ink/75">A clearer start, from your first recording to your next renewal.</p>
            <div className="border-t border-flow-ink/10">
              <Faq q="When will my device ship?" a={`${POLICY.deliveryEstimate || 'Ships within 2-3 business days.'} Shipping is free within the US. Shipping time is different from delivery time, and US orders only. Your estimated delivery is confirmed before you pay.`} />
              <Faq q="Can I start without a device?" a="Yes. Choose Spark only to use Spark Business without Thread hardware or a Thread transcription plan. Thread recording features need a Thread device and plan." />
              <Faq q="What happens after the first 6 months?" a="Starter becomes $19/month. Prepaid Plus becomes $29/month, and prepaid Pro becomes $49/month, unless you enrol in another six-month offer. Spark remains a separate monthly subscription. You can cancel online before renewal." />
              <Faq q="What does “90-day history” include?" a="Saved notes, transcripts and summaries stay searchable for 90 days while the plan is active. Raw audio storage has its own GB allowance by plan. Starter and Plus minutes reset monthly with no rollover." />
              <Faq q="Is Founder OS unlimited?" a="Founder OS has no separate platform fee with an eligible active plan. Thread plans include 10 AI assist credits per month. Spark Business has its own 250 usage credits per user each month. Unlimited Pro transcription does not mean unlimited storage or unlimited AI usage." />
              <Faq q="What should I check before buying?" a={<>Confirm device and app compatibility, the recording-consent rules where you and the people you record are, and your subscription terms. Read our <Link to="/returns" className="underline">Returns, Warranty and Cancellation terms</Link>, <Link to="/terms" className="underline">Terms of Service</Link> and <Link to="/privacy-policy" className="underline">Privacy Policy</Link>. Questions? <Link to="/contact" className="underline">Contact yAtIverse</Link>. Only people 18 or older can make purchases.</>} />
            </div>
          </div>
        </section>

        <SiteFooter />
      </div>

      <div className="fixed inset-x-2 bottom-2 z-40 flex items-center justify-between gap-3 rounded-full border border-flow-ink/10 bg-flow-cream/95 py-2 pl-5 pr-2 backdrop-blur lg:hidden">
        <div className="min-w-0">
          <p className="truncate font-body text-xs text-flow-ink/75">{[q.device && d.name, q.capture && q.capture.name, q.spark && q.spark.name].filter(Boolean).join(' + ')}</p>
          <span className="dsp text-xl font-bold">{usd(q.firstCharge)} <span className="text-xs font-normal text-flow-ink/75">due today, before tax</span></span>
        </div>
        <button type="button" onClick={onCta} className="btn-primary flex-shrink-0 !px-5 !py-3 text-sm">
          {mode === 'checkout' ? 'Review order' : 'Notify me'}
        </button>
      </div>

      <ExitIntent blocked={showNotify} />
    </>
  )
}

function Row({ label, value, green, was }) {
  return (
    <div className={`flex items-baseline justify-between gap-4 border-b border-flow-ink/10 py-2 ${green ? 'text-flow-success' : ''}`}>
      <dt className={green ? '' : 'text-flow-ink/75'}>{label}</dt>
      <dd className={green ? 'font-semibold' : 'font-semibold text-flow-ink'}>{was != null && <s className="mr-2 font-normal text-flow-ink/75"><span className="sr-only">Was </span>{usd(was)}</s>}{value}</dd>
    </div>
  )
}
