import { useState } from "react";
import { getAttribution, track } from "../lib/tracking";
import { joinWaitlist } from "../lib/api";
import { US_STATES } from "../lib/usStates";

const field = "w-full rounded-lg border border-white/15 bg-white/[0.06] px-4 py-3 text-white outline-none focus:border-brand-gold";
const fieldLight = "w-full rounded-xl border border-[#21200b]/15 bg-white px-4 py-3 text-[#21200b] outline-none focus:border-[#21200b]";

// Shared waitlist form. `source` tags each signup by campaign.
// Optional: askPhone (device select), model + onModelChange (model select), askConsent (marketing checkbox),
// tone="light" for light backgrounds.
export default function WaitlistForm({ where, source, askPhone = false, model, onModelChange, askConsent = false, askLocation = true, stacked = false, cta = "Join the waitlist", note, successText, onStart, onSuccess, tone = "dark" }) {
  const light = tone === "light";
  const fld = light ? fieldLight : field;
  const sub = light ? "text-[#21200b]/60" : "text-white/65";
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [usState, setUsState] = useState("");
  const [zip, setZip] = useState("");
  const [consent, setConsent] = useState(false);
  const [honeypot, setHoneypot] = useState(""); // hidden; only bots fill it
  const [status, setStatus] = useState("idle"); // idle | loading | success | error

  async function submit(e) {
    e.preventDefault();
    setStatus("loading");
    try {
      await joinWaitlist({
        email, phone, model, ...(askLocation ? { state: usState, zip: zip.trim() } : {}), marketing_consent: consent, company: honeypot, source,
        form_location: where, landing: window.location.pathname, ...getAttribution(),
      });
      setStatus("success");
      try { localStorage.setItem("yati_wl_joined", "1"); } catch { /* ignore */ }
      track("waitlist_join", { location: where, phone, model });
      onSuccess?.(where, model);
    } catch {
      setStatus("error");
    }
  }

  if (status === "success") {
    return (
      <p role="status" className={`rounded-xl border p-4 ${light ? "border-[#21200b]/15 bg-white text-[#21200b]" : "border-brand-teal/30 bg-brand-teal/10 text-white"}`}>
        {successText || "You are on the list. We will email you when orders open."}
      </p>
    );
  }

  return (
    <form
      onSubmit={submit}
      onFocus={() => { if (!sessionStorage.getItem("yati_wl_started")) { sessionStorage.setItem("yati_wl_started", "1"); track("waitlist_start", { location: where }); onStart?.(where); } }}
      className="w-full max-w-lg"
    >
      <input type="text" name="company" tabIndex={-1} autoComplete="off" aria-hidden="true" value={honeypot} onChange={(e) => setHoneypot(e.target.value)} className="absolute -left-[9999px] h-0 w-0 opacity-0" />
      <div className={stacked || askLocation ? "flex flex-col gap-4" : "flex flex-col gap-3 sm:flex-row"}>
        <div className={stacked ? "" : "min-w-0 flex-1"}>
          <label className={stacked ? "mb-1.5 block text-sm" : "sr-only"} htmlFor={`email-${where}`}>Email address</label>
          <input id={`email-${where}`} type="email" required autoComplete="email" placeholder="you@company.com"
            value={email} onChange={(e) => setEmail(e.target.value)}
            className={stacked ? fld : light ? "w-full rounded-full border border-[#21200b]/15 bg-white px-5 py-3.5 text-[#21200b] placeholder-[#21200b]/40 outline-none focus:border-[#21200b]" : "w-full rounded-full border border-white/15 bg-white/[0.06] px-5 py-3.5 text-white placeholder-white/35 outline-none focus:border-brand-purple"} />
        </div>
        {askLocation && (
          <div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1.5 block text-sm" htmlFor={`state-${where}`}>State</label>
                <div className="relative">
                  <select id={`state-${where}`} required autoComplete="address-level1" value={usState} onChange={(e) => setUsState(e.target.value)} className={`${fld} appearance-none pr-10 ${usState ? "" : light ? "text-[#21200b]/45" : "text-white/55"}`}>
                    <option value="">Choose</option>
                    {US_STATES.map(([code, name]) => <option key={code} value={code} className="bg-white text-[#21200b]">{name}</option>)}
                  </select>
                  <svg aria-hidden="true" viewBox="0 0 20 20" className={`pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 ${light ? "text-[#21200b]/60" : "text-white/60"}`} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 8l5 5 5-5" /></svg>
                </div>
              </div>
              <div>
                <label className="mb-1.5 block text-sm" htmlFor={`zip-${where}`}>ZIP code</label>
                <input id={`zip-${where}`} type="text" required inputMode="numeric" autoComplete="postal-code" pattern="\d{5}(-\d{4})?" maxLength={10} placeholder="78701"
                  title="5-digit ZIP code" value={zip} onChange={(e) => setZip(e.target.value)} className={fld} />
              </div>
            </div>
            <p className={`mt-1.5 text-xs ${sub}`}>We ship in the US only.</p>
          </div>
        )}
        {onModelChange && (
          <div>
            <label className="mb-1.5 block text-sm" htmlFor={`model-${where}`}>Which model interests you?</label>
            <select id={`model-${where}`} value={model} onChange={(e) => onModelChange(e.target.value)} className={fld}>
              {["Not sure yet", "Thread Max", "Thread One", "Both"].map((m) => <option key={m}>{m}</option>)}
            </select>
          </div>
        )}
        {askPhone && (
          <div>
            <label className="mb-1.5 block text-sm" htmlFor={`phone-${where}`}>Your device <span className={light ? "text-[#21200b]/45" : "text-white/45"}>(optional)</span></label>
            <select id={`phone-${where}`} value={phone} onChange={(e) => setPhone(e.target.value)} className={fld}>
              <option value="">Prefer not to say</option>
              <option>iPhone</option><option>Mac</option><option value="Android">Android (planned)</option>
            </select>
          </div>
        )}
        {askConsent && (
          <label className={`flex items-start gap-3 text-sm ${sub}`}>
            <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-1 accent-[#C9A84C]" />
            <span>Email me product and launch updates (optional). See our <a href="/privacy-policy" className="underline">Privacy Policy</a>.</span>
          </label>
        )}
        <button type="submit" disabled={status === "loading"} className={light ? "inline-flex items-center justify-center rounded-full bg-[#21200b] px-7 py-3.5 font-semibold text-[#f7f3f0] transition hover:bg-black disabled:opacity-50" : "btn-primary justify-center disabled:opacity-50"}>
          {status === "loading" ? "Joining…" : cta}
        </button>
      </div>
      {!askConsent && (
        <p className={`mt-3 text-xs leading-5 ${sub}`}>
          {note || "We will email you about launch timing and availability."} Unsubscribe anytime. See our <a href="/privacy-policy" className="underline">Privacy Policy</a>.
        </p>
      )}
      {status === "error" && <p role="alert" className="mt-3 text-sm text-brand-rose">We could not save that. Check your email address and try again.</p>}
    </form>
  );
}
