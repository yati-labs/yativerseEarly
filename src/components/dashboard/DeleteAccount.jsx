import { useEffect, useState } from 'react'
import { Loader2, Trash2 } from 'lucide-react'
import { useAuth } from '../../lib/auth'
import { deleteAccount } from '../../lib/api'
import { deleteConfirmed, deleteOnDate, formatDay } from '../../lib/accountGate'

// Deleting an account (App Store 5.1.1(v), launch board APP-01). The server schedules it 14 days out and cancels the plan at once;
// "Delete now" skips the wait. See yati-api docs/account-deletion.md.

export const ERROR_TEXT = "Couldn't schedule your account deletion. Please try again."

/**
 * The confirmation. Used from Settings (open={true} inside a dialog) and from the Restore screen (Delete now only).
 * onClose closes the dialog. After success it shows the result and signs the person out.
 */
export function DeleteDialog({ onClose, nowOnly = false, scheduledFor = '' }) {
  const { logout } = useAuth()
  const [typed, setTyped] = useState('')
  const [busy, setBusy] = useState(null) // 'later' | 'now' | null
  const [error, setError] = useState('')
  const [done, setDone] = useState(null) // { deleteAfter, deleted }
  const ok = deleteConfirmed(typed)
  const date = formatDay(scheduledFor || deleteOnDate())

  // After success the person is signed out, as the brief asks: shown for a few seconds so the message can be read.
  useEffect(() => {
    if (!done) return undefined
    const t = setTimeout(logout, 8000)
    return () => clearTimeout(t)
  }, [done, logout])

  async function run(now) {
    if (!ok || busy) return
    setBusy(now ? 'now' : 'later')
    setError('')
    try {
      setDone(await deleteAccount({ now }))
    } catch (e) {
      setError(e.message || ERROR_TEXT)
    } finally {
      setBusy(null)
    }
  }

  return (
    <div role="dialog" aria-modal="true" aria-labelledby="delete-account-title" className="fixed inset-0 z-[80] flex items-center justify-center bg-black/50 p-4">
      <div className="max-h-[92vh] w-full max-w-md overflow-y-auto rounded-2xl bg-white p-6 text-flow-ink shadow-xl">
        {done ? (
          <>
            <h2 id="delete-account-title" className="font-display text-lg font-bold">{done.deleted ? 'Your account has been deleted' : 'Your account is scheduled for deletion'}</h2>
            <p className="mt-3 text-sm text-flow-ink/80">
              {done.deleted
                ? 'Your account and its data are gone. We have emailed you a confirmation.'
                : `Your account will be deleted on ${formatDay(done.deleteAfter)}. Sign in before then and choose Restore my account to keep it. We have emailed you the details.`}
            </p>
            {!done.deleted && done.deleteAfter && done.deleteAfter <= new Date().toISOString().slice(0, 10) && (
              <p className="mt-2 text-sm text-flow-ink/80">The final clean-up is still running and will finish within a day. You cannot restore this account.</p>
            )}
            <button onClick={logout} className="mt-5 w-full rounded-full bg-flow-ink px-4 py-2.5 text-sm font-semibold text-white">Sign out</button>
          </>
        ) : (
          <>
            <h2 id="delete-account-title" className="font-display text-lg font-bold">{nowOnly ? 'Delete now' : 'Delete your account'}</h2>
            <p className="mt-3 text-sm text-flow-ink/80">
              {nowOnly
                ? 'Your account, recordings, transcripts, contacts and chats will be deleted today and cannot be restored.'
                : <>Your account, recordings, transcripts, contacts and chats will be deleted on <strong>{date}</strong>, and your plan is cancelled today. Sign in before then to restore it.</>}
            </p>
            <ul className="mt-3 list-disc space-y-1 pl-5 text-xs text-flow-ink/75">
              <li>Your saved cards are removed. Months you already paid for are not refunded.</li>
              <li>Deleting does not give you the 30-day export window that follows a plan ending. Export your notes and transcripts first.</li>
              <li>Using a Thread? Unpair it in the yAtIverse app first (Thread tab → … → Unpair Thread), or it stays locked to this email.</li>
              <li>If you share a Spark Business workspace, it ends for everyone on it.</li>
            </ul>
            <label htmlFor="delete-confirm" className="mt-4 block text-xs font-medium text-flow-ink/80">Type DELETE to confirm</label>
            <input id="delete-confirm" value={typed} onChange={(e) => setTyped(e.target.value)} autoComplete="off" autoCapitalize="characters" className="mt-1 w-full rounded-xl border border-flow-ink/20 px-3 py-2 text-sm outline-none focus:border-flow-danger" />
            {error && <p role="alert" className="mt-3 text-sm font-medium text-flow-danger">{error}</p>}
            <div className="mt-5 flex flex-col gap-2">
              {!nowOnly && (
                <button disabled={!ok || !!busy} onClick={() => run(false)} className="flex items-center justify-center gap-2 rounded-full bg-flow-danger px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-40">
                  {busy === 'later' && <Loader2 size={14} className="animate-spin" />}Delete in 14 days
                </button>
              )}
              <button disabled={!ok || !!busy} onClick={() => run(true)} className={`flex items-center justify-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold disabled:opacity-40 ${nowOnly ? 'bg-flow-danger text-white' : 'border border-flow-danger text-flow-danger'}`}>
                {busy === 'now' && <Loader2 size={14} className="animate-spin" />}Delete now
              </button>
              <button disabled={!!busy} onClick={onClose} className="rounded-full px-4 py-2 text-sm text-flow-ink/75">Cancel</button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

/** The danger block at the bottom of the dashboard Account section. */
export default function DeleteAccountSection() {
  const [open, setOpen] = useState(false)
  return (
    <div className="mt-8 rounded-xl border border-flow-danger/30 p-4">
      <h3 className="text-sm font-semibold text-flow-danger">Delete account</h3>
      <p className="mt-1 text-xs text-flow-ink/75">Deletes your account, recordings, transcripts, contacts and chats, and cancels your plan today. You have 14 days to change your mind.</p>
      <button onClick={() => setOpen(true)} className="mt-3 flex items-center gap-2 rounded-full border border-flow-danger px-4 py-2 text-xs font-medium text-flow-danger transition hover:bg-flow-danger hover:text-white">
        <Trash2 size={13} />Delete account
      </button>
      {open && <DeleteDialog onClose={() => setOpen(false)} />}
    </div>
  )
}
