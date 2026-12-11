import { useEffect, useMemo, useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { EmbeddedCheckout, EmbeddedCheckoutProvider } from '@stripe/react-stripe-js'
import { Lock } from 'lucide-react'
import FlowShell from '../components/flow/FlowShell'
import SEO from '../components/SEO'
import { getStripe } from '../lib/stripe'
import { getStoredEmail } from '../lib/api'
import { createOrderCheckout } from '../lib/orderApi'
import { loadSelection } from '../lib/orderFlow'
import { TERMS_VERSION } from './Terms'
import { track } from '../lib/tracking'
import LeaveGuard from '../components/LeaveGuard'
import { FLAGS, SHIPPING_STANDARD, computeQuote, usd } from '../lib/catalog'

const GOLD = '#21200b'

function phaseLabel(p, i, all) {
  const next = all[i + 1]
  if (!next) return p.fromMonth === 1 ? 'Every month' : `Month ${p.fromMonth} onward`
  return p.fromMonth === next.fromMonth - 1 ? `Month ${p.fromMonth}` : `Months ${p.fromMonth}–${next.fromMonth - 1}`
}

/** Normalizes the server quote (or the local preview) into what the summary shows. */
function view(q) {
  return {
    deviceName: q.deviceName || q.device?.name || '',
    deviceStandalone: q.deviceStandalone,
    deviceNow: q.deviceNow,
    commitSaving: q.commitSaving,
    bundleSavingDevice: q.bundleSavingDevice ?? q.bundleSavingHardware ?? 0,
    bundleSavingPlans: q.bundleSavingPlans ?? q.bundleSavingServices ?? 0,
    firstCharge: q.firstCharge,
    firstServices: q.firstServices,
    phases: (q.phases || []).map((p) => ({ fromMonth: p.fromMonth ?? p.from, net: p.net })),
    termMonths: q.termMonths,
    termTotal: q.termTotal,
    committed: q.committed ?? false,
    threadMonthly: q.threadMonthly ?? 0,
    prepay: q.prepay ?? 0,
    captureName: q.capture?.name || '',
    hasPlan: q.hasPlan ?? (q.phases || []).some((p) => (p.net ?? 0) > 0),
    early: q.early,
    bundle: q.bundle,
  }
}

export default function Checkout() {
  const selection = useMemo(() => loadSelection(), [])
  const [email, setEmail] = useState(getStoredEmail() || '')
  const [consent, setConsent] = useState(false)
  // Terms 3.3: the adult buyer confirms they are 18 or older; for a user aged 13 to 17 a parent or guardian also gives their name and approval.
  const [ageOk, setAgeOk] = useState(false)
  const [teen, setTeen] = useState(false)
  const [guardianName, setGuardianName] = useState('')
  const [guardianOk, setGuardianOk] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [session, setSession] = useState(null) // { clientSecret, quote }
  const [paid, setPaid] = useState(false) // payment finished: never ask people to stay
  const stripePromise = useMemo(() => getStripe(), [])

  const local = useMemo(() => (selection ? computeQuote(selection, false) : null), [selection])
  const hasPlan = Boolean(local && local.hasPlan)
  const allowed = FLAGS.ordersOpen && (!hasPlan || FLAGS.planCheckout)

  useEffect(() => { if (selection && allowed) track('order_checkout_view') }, [selection, allowed])

  if (!selection || !local || !allowed) return <Navigate to="/order" replace />

  const q = view(session ? session.quote : local)
  const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())

  async function start(e) {
    e.preventDefault()
    setError('')
    if (!emailOk) { setError('Please enter a valid email address.'); return }
    if (!ageOk) { setError('Please confirm you are 18 or older to make this purchase.'); return }
    if (teen && guardianName.trim().length < 2) { setError('Please enter the full name of the parent or guardian.'); return }
    if (teen && !guardianOk) { setError('Please confirm the parent or guardian approval to continue.'); return }
    if (hasPlan && !consent) { setError('Please confirm the plan terms to continue.'); return }
    if (!stripePromise) { setError('Payment is not available right now. Please try again later or email support@yativerse.ai.'); return }
    setBusy(true)
    try {
      const res = await createOrderCheckout({ email: email.trim(), selection, consent, age: { ageConfirmed: ageOk, teenUser: teen, guardianName: teen ? guardianName.trim() : '', guardianConfirmed: teen && guardianOk, termsVersion: TERMS_VERSION } })
      track('order_payment_started', { device: selection.deviceId })
      setSession(res)
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <SEO title="Checkout" description="Secure checkout for your Thread device." path="/checkout" noindex />
      <LeaveGuard active={!paid && (Boolean(session) || (email.trim().length > 3 && (consent || ageOk)))}>
        <p>Your payment is not finished and nothing has been charged. Your setup is saved on this device, so you can come back, but we only hold your order for a short time while you pay.</p>
        <p className="mt-2">Need help or have a question first? Email support@yativerse.ai.</p>
      </LeaveGuard>
      <FlowShell cta={{ label: "Check out", to: "/checkout" }}>
        <main className="px-4 pb-20 pt-10 md:pt-16">
          <div className="mx-auto grid max-w-5xl gap-10 lg:grid-cols-[1fr_380px]">
            <section aria-labelledby="pay-title">
              <h1 id="pay-title" className="mb-2 font-display text-3xl font-bold">{session ? 'Payment' : 'Checkout'}</h1>
              <p className="mb-6 font-body text-sm text-[#21200b]/65">
                <Link to="/order" className="underline" data-leave-guard-ignore>Change your setup</Link>
              </p>

              {!session && (
                <form onSubmit={start} className="space-y-5" noValidate>
                  <div>
                    <label htmlFor="co-email" className="mb-1 block font-body text-sm text-[#21200b]/80">Email for your order and account</label>
                    <input id="co-email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)}
                      className="w-full rounded-xl border border-[#21200b]/15 bg-white px-4 py-3 font-body text-[#21200b] placeholder-[#21200b]/40 focus:border-[#21200b] focus:outline-none"
                      placeholder="you@company.com" aria-invalid={Boolean(error) && !emailOk} />
                    <p className="mt-1 font-body text-xs text-[#21200b]/55">Use the same email when you sign in so your plan and device are linked to your account. Shipping address (for devices) and card are on the next step.</p>
                  </div>

                  <fieldset className="space-y-3 rounded-2xl border border-[#21200b]/10 bg-white p-4 font-body text-sm leading-6 text-[#21200b]/80">
                    <legend className="px-1 font-semibold text-[#21200b]">Are you above 18 years to make this transaction?</legend>
                    <label className="flex items-start gap-3">
                      <input type="checkbox" checked={ageOk} onChange={(e) => setAgeOk(e.target.checked)} className="mt-1 h-4 w-4 flex-shrink-0 accent-[#21200b]" />
                      <span>Yes, I am 18 or older and I am making this purchase myself. Only an adult can pay or authorize recurring charges (see section 3 of our <Link to="/terms" className="underline" target="_blank" data-leave-guard-ignore>Terms</Link>).</span>
                    </label>
                    <label className="flex items-start gap-3">
                      <input type="checkbox" checked={teen} onChange={(e) => setTeen(e.target.checked)} className="mt-1 h-4 w-4 flex-shrink-0 accent-[#21200b]" />
                      <span>I am buying this for a user aged 13 to 17.</span>
                    </label>
                    {teen && (
                      <div className="space-y-3 border-t border-[#21200b]/10 pt-3">
                        <div>
                          <label htmlFor="co-guardian" className="mb-1 block font-semibold text-[#21200b]">Name of Parent or Guardian</label>
                          <input id="co-guardian" type="text" autoComplete="name" value={guardianName} onChange={(e) => setGuardianName(e.target.value)} maxLength={120}
                            className="w-full rounded-xl border border-[#21200b]/15 bg-white px-4 py-3 text-[#21200b] focus:border-[#21200b] focus:outline-none" />
                        </div>
                        <label className="flex items-start gap-3">
                          <input type="checkbox" checked={guardianOk} onChange={(e) => setGuardianOk(e.target.checked)} className="mt-1 h-4 w-4 flex-shrink-0 accent-[#21200b]" />
                          <span>I am the parent or legal guardian of the identified user aged 13–17. I authorize the permitted use described in section 3 of the Terms, accept the Terms as the adult account owner, and personally approve the transaction shown.</span>
                        </label>
                      </div>
                    )}
                  </fieldset>

                  {hasPlan && (
                    <label className="flex items-start gap-3 rounded-2xl border border-[#21200b]/10 bg-white p-4 font-body text-sm leading-6 text-[#21200b]/80">
                      <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-1 h-4 w-4 flex-shrink-0 accent-[#21200b]" />
                      <span>
                        I agree to pay {usd(q.firstCharge)} today{q.deviceName ? `: ${usd(q.deviceNow)} for my ${q.deviceName}` : ''}{q.prepay > 0 ? `${q.deviceName ? ', ' : ': '}${usd(q.prepay)} for six months of my ${q.captureName || 'Thread plan'} paid up front` : ''}{q.firstServices > 0 ? `${q.deviceName || q.prepay > 0 ? ' and ' : ': '}${usd(q.firstServices)} for my first month of Spark` : ''}.
                        {q.captureName === 'Starter plan' ? ` My Starter plan is free for six months. After that it is ${usd(q.threadMonthly)} a month on my card until I cancel or upgrade, and the free six months are a one-time offer.` : q.committed ? ` After the six months my Thread plan continues month to month at ${usd(q.threadMonthly)} until I cancel, unless I sign up again.` : ' My plan is billed monthly until I cancel.'}
                        {' '}Prices change on the dates shown in the order summary. I can cancel online any time in my dashboard. {q.prepay > 0 ? 'The six prepaid months are not refundable if I cancel, and my Thread plan keeps working until they end. ' : ''}{q.captureName === 'Starter plan' ? 'I can cancel Starter before the free six months end with nothing to pay. ' : ''}I have read the{' '}
                        <Link to="/returns" className="underline" target="_blank">Returns and Cancellation terms</Link>.
                      </span>
                    </label>
                  )}
                  {!hasPlan && (
                    <p className="font-body text-sm text-[#21200b]/70">Returns are accepted within the window on the <Link to="/returns" className="underline" target="_blank">Returns and Cancellation page</Link>.</p>
                  )}

                  {error && <p role="alert" className="rounded-xl border bg-[#C0362C]/10 px-4 py-3 font-body text-sm text-[#B42318]">{error}</p>}
                  <button type="submit" disabled={busy} className="inline-flex w-full items-center justify-center gap-2 rounded-full py-4 font-display text-sm font-bold text-[#f7f3f0] disabled:opacity-60" style={{ background: '#21200b' }}>
                    <Lock className="h-4 w-4" aria-hidden="true" /> {busy ? 'Preparing secure payment…' : 'Continue to payment'}
                  </button>
                </form>
              )}

              {session && (
                <div>
                  <p className="mb-4 font-body text-sm text-[#21200b]/70">Ordering as <strong className="text-[#21200b]">{email.trim()}</strong>. Tax is calculated from your shipping address below.</p>
                  <div className="overflow-hidden rounded-2xl bg-white">
                    <EmbeddedCheckoutProvider stripe={stripePromise} options={{ fetchClientSecret: async () => session.clientSecret, onComplete: () => setPaid(true) }}>
                      <EmbeddedCheckout />
                    </EmbeddedCheckoutProvider>
                  </div>
                </div>
              )}
            </section>

            <aside aria-label="Order summary" className="lg:sticky lg:top-28 lg:self-start">
              <div className="rounded-3xl border border-[#21200b]/10 bg-white p-6 font-body text-sm">
                <h2 className="mb-3 font-display text-lg font-bold">Order summary</h2>
                {q.deviceName && <Row label={`${q.deviceName} · device-only price`} value={usd(q.deviceStandalone)} />}
                {q.commitSaving > 0 && <Row green label="Holiday device saving" value={`−${usd(q.commitSaving)}`} />}
                {q.bundleSavingDevice > 0 && <Row green label="Bundle saving after rounding · device" value={`−${usd(q.bundleSavingDevice)}`} />}
                {q.prepay > 0 && <Row label={`${q.captureName || 'Thread plan'} · 6 months, paid today`} value={usd(q.prepay)} />}
                {q.hasPlan && (q.firstServices > 0 || q.prepay === 0) && <Row label={q.prepay > 0 ? 'First month of Spark' : 'First month of plans'} value={usd(q.firstServices)} />}
                {q.bundleSavingPlans > 0 && <Row green label="Bundle saving after rounding · plans" value={`−${usd(q.bundleSavingPlans)}`} />}
                <Row label="Founder OS · included" value="$0" />
                {q.deviceName && <div className="flex items-baseline justify-between gap-4 border-b border-[#21200b]/10 py-2">
                  <span className="text-[#21200b]/75">Shipping (US)</span>
                  <span className="font-semibold"><s className="mr-2 text-[#21200b]/50"><span className="sr-only">Was </span>{usd(SHIPPING_STANDARD)}</s><span style={{ color: '#1D7A46' }}>Free shipping</span></span>
                </div>}
                <Row label="Sales tax" value="At payment" />
                <div className="mt-3 flex items-baseline justify-between border-t border-[#21200b]/10 pt-3">
                  <span className="font-display text-base font-bold">First charge before tax*</span>
                  <span className="font-display text-2xl font-bold">{usd(q.firstCharge)}</span>
                </div>
                <p className="mt-1 text-xs text-[#21200b]/60">*Sales tax is calculated from your shipping address in the payment form and shown there before you pay. Device, plus six months of your Thread plan if you chose to pay up front, plus the first month of Spark if you added it.</p>
                {q.hasPlan && q.phases?.length > 0 && (
                  <div className="mt-4 border-t border-[#21200b]/10 pt-3">
                    <p className="mb-1 font-display text-sm font-semibold">Monthly after that</p>
                    {q.phases.map((p, i, all) => <Row key={i} label={phaseLabel(p, i, all)} value={p.net === 0 && q.prepay > 0 ? 'Prepaid, $0' : `${usd(p.net)}/mo`} />)}
                    {q.early && <p className="mt-2 text-xs leading-5 text-[#21200b]/65">First-100 prices included. Months 4 to 6 use the regular price unless you send honest feedback within 75 days.</p>}
                  </div>
                )}
                <p className="mt-4 border-t border-[#21200b]/10 pt-3 text-xs leading-5 text-[#21200b]/60">Prices in USD. We ship within the United States. Secure payment by Stripe.</p>
              </div>
            </aside>
          </div>
        </main>
        </FlowShell>
    </>
  )
}

function Row({ label, value, green }) {
  return (
    <div className="flex items-baseline justify-between gap-4 border-b border-[#21200b]/10 py-2" style={green ? { color: '#1D7A46' } : undefined}>
      <span className={green ? '' : 'text-[#21200b]/75'}>{label}</span>
      <span className={green ? 'font-semibold' : 'font-semibold text-[#21200b]'}>{value}</span>
    </div>
  )
}
