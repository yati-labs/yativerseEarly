import { useEffect, useMemo, useState } from "react"
import { Link, useSearchParams } from "react-router-dom"
import { Bluetooth, BatteryCharging, Download, LifeBuoy, Mic, UserRound, Sparkles } from "lucide-react"
import SEO from "../components/SEO"
import { track } from "../lib/tracking"
import { cleanSource, detectPlatform, setupUrl, storeButtons, SUPPORT_EMAIL, APP_LINKS } from "../lib/appLinks"

// The page behind the QR code in the Thread manual (yativerse.ai/app). One job: get a person from the box to a paired Thread.
// Phone first: the right store button is the first thing on the page; a laptop visitor gets a QR to scan instead.

const STEPS = [
  { Icon: BatteryCharging, title: "Charge your Thread", body: "Charge it fully before the first use. The manual in the box shows the charger and how long it takes." },
  { Icon: Download, title: "Get the yAtI app", body: "Download the app on your phone (button above).", id: "download" },
  { Icon: UserRound, title: "Sign in", body: "Create your account with email, Google, or Sign in with Apple on iPhone. Read and accept the Terms when asked." },
  { Icon: Bluetooth, title: "Pair your Thread", body: "Switch the Thread on and hold it close to your phone. In the app open the Thread tab and tap Pair Thread. Allow Bluetooth when your phone asks." },
  { Icon: Mic, title: "Record something", body: "Your recordings sync to the app and turn into notes, summaries and action items you can edit." },
  { Icon: Sparkles, title: "Take the tour", body: "In the app, open More and tap Take the tour. It shows you each tab in under a minute." },
]

const FIXES = [
  ["The app says \"No Thread found\"", "Make sure the Thread is switched on and charged, and hold it right next to your phone. Check that Bluetooth is on, and that yAtI is allowed to use it in your phone's settings."],
  ["It paired before but will not connect now", "In the app open the Thread tab, choose Unpair Thread, then pair again. Recordings still on the Thread stay on it."],
  ["I did not get the sign-in or reset email", "Check your spam folder, then try again from the sign-in screen."],
]

function QrForPhone({ url }) {
  const [svg, setSvg] = useState("")
  useEffect(() => {
    let off = false
    import("../lib/qrImage").then((m) => m.qrSvg(url)).then((s) => { if (!off) setSvg(s) }).catch(() => {})
    return () => { off = true }
  }, [url])
  if (!svg) return null
  return <div role="img" aria-label="QR code for this page" className="h-40 w-40 shrink-0 rounded-xl bg-white p-1 [&>svg]:h-full [&>svg]:w-full" dangerouslySetInnerHTML={{ __html: svg }} />
}

export default function AppSetup() {
  const [params] = useSearchParams()
  const source = cleanSource(params.get("s"))
  const platform = useMemo(() => (typeof navigator === "undefined" ? "desktop" : detectPlatform(navigator.userAgent, navigator.maxTouchPoints)), [])
  const { primary, others } = storeButtons(platform, APP_LINKS)
  const anyLink = Boolean(primary) || others.length > 0
  const btn = "inline-flex min-h-[52px] items-center justify-center rounded-full bg-flow-ink px-6 py-3 text-base font-bold text-white"
  const btn2 = "inline-flex min-h-[44px] items-center justify-center rounded-full border border-flow-ink/25 px-5 py-2.5 text-sm font-semibold text-flow-ink"

  useEffect(() => { track("app_setup_view", { source, platform }) }, [source, platform])
  const click = (id) => track("app_download_click", { source, platform, store: id })

  return (
    <>
      <SEO title="Set up your Thread" description="Download the yAtI app and pair your Thread in a few minutes." path="/app" />
      <main className="min-h-screen bg-flow-cream text-flow-ink">
        <div className="mx-auto max-w-xl px-5 pb-16 pt-8">
          <Link to="/" className="inline-block"><img src="/logo.png" alt="yAtIverse" className="h-9 w-auto" /></Link>
          <h1 className="dsp mt-8 text-4xl font-bold leading-tight">Set up your Thread</h1>
          <p className="mt-3 text-lg text-flow-ink/80">Get the app and pair your Thread. About five minutes.</p>

          <section className="mt-8 rounded-3xl bg-white p-6 shadow-sm" aria-labelledby="dl">
            <h2 id="dl" className="text-xl font-bold">Download the app</h2>
            {primary && (
              <div className="mt-4 flex flex-col gap-3">
                <a className={btn} href={primary.url} onClick={() => click(primary.id)}>{primary.label}</a>
                {others.map((b) => <a key={b.id} className={btn2} href={b.url} onClick={() => click(b.id)}>{b.label}</a>)}
              </div>
            )}
            {!primary && platform === "desktop" && (
              <div className="mt-4 flex flex-col gap-5 sm:flex-row sm:items-center">
                <QrForPhone url={setupUrl("desktop")} />
                <div>
                  <p className="font-semibold">Open this page on your phone</p>
                  <p className="mt-1 text-sm text-flow-ink/75">Point your phone camera at the code, then download the app from there.</p>
                  {others.length > 0 && <div className="mt-3 flex flex-wrap gap-2">{others.map((b) => <a key={b.id} className={btn2} href={b.url} onClick={() => click(b.id)}>{b.label}</a>)}</div>}
                </div>
              </div>
            )}
            {!primary && platform !== "desktop" && (
              <p className="mt-3 text-flow-ink/80">{anyLink ? "Use the button below for your phone." : <>The app is not in the store for your phone yet. Email <a className="underline" href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a> and we will send you a link.</>}</p>
            )}
            <p className="mt-4 text-xs text-flow-ink/65">The app is free. Your plan unlocks recording time and Spark; see yativerse.ai/order.</p>
          </section>

          <h2 className="dsp mt-12 text-2xl font-bold">Getting started</h2>
          <ol className="mt-5 space-y-4">
            {STEPS.map((s, i) => (
              <li key={s.title} className="flex gap-4 rounded-2xl bg-white/70 p-4">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-flow-ink text-sm font-bold text-white" aria-hidden="true">{i + 1}</span>
                <div>
                  <h3 className="flex items-center gap-2 font-bold"><s.Icon size={18} aria-hidden="true" />{s.title}</h3>
                  <p className="mt-1 text-sm text-flow-ink/80">{s.body}</p>
                </div>
              </li>
            ))}
          </ol>

          <h2 className="dsp mt-12 text-2xl font-bold">If something is not working</h2>
          <div className="mt-4 divide-y divide-flow-ink/10 rounded-2xl bg-white/70">
            {FIXES.map(([q, a]) => (
              <details key={q} className="group p-4">
                <summary className="cursor-pointer list-none font-semibold">{q}</summary>
                <p className="mt-2 text-sm text-flow-ink/80">{a}</p>
              </details>
            ))}
          </div>

          <p className="mt-10 flex items-start gap-2 text-sm text-flow-ink/80"><LifeBuoy size={18} className="mt-0.5 shrink-0" aria-hidden="true" /><span>Still stuck? Email <a className="underline" href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a> and tell us your phone model.</span></p>
          <p className="mt-6 text-xs text-flow-ink/60"><Link className="underline" to="/privacy-policy">Privacy</Link> · <Link className="underline" to="/terms">Terms</Link> · <Link className="underline" to="/returns">Returns and support</Link></p>
        </div>
      </main>
    </>
  )
}
