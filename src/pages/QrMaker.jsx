import { useEffect, useMemo, useState } from "react"
import SEO from "../components/SEO"
import { cleanSource, setupUrl } from "../lib/appLinks"
import { qrPng, qrSvg } from "../lib/qrImage"

// Internal helper (not linked anywhere, not indexed): makes the QR code for the device manual, at yativerse.ai/app/qr.
// The code only carries a short web address, so it never needs reprinting when the app or the page changes.

function save(name, blob) {
  const a = document.createElement("a")
  a.href = URL.createObjectURL(blob)
  a.download = name
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 2000)
}

export default function QrMaker() {
  const [label, setLabel] = useState("manual")
  const url = useMemo(() => setupUrl(label), [label])
  const [svg, setSvg] = useState("")
  useEffect(() => { let off = false; qrSvg(url).then((s) => { if (!off) setSvg(s) }); return () => { off = true } }, [url])
  const file = `thread-manual-qr-${cleanSource(label)}`

  return (
    <>
      <SEO title="QR code for the device manual" description="Internal tool." path="/app/qr" noindex />
      <main className="min-h-screen bg-flow-cream px-5 py-10 text-flow-ink">
        <div className="mx-auto max-w-2xl">
          <h1 className="dsp text-3xl font-bold">QR code for the device manual</h1>
          <p className="mt-2 text-flow-ink/80">Scanning it opens the setup page: app download and getting started.</p>

          <div className="mt-6 grid gap-6 sm:grid-cols-[220px,1fr]">
            <div role="img" aria-label={`QR code for ${url}`} className="aspect-square w-full max-w-[220px] rounded-xl bg-white [&>svg]:h-full [&>svg]:w-full" dangerouslySetInnerHTML={{ __html: svg }} />
            <div>
              <label className="block text-sm font-semibold" htmlFor="lbl">Where will it be printed? (a short word)</label>
              <input id="lbl" value={label} onChange={(e) => setLabel(e.target.value)} maxLength={24} className="mt-1 w-full rounded-xl border border-flow-ink/25 bg-white px-3 py-2" />
              <p className="mt-2 break-all text-sm text-flow-ink/75">The code opens <strong>{url}</strong>. The word after <code>s=</code> shows up in our analytics, so you can see how many people scanned the manual versus a box insert.</p>
              <div className="mt-4 flex flex-wrap gap-3">
                <button type="button" className="rounded-full bg-flow-ink px-5 py-3 font-bold text-white" onClick={() => save(`${file}.svg`, new Blob([svg], { type: "image/svg+xml" }))}>Download for print (SVG)</button>
                <button type="button" className="rounded-full border border-flow-ink/25 px-5 py-3 font-semibold" onClick={async () => { const d = await qrPng(url, 1200); const r = await fetch(d); save(`${file}.png`, await r.blob()) }}>Download picture (PNG)</button>
              </div>
            </div>
          </div>

          <h2 className="dsp mt-10 text-xl font-bold">Before it goes to print</h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-flow-ink/85">
            <li>Give the SVG to the manual designer. It stays sharp at any size; the PNG is only for previews.</li>
            <li>Print it at least 20 mm (about ¾ inch) wide, black on a white background. Do not recolor, stretch, round the corners or put a logo on it.</li>
            <li>Keep the white border around it (about 4 squares wide). Text or lines touching the code can stop it from scanning.</li>
            <li>Put a short line beside it: "Scan to download the app and set up your Thread, or go to yativerse.ai/app". The web address is the backup if the code is scuffed.</li>
            <li>Test the printed proof with two different phones (one iPhone, one Android), in normal room light, before the full run.</li>
          </ul>
        </div>
      </main>
    </>
  )
}
