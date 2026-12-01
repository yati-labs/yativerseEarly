import { useSearchParams, Link } from "react-router-dom";
import { Lock } from "lucide-react";
import Sidebar from "../../components/dashboard/Sidebar";
import { useAuth } from "../../lib/auth";
import { useEntitlements } from "../../lib/useEntitlements";
import { levelOf, atLeast } from "../../lib/accessLevel";
import DraftsPage from "./DraftsPage";
import InboxPage from "./InboxPage";

const TABS = [
  ["drafts", "Drafts"],
  ["sent", "Sent"],
  ["email", "Email"],
];

/** Same shape as the app's Inbox: Drafts to approve, Sent with replies, and today's Email. */
export default function InboxHub() {
  const { logout } = useAuth();
  const { data: ent, loading } = useEntitlements();
  const [params, setParams] = useSearchParams();
  const tab = TABS.some(([k]) => k === params.get("tab")) ? params.get("tab") : "drafts";
  const level = levelOf(ent);
  const unlocked = atLeast(level, "full");

  function pick(key) {
    const next = new URLSearchParams(params);
    next.set("tab", key);
    next.delete("draft");
    setParams(next, { replace: true });
  }

  return (
    <div className="flex min-h-screen bg-flow-cream font-body text-flow-ink">
      <Sidebar onLogout={logout} planLabel={ent?.planName} planStatus={ent?.status} />
      <main className="min-w-0 flex-1 px-5 py-8 sm:px-8 lg:px-10">
        <h1 className="dsp text-[2.25rem] font-bold text-flow-ink sm:text-[3rem]">Inbox</h1>
        <p className="mb-5 mt-1 text-sm text-flow-ink/75">
          Drafts wait for your approval. Nothing is sent on its own.
        </p>

        <div className="mb-6 flex gap-1 rounded-xl border border-flow-ink/10 bg-flow-white p-1 text-xs font-semibold sm:inline-flex">
          {TABS.map(([key, label]) => (
            <button
              key={key}
              onClick={() => pick(key)}
              className={`flex flex-1 items-center justify-center gap-2 rounded-lg px-4 py-2 transition sm:flex-none ${
                tab === key ? "bg-flow-ink/[0.06] text-flow-ink" : "text-flow-ink/75 hover:text-flow-ink"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {loading || !ent ? null : !unlocked ? (
          <>
            <div className="mb-6 flex items-start gap-3 rounded-2xl border border-flow-ink/15 bg-flow-stone px-5 py-4 text-sm">
              <Lock size={16} className="mt-0.5 shrink-0" />
              <div>
                <p className="font-semibold">Your inbox assistant is part of a Thread plan.</p>
                <p className="mt-1 text-flow-ink/75">
                  {tab === "email"
                    ? "Here is a preview with sample emails. "
                    : "Drafts and sent emails open with a Thread plan. "}
                  <Link to="/dashboard/plan" className="font-semibold underline">See plans</Link>
                </p>
              </div>
            </div>
            {tab === "email" && <InboxPage embedded preview />}
          </>
        ) : tab === "email" ? (
          <InboxPage embedded />
        ) : (
          <DraftsPage embedded forcedTab={tab === "sent" ? "sent" : "pending"} />
        )}
      </main>
    </div>
  );
}
