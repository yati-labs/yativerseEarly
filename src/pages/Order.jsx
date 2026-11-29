import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Check, Eye, Minus, Lock, ShieldCheck, Truck, ChevronDown, ArrowRight } from 'lucide-react'
import { SiteHeader, SiteFooter } from '../components/flow/SiteChrome'
import useFlowTheme from '../components/flow/useFlowTheme'
import SEO from '../components/SEO'
import WaitlistForm from '../components/WaitlistForm'
import ExitIntent from '../components/ExitIntent'
import { fadeUp } from '../lib/motion'
import { track } from '../lib/tracking'
import { getOfferStatus } from '../lib/offers'
import { ctaMode, startCheckout } from '../lib/orderFlow'
import { ACCESS_ROWS, CAPTURE, DEVICES, FLAGS, FOUNDER_OS_VALUE, LAUNCH_LABEL, POLICY, SHIPPING_STANDARD, SPARK, SPARK_SCALE, computeQuote, usd } from '../lib/catalog'

// Selectable option cards: white on cream; the chosen one turns yellow (the palette's active state).
const card = (sel) => `border-2 transition-colors ${sel ? 'border-flow-ink bg-flow-yellow' : 'border-transparent bg-flow-white hover:border-flow-ink/20'}`

const WHY = [
  { t: 'Record without typing', d: 'Thread records and transcribes the conversations that matter, so you stay in them instead of taking notes.' },
  { t: 'Know what happens next', d: 'Your Thread plan turns audio into usable notes. Spark helps find the next opportunity. Founder OS connects the work.' },
  { t: 'You stay in control', d: 'Nothing is sent until you approve it. Connects with Gmail, Google Calendar, Slack and HubSpot.' },
]

function Price({ now, was, suffix = '', label }) {
  return (
    <span className="inline-flex flex-wrap items-baseline gap-x-2">
      {was != null && was !== now && <s className="text-sm text-flow-ink/75" aria-label={`was ${usd(was)}`}>{usd(was)}</s>}
      <span className="dsp text-[1.75rem] font-bold text-flow-ink">{label || usd(now)}{suffix}</span>
    </span>
  )
}
const Badge = ({ children }) => <span className="rounded-full bg-flow-ink px-2.5 py-1 text-xs font-semibold text-flow-cream">{children}</span>

function Cell({ v }) {
  if (v === true) return <><span className="mx-auto flex h-6 w-6 items-center justify-center rounded-full bg-flow-ink text-flow-cream"><Check className="h-3.5 w-3.5" aria-hidden="true" /></span><span className="sr-only">Included</span></>
  if (v === 'preview') return <><Eye className="mx-auto h-5 w-5 text-flow-ink/75" aria-hidden="true" /><span className="sr-only">Preview only</span></>
  return <><Minus className="mx-auto h-5 w-5 text-flow-ink/40" aria-hidden="true" /><span className="sr-only">Not included</span></>
}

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
  const [deviceId, setDeviceId] = useState('thread-one')
  const [captureId, setCaptureId] = useState(null)
  const [sparkId, setSparkId] = useState(null)
  const [offer, setOffer] = useState({ active: false })
  const [showNotify, setShowNotify] = useState(false)
  const summaryRef = useRef(null)

  useEffect(() => { track('order_view'); getOfferStatus().then(setOffer) }, [])

  // Choosing a Thread plan is the six-month autopay enrollment that unlocks the committed device price.
  const sel = { deviceId, commitment: captureId ? '6' : 'none', captureId, sparkId }
  const q = useMemo(() => computeQuote(sel, offer.active), [deviceId, captureId, sparkId, offer.active]) // eslint-disable-line react-hooks/exhaustive-deps
  const mode = ctaMode(q.hasPlan)
  const d = q.device || DEVICES[0] // used only for copy that needs a device name

  function touch(next) { setShowNotify(false); track('order_select', next) }
  function pickDevice(id) {
    setDeviceId(id)
    if (!id) setCaptureId(null) // a Thread plan needs a Thread device
    touch({ device: id || 'none' })
  }
  function pickCapture(id) { setCaptureId(id); touch({ device: deviceId, capture: id || '' }) }
  function pickSpark(id) { setSparkId(id); touch({ device: deviceId, spark: id || '' }) }

  function onCta() {
    if (mode === 'checkout') startCheckout(q.selection, navigate)
    else { setShowNotify(true); summaryRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' }) }
  }

  const ctaLabel = mode === 'checkout'
    ? `Continue · ${usd(q.firstCharge)} today`
    : (FLAGS.ordersOpen ? 'Get notified when plans open' : 'Notify me when orders open')
  const levelLabel = !q.hasPlan ? 'Basic: record, transcribe, connect your tools' : q.spark ? 'Full, plus the Spark sales agent' : 'Full: insights and meeting prep'

  return (
    <>
      <SEO title="Order Thread One and Thread Max" description="Choose Thread One or Thread Max, pick a Starter, Plus or Pro plan, and add Spark if you want it. Ships within the US. Prices in USD before tax." path="/order" noindex={!FLAGS.ordersOpen} />
      <div className="min-h-screen bg-flow-cream pb-24 text-flow-ink lg:pb-0">
        <SiteHeader />

        <section className="px-4 pb-10 pt-10 md:pt-16">
          <div className="mx-auto max-w-6xl">
            <motion.div {...fadeUp(0)}>
              <span className="pill mb-6 !bg-flow-yellow">
                {FLAGS.ordersOpen ? 'Orders are open' : `Orders open ${LAUNCH_LABEL}`}
              </span>
              <h1 className="dsp t-1 max-w-5xl font-bold">
                Start with what you need. <span className="text-flow-ink/75">Grow into what&rsquo;s next.</span>
              </h1>
              <p className="mt-6 max-w-2xl font-body text-lg leading-relaxed text-flow-ink/75 md:text-xl">
                Thread captures the conversation and turns audio into usable notes. Spark helps find the next opportunity. Founder OS connects the work, and it is included.
              </p>
              <div className="mt-8 max-w-2xl rounded-flow-md bg-flow-lilac p-6 font-body text-sm leading-6 text-flow-ink">
                <span className="dsp mb-1 block text-xl font-bold">Founder OS is included. +$0/mo.</span>{' '}
                Your workspace for captured conversations, insights and connected agent workflows. Estimated value ${FOUNDER_OS_VALUE}/month, included at no extra charge while an eligible paid plan is active. This is an estimated benefit value, not a former selling price.
              </div>
              <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2 font-body text-sm font-medium">
                <li className="inline-flex items-center gap-2"><Truck className="h-4 w-4" aria-hidden="true" /> Ships within the US</li>
                <li className="inline-flex items-center gap-2"><ShieldCheck className="h-4 w-4" aria-hidden="true" /> You approve before anything is sent</li>
                <li className="inline-flex items-center gap-2"><Lock className="h-4 w-4" aria-hidden="true" /> Prices in USD, tax shown before you pay</li>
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
            <div className="space-y-16">
              <Step n={1} title="Pick your Thread">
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
                          {c.commitSaving > 0 && <Badge>Save {usd(x.standalone - c.deviceNow)}</Badge>}
                        </div>
                      </button>
                    )
                  })}
                </div>
                <button type="button" role="radio" aria-checked={!deviceId} onClick={() => pickDevice('')} className={`mt-4 w-full rounded-flow-md p-5 text-left ${card(!deviceId)}`}>
                  <p className="text-base font-bold">No device: Spark only</p>
                  <p className="mt-1 font-body text-sm leading-6 text-flow-ink/75">Start building your pipeline without hardware. Add a Thread device and a plan later; your Spark introductory prices keep their original dates.</p>
                </button>
              </Step>

              <Step n={2} title="Choose a Thread plan" hint={`Limited-time enrollment: a six-month minimum with autopay, and your enrolled rate continues month to month after that. Enrolling lowers the device to ${usd(d.committed)} (Thread One) or ${usd(DEVICES[1].committed)} (Thread Max). Skip it and you still get Basic Founder OS with the device.`}>
                {!deviceId ? (
                  <p className="rounded-flow-md bg-flow-stone p-5 font-body text-sm">Thread plans work with a Thread device. Choose Thread One or Thread Max in step 1 to see them.</p>
                ) : (
                  <div role="radiogroup" aria-label="Thread plan" className="grid gap-4 sm:grid-cols-4">
                    <button type="button" role="radio" aria-checked={!captureId} onClick={() => pickCapture(null)} className={`rounded-flow-md p-5 text-left ${card(!captureId)}`}>
                      <p className="font-display text-base font-bold">No plan</p>
                      <p className="mt-2 font-body text-xs leading-5 text-flow-ink/75">Device only at {usd(d.standalone)} / {usd(DEVICES[1].standalone)}. You can add a plan from your dashboard later at the regular device price.</p>
                    </button>
                    {CAPTURE.map((c) => {
                      const on = captureId === c.id
                      return (
                        <button key={c.id} type="button" role="radio" aria-checked={on} onClick={() => pickCapture(c.id)} className={`rounded-flow-md p-5 text-left ${card(on)}`}>
                          <p className="font-display text-base font-bold">{c.name}</p>
                          <div className="my-2">
                            {c.price === 0
                              ? <Price now={0} label="FREE" suffix="/mo" was={FLAGS.showReferencePrices ? c.reference : null} />
                              : <Price now={c.price} suffix="/mo" was={FLAGS.showReferencePrices ? c.reference : null} />}
                          </div>
                          <ul className="font-body text-xs leading-5 text-flow-ink/75">
                            <li>{c.minutes}</li>
                            <li>90-day searchable history</li>
                            <li>1 user, {c.storage} storage</li>
                          </ul>
                        </button>
                      )
                    })}
                  </div>
                )}
                {captureId && (
                  <p className="mt-4 font-body text-sm leading-6 text-flow-ink/75">
                    Six-month autopay enrollment. {CAPTURE.find((c) => c.id === captureId).price === 0 ? 'Starter stays $0 a month and you can cancel it any time.' : 'If you cancel before the six months end, the remaining months stay payable.'} Thread plan prices are not part of the extra bundle discount.
                  </p>
                )}
              </Step>

              <Step n={3} title="Add Spark to find your next customers" hint="Spark researches companies and contacts from your goals or conversations, drafts outreach and prepares CRM updates, and you approve each step. No guarantee of contact availability, meetings or sales. Spark is billed monthly and can be cancelled monthly.">
                <div role="radiogroup" aria-label="Spark plan" className={`grid gap-4 ${SPARK.length === 2 ? "sm:grid-cols-3" : "sm:grid-cols-4"}`}>
                  <button type="button" role="radio" aria-checked={!sparkId} onClick={() => pickSpark(null)} className={`rounded-flow-md p-5 text-left ${card(!sparkId)}`}>
                    <p className="font-display text-base font-bold">No Spark</p>
                    <p className="mt-2 font-body text-xs leading-5 text-flow-ink/75">Add the sales agent any time from your dashboard.</p>
                  </button>
                  {SPARK.map((s) => {
                    const on = sparkId === s.id
                    return (
                      <button key={s.id} type="button" role="radio" aria-checked={on} onClick={() => pickSpark(s.id)} className={`rounded-flow-md p-5 text-left ${card(on)}`}>
                        <p className="font-display text-base font-bold">{s.name}</p>
                        <div className="my-2">{offer.active ? <Price now={s.intro} was={s.price} suffix="/mo" /> : <Price now={s.price} suffix="/mo" />}</div>
                        <ul className="font-body text-xs leading-5 text-flow-ink/75">
                          <li>{s.prospects} researched prospects a month</li>
                          <li>{s.actions} agent actions a month</li>
                          <li>{s.users === '1' ? '1 user' : `${s.users} users`}, {s.storage} storage</li>
                        </ul>
                      </button>
                    )
                  })}
                </div>
                <div className="mt-4 rounded-flow-md bg-flow-stone p-6">
                  <p className="text-base font-bold">{SPARK_SCALE.name} <span className="font-body text-sm font-normal text-flow-ink/75">· by quote</span></p>
                  <p className="dsp mt-1 text-2xl font-bold">{usd(SPARK_SCALE.pricePerLine)} <span className="font-body text-sm font-normal text-flow-ink/75">per independent line per month, {SPARK_SCALE.minLines} to {SPARK_SCALE.maxLines} lines</span></p>
                  <p className="mt-2 font-body text-sm leading-6 text-flow-ink/75">Give every user their own AI sales agent. Each line has {SPARK_SCALE.prospects} prospects and {SPARK_SCALE.actions} agent actions a month, with its own data, usage and integrations. There is no shared workspace and no pooled allowance. More than {SPARK_SCALE.maxLines} lines: contact Enterprise Sales.</p>
                  <a href="mailto:support@yativerse.ai?subject=Spark%20Scale%20quote&body=How%20many%20lines%20do%20you%20need%3F" className="btn-ghost mt-4 !px-5 !py-2.5 text-sm">Request a Scale quote</a>
                </div>
                {q.spark && !q.capture && <p className="mt-3 font-body text-sm text-flow-ink/75">Spark does not include transcription. Add a Thread plan in step 2 if you want Thread recordings transcribed.</p>}
                {q.committed && !q.spark && q.capture && <p className="mt-3 inline-flex rounded-full bg-flow-yellow px-4 py-2 font-body text-sm font-semibold">Add Spark and get an extra 10% off your device and Spark, rounded up to whole dollars.</p>}
                {offer.active && (
                  <div className="mt-4 rounded-flow-md bg-flow-lilac p-5 font-body text-sm leading-6 text-flow-ink">
                    <p className="font-semibold text-flow-ink">First 100 early signups: introductory Spark prices</p>
                    <p>Introductory price for months 1 to 3. Honest private feedback by day 75 unlocks the feedback price for months 4 to 6; without it, regular pricing resumes in month 4. Everyone moves to regular pricing in month 7. Applies to Spark only, not the device or Thread plans, and stacks with the full-bundle saving.
                      {offer.remaining != null && <> Places left: {offer.remaining}.</>}
                      {offer.endsAt && <> Offer ends {new Date(offer.endsAt).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}.</>}</p>
                  </div>
                )}
              </Step>

              <div>
                <h2 className="dsp mb-2 text-[1.75rem] font-bold md:text-[2rem]">What each level includes</h2>
                <p className="mb-4 font-body text-sm text-flow-ink/75">Founder OS is never an extra charge. Every device includes Basic. Any Thread plan, including free Starter, or any Spark plan makes it full.</p>
                <div className="overflow-x-auto rounded-flow-md bg-flow-white">
                  <table className="w-full min-w-[560px] text-left font-body text-sm">
                    <thead>
                      <tr className="bg-flow-stone text-flow-ink">
                        <th scope="col" className="px-4 py-3 font-display font-semibold">Feature</th>
                        <th scope="col" className="px-3 py-3 text-center font-display font-semibold">Device only<br /><span className="text-xs font-normal text-flow-ink/75">Basic</span></th>
                        <th scope="col" className="px-3 py-3 text-center font-display font-semibold">With a Thread plan<br /><span className="text-xs font-normal text-flow-ink/75">Full</span></th>
                        <th scope="col" className="px-3 py-3 text-center font-display font-semibold">With Spark<br /><span className="text-xs font-normal text-flow-ink/75">Full + Spark</span></th>
                      </tr>
                    </thead>
                    <tbody>
                      {ACCESS_ROWS.map((r) => (
                        <tr key={r.label} className="border-t border-flow-ink/10">
                          <th scope="row" className="px-4 py-3 font-normal text-flow-ink">{r.label}</th>
                          <td className="px-3 py-3"><Cell v={r.basic} /></td>
                          <td className="px-3 py-3"><Cell v={r.full} /></td>
                          <td className="px-3 py-3"><Cell v={r.spark} /></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                {POLICY.basicLimitNote && <p className="mt-2 font-body text-xs text-flow-ink/75">{POLICY.basicLimitNote}</p>}

                <div className="mt-6 rounded-flow-md bg-flow-white p-6">
                  <p className="mb-1 text-base font-semibold">What you unlock with a plan</p>
                  <p className="mb-4 font-body text-xs text-flow-ink/75">Illustrative demo data, not a real account.</p>
                  <div className="relative">
                    <div aria-hidden="true" className="grid gap-3 sm:grid-cols-2" style={{ filter: 'blur(3px)' }}>
                      <div className="rounded-flow-sm bg-flow-stone p-4"><p className="text-xs font-semibold text-flow-ink/75">Insight</p><p className="mt-1 font-body text-sm">3 follow-ups are waiting on a reply from last week.</p></div>
                      <div className="rounded-flow-sm bg-flow-stone p-4"><p className="text-xs font-semibold text-flow-ink/75">Meeting prep, 2:00 pm</p><p className="mt-1 font-body text-sm">Last conversation, open items and suggested questions.</p></div>
                    </div>
                    <div className="absolute inset-0 flex items-center justify-center">
                      <span className="inline-flex items-center gap-2 rounded-full bg-flow-ink px-4 py-2 font-body text-sm font-medium text-flow-cream"><Lock className="h-4 w-4" aria-hidden="true" /> Included with any Thread plan or Spark</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <aside ref={summaryRef} className="lg:sticky lg:top-28 lg:self-start" aria-label="Your order">
              <div className="rounded-flow-md bg-flow-white p-6 md:rounded-flow-lg md:p-8">
                {q.bundle && <p className="pill mb-3 !bg-flow-yellow">Full bundle · 10% applied, prices rounded up</p>}
                <h2 className="dsp mb-4 text-2xl font-bold">Your setup</h2>

                <dl className="font-body text-sm">
                  {q.device && <Row label={`${d.name} · device-only price`} value={usd(d.standalone)} />}
                  {q.commitSaving > 0 && <Row green label="Six-month enrollment device saving" value={`−${usd(q.commitSaving)}`} />}
                  {q.bundleSavingHardware > 0 && <Row green label="Bundle saving after rounding · device" value={`−${usd(q.bundleSavingHardware)}`} />}
                  {q.capture && <Row label={`${q.capture.name} · monthly`} value={q.capture.price === 0 ? 'Free' : usd(q.capture.price)} />}
                  {q.spark && <Row label={`${q.spark.name} · first month`} value={usd(q.early ? q.spark.intro : q.spark.price)} />}
                  <Row label="Founder OS · included" value="$0" />
                  {q.device && <div className="flex items-baseline justify-between gap-4 border-b border-flow-ink/10 py-2">
                    <dt className="text-flow-ink/75">Shipping (US)</dt>
                    <dd className="font-semibold"><s className="mr-2 text-flow-ink/75"><span className="sr-only">Was </span>{usd(SHIPPING_STANDARD)}</s><span className="rounded-full bg-flow-yellow px-2.5 py-0.5">Free shipping</span></dd>
                  </div>}
                  {q.bundleSavingServices > 0 && <Row green label="Bundle saving after rounding · plans" value={`−${usd(q.bundleSavingServices)}`} />}
                </dl>

                <div className="mt-4 flex items-baseline justify-between border-t border-flow-ink/10 pt-4">
                  <span className="font-semibold">First charge*</span>
                  <span className="dsp text-[2.5rem] font-bold leading-none">{usd(q.firstCharge)}</span>
                </div>
                <p className="mt-1 font-body text-xs text-flow-ink/75">*Before sales tax, which is calculated from your shipping address at payment. One-time device plus first month of service, if charged together. Device payment and monthly plans are separate.</p>

                {q.hasPlan && (
                  <div className="mt-4 border-t border-flow-ink/10 pt-4">
                    <p className="mb-2 text-sm font-semibold">Monthly after that</p>
                    <dl className="font-body text-sm">
                      {q.phases.map((p) => <Row key={p.label} label={p.label} value={`${usd(p.net)}/mo`} />)}
                    </dl>
                    {q.early && <p className="mt-2 font-body text-xs leading-5 text-flow-ink/75">Months 4 to 6 assume honest feedback by day 75. Without it, regular pricing resumes in month 4.</p>}
                    {q.capture && q.committed && (
                      <p className="mt-2 font-body text-xs leading-5 text-flow-ink/75">
                        {q.capture.name}: six-month autopay enrollment, then the same price month to month. Illustrative {q.termMonths}-month total{q.spark ? ' if both plans stay active' : ''}: {usd(q.termTotal)}.
                        {q.spark && ' Spark stays monthly. If Spark or your Thread plan ends, the extra 10% on Spark ends from the next month.'}
                      </p>
                    )}
                  </div>
                )}

                <p className="mt-4 font-body text-sm text-flow-ink/75"><span className="font-semibold text-flow-ink">Founder OS level:</span> {levelLabel}</p>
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

        <section className="px-4 pb-16">
          <div className="mx-auto max-w-6xl">
            <h2 className="dsp t-3 mb-8 font-bold">Why founders pick Thread.</h2>
            <div className="grid gap-4 md:grid-cols-3">
              {WHY.map((w) => (
                <div key={w.t} className="card p-7">
                  <p className="dsp mb-3 text-2xl font-bold leading-tight">{w.t}</p>
                  <p className="font-body text-sm leading-6 text-flow-ink/75">{w.d}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="px-4 pb-20">
          <div className="mx-auto max-w-3xl">
            <h2 className="dsp t-3 mb-6 font-bold">Before you buy.</h2>
            <div className="border-t border-flow-ink/10">
              <Faq q="What do I get with a device only?" a="Basic Founder OS: record and transcribe your conversations, and connect Gmail, Calendar, Slack and HubSpot. Insights and meeting prep show as previews until you add a plan." />
              <Faq q="Is Founder OS an extra cost?" a={`No. Founder OS is included, with an estimated value of $${FOUNDER_OS_VALUE} a month. A device alone gives you Basic. Any paid plan makes it full, with insights and meeting prep.`} />
              <Faq q="What is the full bundle?" a="A Thread device with a six-month Thread plan enrollment and a Spark plan. You get an extra 10% off the device and off Spark, each rounded up to the next whole dollar, so the real saving is slightly under 10%. Thread plan prices are not discounted further. Excludes tax, shipping and top-ups." />
              <Faq q="What does the six-month enrollment mean?" a={`Choosing a Starter, Plus or Pro plan enrolls you for at least six months with autopay, and your enrolled price continues month to month after that. It also lowers the device price (${usd(DEVICES[0].standalone - DEVICES[0].committed)} less). Starter is $0 a month and can be cancelled any time. If you cancel a paid Plus or Pro plan early, the remaining months stay payable.${POLICY.cancellation ? ' ' + POLICY.cancellation : ' Full terms are shown before you pay.'}`} />
              <Faq q="What does 90-day searchable history mean?" a="Every Thread plan keeps your saved notes, transcripts and summaries searchable for 90 days while the plan is active. Raw audio storage has separate allowances. How export and deletion work when you cancel is in the Returns and Cancellation terms." />
              <Faq q="Can I add a plan later?" a="Yes, any time from your dashboard. The committed device price and the bundle saving apply only to what you choose when you order. There is no retroactive hardware refund." />
              <Faq q="Do minutes carry over?" a="Starter and Plus minutes reset each monthly cycle with no rollover. Pro has unlimited transcription minutes; storage and other AI usage are separate. Buying a second device does not add another minute allowance." />
              <Faq q="Is Founder OS AI unlimited?" a="No. Founder OS is included, but AI assistance has a monthly allowance that depends on your plan (10 assist credits with a Thread plan, 100 with Spark Starter, 200 with Spark Growth). We show the cost of bigger tasks before they run, and you can warn-and-pause rather than be charged by surprise." />
              <Faq q="What does Spark do?" a="Spark researches companies and contacts from your business goals or conversations, prepares personalized outreach and approved HubSpot updates, and you approve each step. We cannot guarantee contact availability, meetings or sales." />
              <Faq q="Shipping, tax and prices" a={`We ship within the United States only. Prices are in USD and exclude sales tax and shipping; tax is calculated from your shipping address and shown before you pay.${POLICY.deliveryEstimate ? ' ' + POLICY.deliveryEstimate : ' Delivery estimates are confirmed at checkout.'}`} />
              <Faq q="Recording and consent" a="Laws on recording conversations vary by place. Tell people before you record and get their consent where the law requires it." />
              <Faq q="What happens to my data?" a={<>See how we collect, use and protect information in our <Link to="/privacy-policy" className="underline">Privacy Policy</Link>.</>} />
              <Faq q="Returns, warranty and cancellation" a={<>Read the <Link to="/returns" className="underline">Returns, Warranty and Cancellation terms</Link> before you buy.</>} />
              {POLICY.returns && <Faq q="Returns" a={POLICY.returns} />}
              {POLICY.warranty && <Faq q="Warranty" a={POLICY.warranty} />}
            </div>
          </div>
        </section>

        <SiteFooter />
      </div>

      <div className="fixed inset-x-2 bottom-2 z-40 flex items-center justify-between gap-3 rounded-full border border-flow-ink/10 bg-flow-cream/95 py-2 pl-5 pr-2 backdrop-blur lg:hidden">
        <div className="min-w-0">
          <p className="truncate font-body text-xs text-flow-ink/75">{[q.device && d.name, q.capture && q.capture.name, q.spark && q.spark.name].filter(Boolean).join(' + ')}</p>
          <span className="dsp text-xl font-bold">{usd(q.firstCharge)} <span className="text-xs font-normal text-flow-ink/75">first charge</span></span>
        </div>
        <button type="button" onClick={onCta} className="btn-primary flex-shrink-0 !px-5 !py-3 text-sm">
          {mode === 'checkout' ? 'Continue' : 'Notify me'}
        </button>
      </div>

      <ExitIntent blocked={showNotify} />
    </>
  )
}

function Row({ label, value, green }) {
  return (
    <div className={`flex items-baseline justify-between gap-4 border-b border-flow-ink/10 py-2 ${green ? 'text-flow-success' : ''}`}>
      <dt className={green ? '' : 'text-flow-ink/75'}>{label}</dt>
      <dd className={green ? 'font-semibold' : 'font-semibold text-flow-ink'}>{value}</dd>
    </div>
  )
}
