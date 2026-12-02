import { useState } from "react";
import { Link } from "react-router-dom";
import { X } from "lucide-react";
import { useUsage } from "../../lib/usage";

const key = (kind, level, cycle) => `yati_usage_banner_${kind}_${level}_${cycle || ""}`;
const dismissed = (k) => { try { return localStorage.getItem(k) === "1"; } catch { return false; } };

/** A bar at the bottom of every dashboard page when credits or Thread minutes pass 80% (and again at 100%). Dismissed for the billing month per level. */
export default function UsageBanner() {
  const u = useUsage();
  const [, force] = useState(0);
  if (u.loading) return null;
  const cycle = u.cycle && u.cycle.startsAt;
  const items = [];
  if (u.credits && u.credits.pct >= 80) items.push({ kind: "credits", pct: u.credits.pct, text: u.credits.pct >= 100 ? "You have used all your Spark credits. Spark pauses until you add credits." : `You have used ${u.credits.pct}% of your Spark credits (${u.credits.left.toLocaleString("en-US")} left). Add credits so Spark keeps working.`, cta: "Add credits" });
  if (u.minutes && u.minutes.pct >= 80) items.push({ kind: "minutes", pct: u.minutes.pct, text: u.minutes.pct >= 100 ? `You have used all ${u.minutes.cap.toLocaleString("en-US")} Thread minutes this month. New recordings pause until your plan resets or you upgrade.` : `You have used ${u.minutes.pct}% of your Thread minutes this month (${u.minutes.used.toLocaleString("en-US")} of ${u.minutes.cap.toLocaleString("en-US")}).`, cta: "See plans" });
  const shown = items.find((i) => !dismissed(key(i.kind, i.pct >= 100 ? 100 : 80, cycle)));
  if (!shown) return null;
  const k = key(shown.kind, shown.pct >= 100 ? 100 : 80, cycle);
  return (
    <div role="status" className={`fixed inset-x-3 bottom-3 z-[70] mx-auto flex max-w-2xl items-center gap-3 rounded-2xl px-4 py-3 text-sm shadow-xl ${shown.pct >= 100 ? "bg-red-600 text-white" : "bg-amber-400 text-black"}`}>
      <span className="flex-1">{shown.text}</span>
      <Link to="/dashboard/plan" className="shrink-0 rounded-full bg-black/85 px-4 py-2 text-xs font-bold text-white">{shown.cta}</Link>
      <button type="button" aria-label="Dismiss" onClick={() => { try { localStorage.setItem(k, "1"); } catch { /* shows again */ } force((n) => n + 1); }} className="shrink-0 opacity-80 hover:opacity-100"><X size={16} aria-hidden="true" /></button>
    </div>
  );
}
