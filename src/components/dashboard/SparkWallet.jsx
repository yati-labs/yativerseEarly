import { useEffect, useState } from 'react'
import { EmbeddedCheckout, EmbeddedCheckoutProvider } from '@stripe/react-stripe-js'
import { getStripe } from '../../lib/stripe'
import { dismissScalePrompt, getSparkWallet, saveSparkAutoTopUp, startSparkTopUp } from '../../lib/api'
import { requestScaleQuote } from '../../lib/orderApi'
import { getStoredEmail } from '../../lib/api'
import { creditPacks, toCredits } from '../../lib/catalog'
import InfoTip from '../InfoTip'
import { track } from '../../lib/tracking'
import { Meter } from './UsageMeters'

const cr = (d) => `${toCredits(d)} credits`
const usd = (n) => `$${Number(n || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
const day = (iso) => (iso ? new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '')

/** Spark Business credits: balance, what expires when, buy more by card, optional automatic top-up. Owner only. */
export default function SparkWallet({ cardOnFile = true }) {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [pay, setPay] = useState(null) // { clientSecret }
  const [busy, setBusy] = useState(false)
  const [scaleGone, setScaleGone] = useState(false)
  const [scaleSent, setScaleSent] = useState(false)
  const load = () => getSparkWallet().then(setData).catch((e) => setError(e.message))
  useEffect(() => { load() }, [])
  // Back from the payment page: credit appears when the payment is confirmed, which can take a few seconds.
  useEffect(() => {
    if (!new URLSearchParams(window.location.search).get('topup')) return undefined
    const t = [2000, 6000, 12000].map((ms) => setTimeout(load, ms))
    return () => t.forEach(clearTimeout)
  }, [])

  if (error) return <p className="rounded-2xl bg-flow-stone p-4 text-sm">{error}</p>
  if (!data) return <p className="text-sm text-flow-ink/70">Loading your Spark credits…</p>
  const w = data.wallet
  const auto = w.auto
  // Credits bought in the iPhone app have no end date.
  const nextExpiry = w.paidLots.map((l) => l.expiresAt).filter(Boolean).sort()[0]
  const packs = creditPacks(w)
  const n0 = (n) => Number(n).toLocaleString('en-US')

  async function buy(pack) {
    setBusy(true); setError('')
    track('spark_topup_start', { value: pack.dollars, currency: 'USD' })
    try { setPay(await startSparkTopUp(pack)) } catch (e) { setError(e.message) } finally { setBusy(false) }
  }
  async function saveAuto(patch) {
    setBusy(true); setError('')
    try { await saveSparkAutoTopUp({ ...patch, packVersion: w.packVersion }); await load() } catch (e) { setError(e.message) } finally { setBusy(false) }
  }

  const scale = !scaleGone && data.scalePrompt
  async function closeScale() { setScaleGone(true); try { await dismissScalePrompt() } catch { /* it will simply show again later */ } }
  async function askScale() {
    try { await requestScaleQuote({ email: getStoredEmail(), users: 6, notes: `From the dashboard prompt: ${scale.reason}` }); setScaleSent(true) } catch (e) { setError('Could not send that. Email support@yativerse.ai.') }
  }

  return (
    <section aria-label="Spark credits" className="rounded-2xl border border-flow-ink/10 bg-flow-white p-5">
      <h3 className="dsp text-xl font-bold">Spark credits<InfoTip title="What are credits?">Credits pay for the AI and data Spark uses when it works for you. Bigger jobs use more. Each Spark user gets 250 credits every billing month; unused included credits do not roll over.</InfoTip></h3>
      <p className="mt-2 text-3xl font-bold">{toCredits(w.availableDollars)} <span className="text-sm font-normal text-flow-ink/70">credits available</span></p>
      {(() => {
        const n = (d) => Math.round(Number(d || 0) / 0.2), used = n(w.spentThisCycleDollars), total = n(Number(w.availableDollars) + Number(w.spentThisCycleDollars))
        const pct = total > 0 ? Math.min(100, Math.round((used / total) * 100)) : 0
        return <div className="mt-4"><Meter label="Used this month" value={`${used.toLocaleString('en-US')} of ${total.toLocaleString('en-US')} credits`} pct={pct} /></div>
      })()}
      {data.usageByType && data.usageByType.length > 0 && (
        <div className="mt-4">
          <h4 className="font-display text-sm font-bold">What it was used for<InfoTip title="Usage by type">Credits used this billing month, grouped by the kind of work Spark did.</InfoTip></h4>
          <ul className="mt-2 space-y-1 text-sm text-flow-ink/75">
            {data.usageByType.map((u) => <li key={u.label} className="flex justify-between gap-3"><span>{u.label}</span><span>{toCredits(u.dollars)} credits</span></li>)}
          </ul>
        </div>
      )}
      <ul className="mt-3 space-y-1 text-sm text-flow-ink/75">
        <li>{cr(w.includedDollars)} included this month{w.includedExpiresAt ? `, renews ${day(w.includedExpiresAt)}. Unused included credits do not roll over.` : '.'}</li>
        <li>{cr(w.paidDollars)} added by you{nextExpiry ? `. Earliest expiry ${day(nextExpiry)}.` : '.'}</li>
        <li>{cr(w.spentThisCycleDollars)} used this month.</li>
      </ul>

      <h4 className="mt-5 font-display text-sm font-bold">Add credits<InfoTip title="Added credits">Credits you add last 12 months and are used after your included credits. They are not refundable except where the law requires.</InfoTip></h4>
      <div className="mt-2 flex flex-wrap gap-2">
        {packs.map((p) => <button key={p.dollars} disabled={busy} className="btn-ghost !px-5 !py-2.5 text-sm" onClick={() => buy(p)}>{n0(p.credits)} credits for ${p.dollars}</button>)}
      </div>
      <p className="mt-2 text-xs text-flow-ink/70">Credits are added after your card payment succeeds. Prices before tax.</p>
      {pay && (
        <div className="mt-4 overflow-hidden rounded-2xl bg-white">
          <EmbeddedCheckoutProvider stripe={getStripe()} options={{ fetchClientSecret: async () => pay.clientSecret }}>
            <EmbeddedCheckout />
          </EmbeddedCheckoutProvider>
        </div>
      )}

      {/* Automatic top-up charges a card saved here. Someone who only pays Apple has none. */}
      {cardOnFile && <>
      <h4 className="mt-5 font-display text-sm font-bold">Automatic top-up<InfoTip title="How it works">When you drop below 50 credits we charge your saved card for the pack you choose, never above your monthly limit. If the charge fails nothing is added and we email you once a day at most.</InfoTip></h4>
      <p className="mt-1 text-xs text-flow-ink/70">Off unless you turn it on. When you drop below 50 credits we charge your saved card for the pack you choose, never more than your monthly limit.</p>
      <label className="mt-2 flex items-center gap-2 text-sm"><input type="checkbox" checked={auto.enabled} disabled={busy} onChange={(e) => saveAuto({ enabled: e.target.checked })} /> Turn on automatic top-up</label>
      {auto.enabled && (
        <div className="mt-2 flex flex-wrap items-center gap-3 text-sm">
          <label>Add <select value={auto.amountDollars} disabled={busy} onChange={(e) => saveAuto({ amountDollars: Number(e.target.value) })}>{packs.map((p) => <option key={p.dollars} value={p.dollars}>{n0(p.credits)} credits for ${p.dollars}</option>)}</select></label>
          <label>Monthly limit <select value={auto.monthlyCapDollars} disabled={busy} onChange={(e) => saveAuto({ monthlyCapDollars: Number(e.target.value) })}>{[50, 100, 250, 500].map((a) => <option key={a} value={a}>${a}</option>)}</select></label>
        </div>
      )}

      </>}

      {data.ledger.length > 0 && (
        <details className="mt-5 text-sm">
          <summary className="cursor-pointer font-semibold">Recent activity</summary>
          <ul className="mt-2 space-y-1 text-flow-ink/75">
            {data.ledger.map((l, i) => <li key={i}>{day(l.at)} · {l.kind === 'usage' ? 'Spark usage' : l.kind === 'topup' ? 'Credits added' : l.kind === 'reversal' ? 'Charge reversed' : l.kind === 'refund' ? 'Refunded credits removed' : 'Monthly credits'} · {cr(l.dollars)}</li>)}
          </ul>
        </details>
      )}
      {scale && (
        <div role="dialog" aria-modal="true" aria-label="Spark Scale" className="fixed inset-0 z-[70] flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <h3 className="dsp text-xl font-bold">Spark Scale</h3>
            <p className="mt-3 text-sm">{scale.text}</p>
            {scaleSent ? <p className="mt-3 text-sm font-semibold">Thanks, we will be in touch.</p> : null}
            <div className="mt-5 flex flex-wrap gap-3">
              {!scaleSent && <button className="btn-primary" onClick={askScale}>Contact sales</button>}
              <button className="btn-ghost" onClick={closeScale}>Not now</button>
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
