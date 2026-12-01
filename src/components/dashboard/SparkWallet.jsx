import { useEffect, useState } from 'react'
import { EmbeddedCheckout, EmbeddedCheckoutProvider } from '@stripe/react-stripe-js'
import { getStripe } from '../../lib/stripe'
import { getSparkWallet, saveSparkAutoTopUp, startSparkTopUp } from '../../lib/api'

const usd = (n) => `$${Number(n || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
const day = (iso) => (iso ? new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '')

/** Spark Business usage credit: balance, what expires when, add credit by card, optional automatic top-up. Owner only. */
export default function SparkWallet() {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [pay, setPay] = useState(null) // { clientSecret }
  const [busy, setBusy] = useState(false)
  const load = () => getSparkWallet().then(setData).catch((e) => setError(e.message))
  useEffect(() => { load() }, [])
  // Back from the payment page: credit appears when the payment is confirmed, which can take a few seconds.
  useEffect(() => {
    if (!new URLSearchParams(window.location.search).get('topup')) return undefined
    const t = [2000, 6000, 12000].map((ms) => setTimeout(load, ms))
    return () => t.forEach(clearTimeout)
  }, [])

  if (error) return <p className="rounded-2xl bg-flow-stone p-4 text-sm">{error}</p>
  if (!data) return <p className="text-sm text-flow-ink/70">Loading your Spark credit…</p>
  const w = data.wallet
  const auto = w.auto

  async function buy(amount) {
    setBusy(true); setError('')
    try { setPay(await startSparkTopUp(amount)) } catch (e) { setError(e.message) } finally { setBusy(false) }
  }
  async function saveAuto(patch) {
    setBusy(true); setError('')
    try { await saveSparkAutoTopUp(patch); await load() } catch (e) { setError(e.message) } finally { setBusy(false) }
  }

  return (
    <section aria-label="Spark usage credit" className="rounded-2xl border border-flow-ink/10 bg-flow-white p-5">
      <h3 className="dsp text-xl font-bold">Spark usage credit</h3>
      <p className="mt-2 text-3xl font-bold">{usd(w.availableDollars)} <span className="text-sm font-normal text-flow-ink/70">available</span></p>
      <ul className="mt-3 space-y-1 text-sm text-flow-ink/75">
        <li>{usd(w.includedDollars)} included this month{w.includedExpiresAt ? `, renews ${day(w.includedExpiresAt)}. Unused included credit does not roll over.` : '.'}</li>
        <li>{usd(w.paidDollars)} added by you{w.paidLots.length ? `. Earliest expiry ${day(w.paidLots[0].expiresAt)}; added credit lasts 12 months.` : '.'}</li>
        <li>{usd(w.spentThisCycleDollars)} used this month.</li>
      </ul>

      <h4 className="mt-5 font-display text-sm font-bold">Add credit</h4>
      <div className="mt-2 flex flex-wrap gap-2">
        {w.topUpOptions.map((a) => <button key={a} disabled={busy} className="btn-ghost !px-5 !py-2.5 text-sm" onClick={() => buy(a)}>Add ${a}</button>)}
      </div>
      <p className="mt-2 text-xs text-flow-ink/70">Credit is added after your card payment succeeds. Prices before tax.</p>
      {pay && (
        <div className="mt-4 overflow-hidden rounded-2xl bg-white">
          <EmbeddedCheckoutProvider stripe={getStripe()} options={{ fetchClientSecret: async () => pay.clientSecret }}>
            <EmbeddedCheckout />
          </EmbeddedCheckoutProvider>
        </div>
      )}

      <h4 className="mt-5 font-display text-sm font-bold">Automatic top-up</h4>
      <p className="mt-1 text-xs text-flow-ink/70">Off unless you turn it on. When your credit falls below $10 we add the amount you choose, never more than your monthly limit.</p>
      <label className="mt-2 flex items-center gap-2 text-sm"><input type="checkbox" checked={auto.enabled} disabled={busy} onChange={(e) => saveAuto({ enabled: e.target.checked })} /> Turn on automatic top-up</label>
      {auto.enabled && (
        <div className="mt-2 flex flex-wrap items-center gap-3 text-sm">
          <label>Add <select value={auto.amountDollars} disabled={busy} onChange={(e) => saveAuto({ amountDollars: Number(e.target.value) })}>{w.topUpOptions.map((a) => <option key={a} value={a}>${a}</option>)}</select></label>
          <label>Monthly limit <select value={auto.monthlyCapDollars} disabled={busy} onChange={(e) => saveAuto({ monthlyCapDollars: Number(e.target.value) })}>{[50, 100, 250, 500].map((a) => <option key={a} value={a}>${a}</option>)}</select></label>
        </div>
      )}

      {data.ledger.length > 0 && (
        <details className="mt-5 text-sm">
          <summary className="cursor-pointer font-semibold">Recent activity</summary>
          <ul className="mt-2 space-y-1 text-flow-ink/75">
            {data.ledger.map((l, i) => <li key={i}>{day(l.at)} · {l.kind === 'usage' ? 'Spark usage' : l.kind === 'topup' ? 'Credit added' : l.kind === 'reversal' ? 'Charge reversed' : 'Monthly credit'} · {usd(l.dollars)}</li>)}
          </ul>
        </details>
      )}
    </section>
  )
}
