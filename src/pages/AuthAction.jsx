import { useEffect, useState } from 'react'
import { Link, Navigate, useSearchParams } from 'react-router-dom'
import { CheckCircle2, Loader2, AlertTriangle } from 'lucide-react'
import SEO from '../components/SEO'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'

const GOLD = '#E8B84B'

/**
 * Where the links in our emails land: confirm your email, reset your password.
 * Set Firebase > Authentication > Templates > (each template) > customize action URL to https://yativerse.ai/auth/action
 * The link's own "continue" address is ignored on purpose: the buttons here always go to our own sign-in page.
 */
export default function AuthAction() {
  const [params] = useSearchParams()
  const mode = params.get('mode')
  const code = params.get('oobCode')
  const [state, setState] = useState('working') // working | verified | recovered | needPassword | resetDone | error
  const [message, setMessage] = useState('')
  const [email, setEmail] = useState('')
  const [pw, setPw] = useState('')
  const [pw2, setPw2] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (!code || !['verifyEmail', 'recoverEmail', 'resetPassword'].includes(mode)) return undefined
    let off = false
    ;(async () => {
      const fb = await import('../lib/firebaseSession')
      try {
        if (mode === 'resetPassword') {
          const e = await fb.checkResetLink(code)
          if (!off) { setEmail(e); setState('needPassword') }
        } else {
          await fb.applyEmailAction(code)
          if (!off) setState(mode === 'verifyEmail' ? 'verified' : 'recovered')
        }
      } catch (err) {
        if (!off) { setMessage(fb.linkProblemMessage(err)); setState('error') }
      }
    })()
    return () => { off = true }
  }, [mode, code])

  // Email sign-in links are finished by the login page, which already knows how.
  if (mode === 'signIn') return <Navigate to={`/login${window.location.search}`} replace />
  if (!code || !['verifyEmail', 'recoverEmail', 'resetPassword'].includes(mode)) {
    return <Shell><Problem text="This link is not complete. Go back to the sign-in page and ask for a new one." /></Shell>
  }

  async function submitPassword(e) {
    e.preventDefault()
    setMessage('')
    if (pw.length < 8) return setMessage('Use at least 8 characters.')
    if (pw !== pw2) return setMessage('The two passwords do not match.')
    setBusy(true)
    const fb = await import('../lib/firebaseSession')
    try { await fb.finishPasswordReset(code, pw); setState('resetDone') } catch (err) { setMessage(fb.linkProblemMessage(err)) } finally { setBusy(false) }
  }

  const goldBtn = { background: `linear-gradient(135deg,${GOLD},#F5D27A)` }
  return (
    <Shell>
      {state === 'working' && (<><Loader2 className="mx-auto mb-4 h-10 w-10 animate-spin" style={{ color: GOLD }} aria-hidden="true" /><h1 className="font-display text-3xl font-bold">One moment…</h1></>)}
      {state === 'verified' && (
        <>
          <Done />
          <h1 className="font-display text-3xl font-bold">Your email is confirmed</h1>
          <p className="mt-3 font-body text-white/70">Thank you. You can sign in now. If you already have the sign-in page open in another tab, it will carry on by itself.</p>
          <Link to="/login" className="mt-8 inline-flex rounded-full px-8 py-3 font-display text-sm font-bold text-black" style={goldBtn}>Sign in</Link>
        </>
      )}
      {state === 'recovered' && (
        <>
          <Done />
          <h1 className="font-display text-3xl font-bold">Your email address was restored</h1>
          <p className="mt-3 font-body text-white/70">If you did not ask for the change, please also reset your password and contact support@yativerse.ai.</p>
          <Link to="/login" className="mt-8 inline-flex rounded-full px-8 py-3 font-display text-sm font-bold text-black" style={goldBtn}>Sign in</Link>
        </>
      )}
      {state === 'needPassword' && (
        <form onSubmit={submitPassword} className="mx-auto max-w-sm text-left">
          <h1 className="text-center font-display text-3xl font-bold">Choose a new password</h1>
          <p className="mt-3 text-center font-body text-sm text-white/70">For <strong className="text-white">{email}</strong></p>
          <label className="mt-6 block font-body text-sm" htmlFor="pw1">New password (at least 8 characters)</label>
          <input id="pw1" type="password" autoComplete="new-password" required minLength={8} value={pw} onChange={(e) => setPw(e.target.value)} className="mt-1 w-full rounded-xl border border-white/20 bg-white/5 px-4 py-3 text-white" />
          <label className="mt-4 block font-body text-sm" htmlFor="pw2">Type it again</label>
          <input id="pw2" type="password" autoComplete="new-password" required value={pw2} onChange={(e) => setPw2(e.target.value)} className="mt-1 w-full rounded-xl border border-white/20 bg-white/5 px-4 py-3 text-white" />
          {message && <p role="alert" className="mt-3 font-body text-sm text-red-300">{message}</p>}
          <button disabled={busy} className="mt-6 w-full rounded-full px-8 py-3 font-display text-sm font-bold text-black disabled:opacity-60" style={goldBtn}>{busy ? 'Saving…' : 'Save new password'}</button>
        </form>
      )}
      {state === 'resetDone' && (
        <>
          <Done />
          <h1 className="font-display text-3xl font-bold">Your password is changed</h1>
          <p className="mt-3 font-body text-white/70">Sign in with your new password.</p>
          <Link to="/login" className="mt-8 inline-flex rounded-full px-8 py-3 font-display text-sm font-bold text-black" style={goldBtn}>Sign in</Link>
        </>
      )}
      {state === 'error' && <Problem text={message} />}
    </Shell>
  )
}

function Done() { return <CheckCircle2 className="mx-auto mb-4 h-12 w-12" style={{ color: GOLD }} aria-hidden="true" /> }

function Problem({ text }) {
  return (
    <>
      <AlertTriangle className="mx-auto mb-4 h-12 w-12" style={{ color: GOLD }} aria-hidden="true" />
      <h1 className="font-display text-3xl font-bold">We could not use this link</h1>
      <p className="mt-3 font-body text-white/70">{text}</p>
      <Link to="/login" className="mt-8 inline-flex rounded-full border border-white/30 px-8 py-3 font-display text-sm font-bold text-white">Back to sign in</Link>
    </>
  )
}

function Shell({ children }) {
  return (
    <>
      <SEO title="yAtIverse account" description="Confirm your email or reset your password." path="/auth/action" noindex />
      <div className="min-h-screen bg-brand-bg text-white">
        <Navbar />
        <main className="px-4 pb-20 pt-36"><div className="mx-auto max-w-xl text-center">{children}</div></main>
        <Footer />
      </div>
    </>
  )
}
