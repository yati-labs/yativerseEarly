import { Sparkles, ArrowUpRight, Lock } from "lucide-react";
import { Link } from "react-router-dom";

export default function AgentsLaunchCard({ className = "", locked = false, planName = null }) {
  if (locked) {
    return (
      <div
        className={`relative rounded-flow-md bg-flow-stone p-7 ${className}`}
      >
        <div className="absolute right-5 top-5 flex items-center gap-1.5 rounded-full bg-flow-white px-2.5 py-1 text-xs font-semibold text-flow-ink">
          <Lock size={11} />
          Locked
        </div>
        <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-flow-white text-flow-ink/75">
          <Sparkles size={18} />
        </div>
        <h3 className="dsp text-[1.75rem] font-bold">AI Agents</h3>
        <p className="mt-1.5 text-sm leading-relaxed text-flow-ink/75">
          {planName
            ? `Your ${planName} plan doesn't include AI Agents yet. `
            : "AI Agents aren't included on your current plan. "}
          Upgrade to Founder or higher to unlock 2 agents (CMO, CRO, CFO, COO).
        </p>
        <Link
          to="/agents"
          className="mt-4 inline-flex items-center gap-1 text-sm font-semibold underline decoration-flow-ink/30 underline-offset-[3px] transition hover:decoration-flow-ink"
        >
          See what AI Agents can do
          <ArrowUpRight size={14} />
        </Link>
      </div>
    );
  }

  return (
    <Link
      to="/dashboard/agents"
      className={`group relative block rounded-flow-md bg-flow-lilac p-7 transition-colors ${className}`}
    >
      <div className="mb-6 flex h-11 w-11 items-center justify-center rounded-full bg-flow-ink text-flow-cream">
        <Sparkles size={18} />
      </div>
      <h3 className="dsp text-[1.75rem] font-bold text-flow-ink">AI Agents</h3>
      <p className="mt-1.5 text-sm leading-relaxed text-flow-ink/75">
        {planName ? `${planName} plan · ` : ""}
        Revenue, outreach, and deal coaching agents — all inside your dashboard.
      </p>
      <div className="mt-6 inline-flex items-center gap-1.5 rounded-full bg-flow-ink px-5 py-2.5 text-sm font-semibold text-flow-cream transition group-hover:bg-black">
        Open AI Agents
        <ArrowUpRight size={14} className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
      </div>
    </Link>
  );
}
