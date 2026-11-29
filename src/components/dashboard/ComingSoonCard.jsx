import { Lock } from "lucide-react";

// Renders a card in the same visual system as the live dashboard cards, but inert —
// used for every dashboard section that isn't built yet (AI Agents, Venture Pulse,
// Priorities, Systems & Devices, Privacy & Trust). Never fabricates data for these;
// it only ever shows the "coming in Phase N" label from the rollout plan.
export default function ComingSoonCard({ icon: Icon, title, phase, description, className = "" }) {
  return (
    <div
      className={`relative rounded-flow-md bg-flow-stone p-6 ${className}`}
    >
      <div className="absolute right-5 top-5 flex items-center gap-1.5 rounded-full bg-flow-white px-2.5 py-1 text-xs font-semibold text-flow-ink">
        <Lock size={11} />
        {phase}
      </div>
      <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-flow-white text-flow-ink">
        <Icon size={18} />
      </div>
      <h3 className="dsp text-xl font-bold">{title}</h3>
      <p className="mt-1.5 text-sm leading-relaxed text-flow-ink/75">{description}</p>
    </div>
  );
}
