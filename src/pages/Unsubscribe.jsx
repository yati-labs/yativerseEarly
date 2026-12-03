import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import SEO from '../components/SEO'
import { unsubscribeEmail } from '../lib/api'

// The email link opens this page; nothing happens until the person presses the button, so mail scanners that open
// links cannot unsubscribe anyone by accident.
export default function Unsubscribe() {
  const [params] = useSearchParams()
  const email = params.get('email') || ''
  const token = params.get('t') || ''
  const [state, setState] = useState('ready') // ready | working | done | error
  const [error, setError] = useState('')

  async function go() {
    setState('working')
    try { await unsubscribeEmail(email, token); setState('done') } catch (e) { setError(e.message); setState('error') }
  }

  return (
    <>
      <SEO title="Unsubscribe" description="Stop yAtIverse product and launch emails." path="/unsubscribe" noindex />
      <div className="min-h-screen bg-brand-bg text-white">
        <Navbar />
        <main className="px-4 pb-20 pt-36">
          <div className="mx-auto max-w-xl text-center">
            <h1 className="font-display text-3xl font-bold">Unsubscribe</h1>
            {!email || !token ? (
              <p role="alert" className="mt-4 text-white/80">This link is incomplete. Open it again from the email, or write to <a className="underline" href="mailto:support@yativerse.ai">support@yativerse.ai</a> and we will remove you.</p>
            ) : state === 'done' ? (
              <p role="status" className="mt-4 text-white/85">Done. <strong>{email}</strong> will not get any more product or launch emails from us. You will still get emails about an order or account you hold.</p>
            ) : (
              <>
                <p className="mt-4 text-white/80">Stop product and launch emails to <strong>{email}</strong>?</p>
                <button type="button" onClick={go} disabled={state === 'working'} className="mt-6 inline-flex items-center rounded-full bg-white px-6 py-3 font-semibold text-black disabled:opacity-60">
                  {state === 'working' ? 'Working…' : 'Unsubscribe'}
                </button>
                {state === 'error' && <p role="alert" className="mt-4 text-sm text-brand-rose">{error}</p>}
              </>
            )}
          </div>
        </main>
        <Footer />
      </div>
    </>
  )
}
