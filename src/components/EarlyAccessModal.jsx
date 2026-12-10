import { useEffect, useRef } from "react";
import { X } from "lucide-react";
import WaitlistForm from "./WaitlistForm";
import { track } from "../lib/tracking";

// A small early-access dialog: one email field. Opens as a bottom sheet on phones and a centred card on larger screens.
// `where` tags which trigger opened it (sticky, popup, pricing...) so we can see what converts.
export default function EarlyAccessModal({ open, where, name, onClose, onJoined, title, body }) {
  const ref = useRef(null);
  useEffect(() => {
    if (!open) return;
    const prev = document.activeElement;
    const onKey = (e) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    ref.current?.querySelector("input[type=email]")?.focus();
    return () => { document.removeEventListener("keydown", onKey); document.body.style.overflow = ""; prev?.focus?.(); };
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-[#21200b]/50 p-0 md:items-center md:p-6" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div ref={ref} role="dialog" aria-modal="true" aria-labelledby="ea-title" className="relative w-full max-w-md rounded-t-[2rem] bg-[#f7f3f0] p-6 pb-8 md:rounded-[2rem] md:p-8">
        <button type="button" onClick={onClose} aria-label="Close" className="absolute right-3 top-3 flex h-11 w-11 items-center justify-center rounded-full hover:bg-[#21200b]/[0.06]"><X size={20} aria-hidden="true" /></button>
        <h2 id="ea-title" className="dsp pr-10 text-2xl font-bold">{title || `Get early access to ${name}`}</h2>
        <p className="mt-2 text-sm opacity-80">{body || "Leave your email and we will tell you the moment you can start. Free to join. No card needed."}</p>
        <div className="mt-5">
          <WaitlistForm where={`${name.toLowerCase()}-${where}`} source={`${name.toLowerCase()}-${where}`} model={name} askLocation={false} cta="Get early access" tone="light"
            successText="Done. We will email you as soon as you can start." onSuccess={() => { track("early_access_modal_join", { where }); onJoined?.(); }} />
        </div>
      </div>
    </div>
  );
}
