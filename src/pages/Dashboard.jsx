import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowUpRight,
  BarChart3,
  Cpu,
  Inbox,
  Info,
  ListChecks,
  Mail,
  Mic,
  ShieldCheck,
  TrendingUp,
  Users,
} from "lucide-react";
import SEO from "../components/SEO";
import Sidebar from "../components/dashboard/Sidebar";
import TopBar from "../components/dashboard/TopBar";
import UsageMeters from "../components/dashboard/UsageMeters";
import ComingSoonCard from "../components/dashboard/ComingSoonCard";
import AgentsLaunchCard from "../components/dashboard/AgentsLaunchCard";
import { useAuth } from "../lib/auth";
import { levelOf, atLeast } from "../lib/accessLevel";
import { getEntitlements } from "../lib/api";
import { SAMPLE_ENTITLEMENTS } from "../lib/sampleRingData";

// Ring is out of the current lineup, so the overview no longer loads or shows Ring data
// (StepsCard / WorkoutsCard stay in the repo for when it returns).
const SHORTCUTS = [
  { icon: Mic, label: "Meetings", desc: "Recordings, transcripts and notes.", to: "/dashboard/meetings" },
  { icon: Inbox, label: "Inbox", desc: "Drafts to approve, sent emails and today's email.", to: "/dashboard/inbox" },
  { icon: TrendingUp, label: "Deals", desc: "Your pipeline and what is stuck.", to: "/dashboard/deals", needs: "spark" },
  { icon: Users, label: "Contacts", desc: "Everyone you are working with.", to: "/dashboard/contacts", needs: "spark" },
];

const COMING_SOON = [
  {
    icon: ListChecks,
    title: "Today's Priorities",
    phase: "Phase 2",
    description: "Founder OS Lite turns your calendar and meetings into one daily brief.",
  },
  {
    icon: BarChart3,
    title: "Venture Pulse",
    phase: "Phase 4+",
    description: "MRR, runway, and growth — once a financial data source is connected.",
  },
  {
    icon: Cpu,
    title: "Systems & Devices",
    phase: "Phase 4+",
    description: "yAtI Flow Thread devices and multi-device health, as they launch.",
  },
  {
    icon: ShieldCheck,
    title: "Privacy & Trust",
    phase: "Phase 5",
    description: "A single control center for data exposure, access, and encryption status.",
  },
];

export default function Dashboard() {
  const { email, demo, logout } = useAuth();
  const [entitlements, setEntitlements] = useState(null);

  useEffect(() => {
    let cancelled = false;

    async function loadEntitlements() {
      if (demo) {
        if (!cancelled) setEntitlements(SAMPLE_ENTITLEMENTS);
        return;
      }
      try {
        const data = await getEntitlements();
        if (!cancelled) setEntitlements(data);
      } catch {
        if (!cancelled) {
          setEntitlements({ planName: null, agents: { hasAnyAccess: false } });
        }
      }
    }

    loadEntitlements();
    return () => {
      cancelled = true;
    };
  }, [demo]);

  return (
    <div className="flex min-h-screen bg-flow-cream font-body text-flow-ink">
      <SEO title="Dashboard — yAtIverse" description="Your Founder Command Center." />
      <Sidebar onLogout={logout} planLabel={entitlements?.planName} planStatus={entitlements?.status} />

      <main className="flex-1 px-5 py-8 sm:px-8 lg:px-10">
        <TopBar email={email} onLogout={logout} />

        {demo && (
          <div className="mb-6 flex items-start gap-2.5 rounded-2xl bg-flow-stone px-4 py-3 text-sm text-flow-ink">
            <Info size={16} className="mt-0.5 shrink-0" />
            <span>Sample data. This is demo mode; sign in with a real account to see your own workspace.</span>
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
          {entitlements ? (
            <AgentsLaunchCard
              locked={!atLeast(levelOf(entitlements), "spark")}
              planName={entitlements.planName}
              className="h-full"
            />
          ) : (
            <div className="h-64 animate-pulse rounded-flow-md bg-flow-white" />
          )}

          <section aria-labelledby="jump-in" className="rounded-flow-md bg-flow-white p-6 sm:p-7">
            <h2 id="jump-in" className="dsp text-[1.75rem] font-bold">Jump back in</h2>
            <ul className="mt-4 divide-y divide-flow-ink/10">
              {SHORTCUTS.map(({ icon: Icon, label, desc, to, needs }) => {
                const locked = needs && entitlements && !atLeast(levelOf(entitlements), needs);
                return (
                  <li key={label}>
                    <Link to={locked ? "/dashboard/plan" : to} className="group flex items-center gap-4 py-3.5">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-flow-stone transition group-hover:bg-flow-yellow">
                        <Icon size={18} aria-hidden="true" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block font-semibold">{label}</span>
                        <span className="block text-sm text-flow-ink/75">{locked ? "Included with a Spark plan." : desc}</span>
                      </span>
                      <ArrowUpRight size={18} className="shrink-0 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>
        </div>

        {!demo && <UsageMeters className="mt-4" />}

        <h2 className="mb-3 mt-10 text-sm font-semibold text-flow-ink/75">Coming in later phases</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {COMING_SOON.map((c) => (
            <ComingSoonCard key={c.title} {...c} />
          ))}
        </div>
      </main>
    </div>
  );
}
