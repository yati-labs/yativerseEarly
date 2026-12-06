import { useEffect, useMemo, useState } from "react"
import { Link, useSearchParams } from "react-router-dom"
import { Bluetooth, BatteryCharging, Download, LifeBuoy, Mic, UserRound } from "lucide-react"
import SEO from "../components/SEO"
import { track } from "../lib/tracking"
import { cleanSource, detectPlatform, setupUrl, storeButtons, SUPPORT_EMAIL, APP_LINKS } from "../lib/appLinks"

// The page behind the QR code in the Thread manual (yativerse.ai/app). One job: get a person from the box to a paired Thread.
// Phone first: the right store button is the first thing on the page; a laptop visitor gets a QR to scan instead.

// Short on purpose: five quick steps, then dropdowns for the details. The wording follows the supplier's manual
// until our own manual is ready; check each line against the real device before launch.
const STEPS = [
  { Icon: BatteryCharging, title: "Charge your Thread", body: "Use the magnetic charging cable. The light flashes red while charging and stays solid red when full." },
  { Icon: Download, title: "Get the yAtI app", body: "Download the app on your phone (button above)." },
  { Icon: UserRound, title: "Sign in", body: "Create your account with email, Google, or Sign in with Apple on iPhone. Read and accept the Terms when asked." },
  { Icon: Bluetooth, title: "Pair your Thread", body: "Press and hold the power switch for 3 seconds until the light flashes red and blue 3 times. Keep it close to your phone, then in the app open the Thread tab and tap Pair Thread. Allow Bluetooth when asked. When pairing works, the light stays blue." },
  { Icon: Mic, title: "Record", body: "Push the recording button up to start. Push it down to stop; the recording saves by itself and syncs to the app." },
]

const LIGHTS = [
  ["Charging", "Red flashes every second; solid red when full"],
  ["Switching on or off", "Red and blue flash 3 times together"],
  ["Not connected to your phone", "Blue flashes every second; while recording, red flashes every 5 seconds"],
  ["Connected to your phone", "Blue stays solid; while recording, solid blue and red flashes every 5 seconds"],
  ["Connected to a computer by USB", "Red and blue flash together every second"],
  ["Memory full or error", "Red and blue take turns flashing every second"],
]

const MORE = [
  ["What the lights mean", (
    <ul className="space-y-1.5">
      {LIGHTS.map(([k, v]) => <li key={k}><strong>{k}:</strong> {v}</li>)}
    </ul>
  )],
  ["Switching on and off", (
    <ul className="list-disc space-y-1.5 pl-5">
      <li>Press and hold the power switch for 3 seconds to switch on or off.</li>
      <li>It switches itself off after 3 minutes without use.</li>
      <li>Do not look for it in your phone's Bluetooth settings. Connect it from inside the yAtI app, with your phone's Bluetooth turned on.</li>
    </ul>
  )],
  ["Recording from the app", (
    <ul className="list-disc space-y-1.5 pl-5">
      <li>Open the app and tap Record. Tap once to pause and again to resume. Tap Save to finish.</li>
      <li>Keep the Thread connected to the app while recording.</li>
      <li>When you switch the Thread off and on again, it reconnects by itself. You do not need to pair again.</li>
    </ul>
  )],
  ["Unpair or move to another phone", (
    <p>In the app, open the Thread tab and choose Unpair Thread. Recordings still on the Thread stay on it. After that you can pair it with another phone.</p>
  )],
  ["Copy files with a computer", (
    <ul className="list-disc space-y-1.5 pl-5">
      <li>Connect the Thread to your computer with the USB cable. It switches on by itself and shows up as a drive.</li>
      <li>The first time, wait until the computer recognises it, then drag and drop files.</li>
      <li>Never unplug it while files are copying, or you can lose data.</li>
    </ul>
  )],
  ["Something is not working", (
    <ul className="list-disc space-y-1.5 pl-5">
      <li><strong>"No Thread found":</strong> make sure it is switched on and charged, hold it right next to your phone, and check that Bluetooth is on and the yAtI app is allowed to use it in your phone settings.</li>
      <li><strong>It paired before but will not connect now:</strong> unpair it in the app, then pair again.</li>
      <li><strong>Red and blue taking turns:</strong> the memory is full or has an error. Copy your files off with a computer, then try again.</li>
    </ul>
  )],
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
          <Link to="/" className="inline-block"><img src="/logo.jpeg" alt="yAtIverse" className="h-14 w-14 rounded-2xl object-contain" /></Link>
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
          <ol className="mt-5 space-y-3">
            {STEPS.map((s, i) => (
              <li key={s.title} className="flex gap-4 rounded-2xl bg-white/70 p-4">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-flow-ink text-sm font-bold text-white" aria-hidden="true">{i + 1}</span>
                <div>
                  <h3 className="flex items-center gap-2 font-bold"><s.Icon size={18} aria-hidden="true" />{s.title}</h3>
                  <p className="mt-1 text-sm text-flow-ink/80">{s.body}</p>
                </div>
              </li>
            ))}
          </ol>

          <h2 className="dsp mt-10 text-2xl font-bold">More help</h2>
          <div className="mt-4 divide-y divide-flow-ink/10 rounded-2xl bg-white/70">
            {MORE.map(([q, a]) => (
              <details key={q} className="group p-4">
                <summary className="cursor-pointer list-none font-semibold after:float-right after:content-['+'] group-open:after:content-['\2212']">{q}</summary>
                <div className="mt-3 text-sm text-flow-ink/80">{a}</div>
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
