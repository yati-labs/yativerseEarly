import { Link } from "react-router-dom";
import { useUsage } from "../../lib/usage";

const fmt = (n) => Number(n).toLocaleString("en-US");
const day = (iso) => (iso ? new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric" }) : "");

export function Meter({ label, value, pct, note }) {
  const tone = pct >= 100 ? "bg-red-500" : pct >= 80 ? "bg-amber-500" : "bg-flow-ink";
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3 text-sm">
        <span className="font-semibold">{label}</span>
        <span className="text-flow-ink/75">{value}</span>
      </div>
      <div role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct} className="mt-2 h-2.5 overflow-hidden rounded-full bg-flow-ink/10">
        <div className={`h-full rounded-full ${tone}`} style={{ width: `${Math.max(2, pct)}%` }} />
      </div>
      {note && <p className="mt-1 text-xs text-flow-ink/65">{note}</p>}
    </div>
  );
}

/** Credits and Thread minutes used this billing month. Shows nothing if the plan has neither. */
export default function UsageMeters({ className = "" }) {
  const u = useUsage();
  if (u.loading || (!u.credits && !u.minutes)) return null;
  const resets = u.cycle && u.cycle.endsAt ? `Resets ${day(u.cycle.endsAt)}` : "";
  return (
    <section aria-label="Usage this month" className={`rounded-flow-md bg-flow-white p-6 ${className}`}>
      <div className="mb-4 flex items-baseline justify-between gap-3">
        <h2 className="dsp text-[1.5rem] font-bold">Your usage</h2>
        <Link to="/dashboard/plan" className="text-sm font-semibold underline">Plan and credits</Link>
      </div>
      <div className="space-y-5">
        {u.credits && <Meter label="Spark credits" value={`${fmt(u.credits.left)} left of ${fmt(u.credits.total)}`} pct={u.credits.pct} note={resets ? `${resets}. Credits you add last 12 months.` : undefined} />}
        {u.minutes && <Meter label="Thread minutes" value={`${fmt(u.minutes.used)} of ${fmt(u.minutes.cap)} used`} pct={u.minutes.pct} note={resets} />}
      </div>
    </section>
  );
}
