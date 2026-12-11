import { useCallback, useEffect, useLayoutEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../../lib/auth'
import { getStoredEmail } from '../../lib/api'
import { useEntitlements } from '../../lib/useEntitlements'
import { levelOf, atLeast } from '../../lib/accessLevel'
import { gateFor } from '../../lib/accountGate'

export const TOUR_EVENT = 'yati:start-tour'
// "Seen" is remembered per person, not per browser: a second account on the same browser still gets its own first-visit tour.
const key = () => `yati_tour_done_v1:${(getStoredEmail() || '').toLowerCase()}`
const seen = () => { try { return localStorage.getItem(key()) === '1' } catch { return true } }
const markSeen = () => { try { localStorage.setItem(key(), '1') } catch { /* private mode: it just shows again */ } }

// Every dashboard page has its own sidebar, so moving to the overview page replaces the sidebar that heard the request.
// The request is kept here, outside any one sidebar, so the new one can start the tour.
let pendingStart = false

/** Starts the tour from anywhere (for example the Help page or the sidebar). */
export function startTour() { pendingStart = true; window.dispatchEvent(new Event(TOUR_EVENT)) }

function stepsFor(level) {
  const spark = atLeast(level, 'spark')
  const thread = atLeast(level, 'full')
  return [
    { id: 'overview', title: 'Welcome to your command center', text: 'This tour takes about a minute. The menu on the left is how you move around. Your plan decides what opens; locked items show a padlock.' },
    { id: 'meetings', title: 'Meetings', text: thread ? 'Everything Thread records lands here as a transcript and summary. Open a meeting to search it or turn it into follow-ups.' : 'Recordings from your Thread device show up here. Your free Basic access keeps the device working; a Thread plan adds longer history and insights.' },
    { id: 'inbox', title: 'Inbox', text: 'Drafts, sent emails and replies in one place. Nothing is sent until you approve it.' },
    spark
      ? { id: 'spark', title: 'Spark, your sales agent', text: 'Tell Spark who you want to reach. It researches companies, drafts outreach and prepares CRM updates, and you approve each step. Contacts and Deals hold the results.' }
      : { id: 'spark', title: 'Spark, your sales agent', text: 'Spark is part of a Spark Business plan: it researches prospects, drafts outreach and updates your CRM while you approve each step. You can add it from Plan any time.' },
    { id: 'plan', title: 'Plan: billing and usage credits', text: 'See your plan, your billing month and your Spark usage credits, add credits, upgrade, or cancel. An upgrade starts right away and you pay only for the days left this month, then the full price.' },
    { id: 'settings', title: 'Settings and connected accounts', text: 'Connect Gmail, Calendar, Slack and HubSpot here, and set who you want to reach. You can disconnect at any time.' },
    { id: 'help', title: 'Help is always here', text: 'The Help page answers common questions about billing, credits and recording, and you can replay this tour from there.' },
  ]
}

/** First-visit tour of the dashboard menu, replayable from Help. Mounted once, inside the sidebar. */
export default function GuidedTour() {
  const { demo } = useAuth()
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const { data: entitlements } = useEntitlements()
  const level = levelOf(entitlements)
  // The Terms (or Restore) screen always comes first: no tour while it is up, and it starts once the Terms are accepted.
  const gated = gateFor(entitlements) != null
  const [step, setStep] = useState(null) // null = closed
  const [rect, setRect] = useState(null)

  // First visit: offer the tour on the overview page once the plan is known.
  useEffect(() => {
    if (demo || gated || level == null || pathname !== '/dashboard' || seen()) return undefined
    const t = setTimeout(() => setStep(0), 900)
    return () => clearTimeout(t)
  }, [demo, gated, level, pathname])
  useEffect(() => { if (gated) setStep(null) }, [gated])

  useEffect(() => {
    const open = () => {
      if (gated) return
      if (pathname === '/dashboard') { pendingStart = false; setStep(0) } else navigate('/dashboard') // the overview page's sidebar starts it
    }
    window.addEventListener(TOUR_EVENT, open)
    return () => window.removeEventListener(TOUR_EVENT, open)
  }, [navigate, pathname, gated])

  // A requested tour starts as soon as the overview page is showing, whichever sidebar is mounted then.
  useEffect(() => {
    if (pendingStart && pathname === '/dashboard') { pendingStart = false; setStep(0) }
  }, [pathname])

  const steps = stepsFor(level || 'basic')
  const cur = step != null ? steps[step] : null

  // `cur` is a fresh object on every render, so depend on its id; and only set state when the box really moved,
  // otherwise measuring after each render would re-render forever (React error 185).
  const curId = cur ? cur.id : null
  const measure = useCallback(() => {
    let next = null
    const el = curId ? document.querySelector(`[data-tour="${curId}"]`) : null
    if (el && el.offsetParent !== null) {
      const r = el.getBoundingClientRect()
      next = { top: Math.round(r.top - 6), left: Math.round(r.left - 6), width: Math.round(r.width + 12), height: Math.round(r.height + 12) }
    } // else: the menu is hidden on small screens, so the card is shown in the middle
    setRect((prev) => (prev === next || (prev && next && prev.top === next.top && prev.left === next.left && prev.width === next.width && prev.height === next.height) ? prev : next))
  }, [curId])
  useLayoutEffect(() => {
    measure()
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [measure])

  useEffect(() => {
    if (step == null) return undefined
    const onKey = (e) => { if (e.key === 'Escape') close() }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }) // eslint-disable-line react-hooks/exhaustive-deps

  function close() { markSeen(); setStep(null) }
  if (!cur) return null
  const last = step === steps.length - 1
  const cardStyle = rect && window.innerWidth >= 1024
    ? { position: 'fixed', top: Math.max(16, Math.min(rect.top, window.innerHeight - 260)), left: rect.left + rect.width + 20 }
    : { position: 'fixed', top: '50%', left: '50%', transform: 'translate(-50%, -50%)' }

  return (
    <div className="fixed inset-0 z-[90]" role="dialog" aria-modal="true" aria-label="Dashboard tour">
      {rect
        ? <div className="pointer-events-none fixed rounded-2xl ring-2 ring-white" style={{ ...rect, boxShadow: '0 0 0 9999px rgba(0,0,0,0.55)' }} />
        : <div className="fixed inset-0 bg-black/55" />}
      <div style={cardStyle} className="w-[min(22rem,calc(100vw-2rem))] rounded-2xl bg-white p-5 text-black shadow-2xl">
        <p className="text-xs font-semibold text-black/55">Step {step + 1} of {steps.length}</p>
        <h3 className="mt-1 text-lg font-bold">{cur.title}</h3>
        <p className="mt-2 text-sm leading-6 text-black/75">{cur.text}</p>
        <div className="mt-4 flex items-center justify-between gap-3">
          <button onClick={close} className="text-sm text-black/60 underline">Skip tour</button>
          <div className="flex gap-2">
            {step > 0 && <button onClick={() => setStep(step - 1)} className="rounded-full border border-black/20 px-4 py-2 text-sm font-semibold">Back</button>}
            <button autoFocus onClick={() => (last ? close() : setStep(step + 1))} className="rounded-full bg-black px-4 py-2 text-sm font-semibold text-white">{last ? 'Done' : 'Next'}</button>
          </div>
        </div>
      </div>
    </div>
  )
}
