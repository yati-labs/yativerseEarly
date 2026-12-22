import { useState } from 'react'
import { ChevronDown, Play } from 'lucide-react'
import Sidebar from '../../components/dashboard/Sidebar'
import { startTour } from '../../components/dashboard/GuidedTour'
import { useAuth } from '../../lib/auth'
import SEO from '../../components/SEO'

const SUPPORT = 'support@yativerse.ai'

const SECTIONS = [
  { title: 'Getting started', items: [
    ['What is in my plan?', 'Open Plan in the menu. It shows your Thread plan, Spark plan, what each includes and your next billing date.'],
    ['What can I do before I connect anything?', 'Your Thread device records and transcribes with basic access. Connect Gmail and Calendar in Settings to get meeting prep and email insights, and add a Thread plan or Spark for more.'],
    ['How do I connect Gmail, Calendar, Slack or HubSpot?', 'Settings, then Connected accounts, then Connect next to the service. You approve access on the service’s own page and can disconnect any time.'],
  ] },
  { title: 'Billing', items: [
    ['I subscribed in the iPhone app. How do I change or cancel?', 'Apple bills that plan, so change or cancel it with Apple: on your iPhone open Settings, tap your name, then Subscriptions. Deleting your yAtIverse account does not cancel it.'],
    ['What is a billing month?', 'Your billing month starts on the day your plan was activated and runs to the same day next month. Monthly limits and credits reset on that day, not on the 1st.'],
    ['How do upgrades work?', 'An upgrade starts right away and you pay only for the days left in your billing month (just the difference if you already pay for the plan). Your billing date does not move, and from then on you pay the full price.'],
    ['What happens if I move to a smaller plan or remove Spark users?', 'It starts at your next billing month and nothing is charged today. Your current plan keeps working until then.'],
    ['What is the six-month enrollment?', 'Plus and Pro cost less when you pay for six months up front (Plus $114, Pro $174). After six months the plan continues month to month at the regular price unless you sign up for another six months on the Plan page. Upgrading inside the six months starts a new six months from that day: you pay the new six-month price minus the unused months you already paid for. If you cancel, your plan keeps working until the six months end and nothing more is charged; the prepaid months are not refunded.'],
    ['What if a payment fails?', 'We email you and retry. Paid features stay on for a 7-day grace period; after that the plan ends and you keep your device and basic access.'],
    ['How do I cancel?', 'Plan, then Cancel. A Spark plan ends after the billing month you paid for. You can undo a cancellation with Keep my plan until it takes effect.'],
  ] },
  { title: 'Spark and usage credits', items: [
    ['What are credits?', 'Credits pay for the AI and data Spark uses when it works for you. Bigger jobs use more. Each Spark user gets 250 credits every billing month.'],
    ['Do unused credits roll over?', 'Included monthly credits do not roll over. Credits you add on the website last 12 months; credits bought in the iPhone app do not expire. Both are used after the included ones.'],
    ['What is automatic top-up?', 'Optional. When your balance drops below 50 credits we charge your saved card for the pack you choose, never above the monthly limit you set. You can turn it off any time.'],
    ['What if credits run out?', 'Spark jobs pause until you add credits or your included credits renew. Work already finished is charged.'],
  ] },
  { title: 'Recording and privacy', items: [
    ['Do I need permission to record?', 'You are responsible for telling people you record and for getting any consent the law requires where you are. Some places need everyone in the conversation to agree.'],
    ['Where is my data?', 'Your recordings, transcripts and connected-account data are used only to run the service for you. See the Privacy Policy for details.'],
  ] },
]

export default function HelpPage() {
  const { email, logout } = useAuth()
  const [open, setOpen] = useState(null)
  return (
    <div className="flex min-h-screen bg-flow-cream font-body text-flow-ink">
      <SEO title="Help — yAtIverse" description="Answers about plans, billing, credits and recording." />
      <Sidebar onLogout={logout} />
      <main className="flex-1 px-5 py-8 sm:px-8 lg:px-10">
        <h1 className="dsp text-[2.25rem] font-bold sm:text-[3rem]">Help</h1>
        <p className="mt-1 text-sm text-flow-ink/75">Quick answers, and a guided tour of your dashboard.</p>
        <button onClick={startTour} className="mt-4 inline-flex items-center gap-2 rounded-full bg-flow-yellow px-5 py-2.5 text-sm font-semibold text-flow-ink"><Play size={14} aria-hidden="true" /> Take the tour</button>

        <div className="mt-8 max-w-3xl space-y-8">
          {SECTIONS.map((sec) => (
            <section key={sec.title}>
              <h2 className="dsp mb-2 text-xl font-bold">{sec.title}</h2>
              <div className="divide-y divide-flow-ink/10 rounded-2xl border border-flow-ink/10 bg-flow-white">
                {sec.items.map(([q, a]) => {
                  const key = `${sec.title}:${q}`
                  const on = open === key
                  return (
                    <div key={key}>
                      <button aria-expanded={on} onClick={() => setOpen(on ? null : key)} className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left text-sm font-semibold">
                        {q}<ChevronDown size={16} className={`shrink-0 transition ${on ? 'rotate-180' : ''}`} aria-hidden="true" />
                      </button>
                      {on && <p className="px-5 pb-4 text-sm leading-6 text-flow-ink/75">{a}</p>}
                    </div>
                  )
                })}
              </div>
            </section>
          ))}
          <section>
            <h2 className="dsp mb-2 text-xl font-bold">Still stuck?</h2>
            <p className="text-sm text-flow-ink/75">Email <a className="underline" href={`mailto:${SUPPORT}?subject=Help%20with%20my%20account`}>{SUPPORT}</a>{email ? ` from ${email}` : ''} and tell us what you were doing and what you saw on screen.</p>
          </section>
        </div>
      </main>
    </div>
  )
}
