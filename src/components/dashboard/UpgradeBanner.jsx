import { useState } from "react";
import { Link } from "react-router-dom";
import { X } from "lucide-react";
import { useEntitlements } from "../../lib/useEntitlements";
import { useUsage } from "../../lib/usage";
import { reminderText, stageFor } from "../../lib/upgradeReminder";

const key = (planId, endsAt, stage) => `yati_upgrade_banner_${planId}_${String(endsAt || "").slice(0, 10)}_${stage}`;
const dismissed = (k) => { try { return localStorage.getItem(k) === "1"; } catch { return false; } };

/** A bar on every dashboard page in the last 30 days of a six-month enrollment. Dismissed per reminder (30, 7, 1 days). */
export default function UpgradeBanner() {
  const { data: ent } = useEntitlements();
  const u = useUsage();
  const [, force] = useState(0);
  const r = ent && ent.product ? ent.product.upgradeReminder : null;
  const words = reminderText(r);
  if (!words) return null;
  // The usage bar uses the same spot; it goes first.
  if ((u.credits && u.credits.pct >= 80) || (u.minutes && u.minutes.pct >= 80)) return null;
  const k = key(r.planId, r.endsAt, stageFor(r.daysLeft));
  if (dismissed(k)) return null;
  return (
    <div role="status" className="fixed inset-x-3 bottom-3 z-[70] mx-auto flex max-w-2xl items-center gap-3 rounded-2xl bg-flow-ink px-4 py-3 text-sm text-white shadow-xl">
      <span className="flex-1">{words.text}</span>
      <Link to="/dashboard/plan" className="shrink-0 rounded-full bg-white px-4 py-2 text-xs font-bold text-flow-ink">{words.cta}</Link>
      <button type="button" aria-label="Dismiss" onClick={() => { try { localStorage.setItem(k, "1"); } catch { /* shows again */ } force((n) => n + 1); }} className="shrink-0 opacity-80 hover:opacity-100"><X size={16} aria-hidden="true" /></button>
    </div>
  );
}
