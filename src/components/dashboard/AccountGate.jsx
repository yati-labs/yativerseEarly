import { useState } from 'react'
import { useLocation } from 'react-router-dom'
import { Loader2 } from 'lucide-react'
import { useAuth } from '../../lib/auth'
import { clearEntitlementsCache, useEntitlements } from '../../lib/useEntitlements'
import { acceptTerms, restoreAccount } from '../../lib/api'
import { formatDay, gateFor } from '../../lib/accountGate'
import { DeleteDialog } from './DeleteAccount'

// Full-screen gates over the dashboard, decided by GET /api/entitlements:
//  - deletionStatus 'pending_deletion': only the Restore screen (the server refuses every other call with 403 account_pending_deletion).
//  - termsRequired: the person must accept the current Terms before using the dashboard.

const Shell = ({ labelledBy, children }) => (
  <div role="dialog" aria-modal="true" aria-labelledby={labelledBy} className="fixed inset-0 z-[90] flex items-center justify-center overflow-y-auto bg-[#f7f3f0] p-5 text-[#21200b]">
    <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-sm md:p-8">{children}</div>
  </div>
)

function RestoreScreen({ deleteAfter }) {
  const { logout } = useAuth()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [deleteNow, setDeleteNow] = useState(false)

  async function restore() {
    setBusy(true)
    setError('')
    try {
      await restoreAccount()
      clearEntitlementsCache()
      window.location.reload() // every page then loads as a normal account again
    } catch (e) {
      setError(e.message || "Couldn't restore your account. Please try again.")
      setBusy(false)
    }
  }

  return (
    <Shell labelledBy="restore-title">
      <h1 id="restore-title" className="font-display text-xl font-bold">Your account is scheduled for deletion</h1>
      <p className="mt-3 text-sm text-[#21200b]/80">
        Your account will be deleted on <strong>{formatDay(deleteAfter)}</strong>. Restore it to keep your recordings, contacts and chats. You will be on the free plan and can choose a plan again.
      </p>
      {error && <p role="alert" className="mt-3 text-sm font-medium text-[#B42318]">{error}</p>}
      <div className="mt-5 flex flex-col gap-2">
        <button disabled={busy} onClick={restore} className="flex items-center justify-center gap-2 rounded-full bg-[#21200b] px-4 py-2.5 text-sm font-semibold text-[#f7f3f0] disabled:opacity-50">
          {busy && <Loader2 size={14} className="animate-spin" />}Restore my account
        </button>
        <button disabled={busy} onClick={() => setDeleteNow(true)} className="rounded-full border border-[#B42318]/50 px-4 py-2.5 text-sm font-semibold text-[#B42318]">Delete now</button>
        <button onClick={logout} className="px-4 py-2 text-sm text-[#21200b]/70 underline underline-offset-2">Sign out</button>
      </div>
      {deleteNow && <DeleteDialog nowOnly scheduledFor={deleteAfter} onClose={() => setDeleteNow(false)} />}
    </Shell>
  )
}

function TermsScreen({ version }) {
  const { logout } = useAuth()
  const [agreed, setAgreed] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function accept() {
    setBusy(true)
    setError('')
    try {
      await acceptTerms(version)
      clearEntitlementsCache()
      window.location.reload()
    } catch (e) {
      setError(e.message || "Couldn't record your acceptance. Please try again.")
      setBusy(false)
    }
  }

  return (
    <Shell labelledBy="terms-title">
      <h1 id="terms-title" className="font-display text-xl font-bold">Review and accept our Terms</h1>
      <p className="mt-3 text-sm text-[#21200b]/80">
        Please read our <a href="/terms" target="_blank" rel="noopener noreferrer" className="font-semibold underline underline-offset-2">Terms and Conditions</a> (version {version}) before you continue. They cover billing and refunds, the rules for recording other people, and how disputes are resolved, including binding arbitration with a 30-day opt-out (section 32). Teen users aged 13 to 17 need a parent or guardian’s permission (section 3).
      </p>
      <label className="mt-4 flex items-start gap-3 text-sm text-[#21200b]/90">
        <input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} className="mt-1 h-4 w-4 shrink-0 accent-[#21200b]" />
        <span>I have read and agree to the Terms and Conditions. I understand that only people 18 or older can make purchases or payments.</span>
      </label>
      {error && <p role="alert" className="mt-3 text-sm font-medium text-[#B42318]">{error}</p>}
      <div className="mt-5 flex flex-col gap-2">
        <button disabled={!agreed || busy} onClick={accept} className="flex items-center justify-center gap-2 rounded-full bg-[#21200b] px-4 py-2.5 text-sm font-semibold text-[#f7f3f0] disabled:opacity-40">
          {busy && <Loader2 size={14} className="animate-spin" />}Accept and continue
        </button>
        <button onClick={logout} className="px-4 py-2 text-sm text-[#21200b]/70 underline underline-offset-2">Sign out</button>
      </div>
    </Shell>
  )
}

function Gate() {
  const { data } = useEntitlements()
  const gate = gateFor(data)
  if (gate === 'pending') return <RestoreScreen deleteAfter={data.deleteAfter} />
  if (gate === 'terms') return <TermsScreen version={data.termsVersion} />
  return null
}

/** Mounted once in App. Does nothing outside the dashboard or for demo and signed-out visitors. */
export default function AccountGate() {
  const { pathname } = useLocation()
  const { authenticated, demo } = useAuth()
  if (!authenticated || demo || !pathname.startsWith('/dashboard')) return null
  return <Gate />
}
