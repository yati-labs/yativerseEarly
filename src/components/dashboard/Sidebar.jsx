import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  LayoutGrid,
  CreditCard,
  Sparkles,
  Users,
  TrendingUp,
  Settings,
  Lock,
  LogOut,
  Mic,
  Inbox,
  Package,
  LifeBuoy,
  Menu,
  X,
} from "lucide-react";
import { useAuth } from "../../lib/auth";
import { useEntitlements } from "../../lib/useEntitlements";
import { levelOf, atLeast } from "../../lib/accessLevel";
import { countUnreadReplies, REPLIES_CHANGED_EVENT } from "../../lib/foundersApi";
import { AiConsentPrompt } from "./AiConsent";
import GuidedTour from "./GuidedTour";
import UsageBanner from "./UsageBanner";
import UpgradeBanner from "./UpgradeBanner";
import useFlowTheme from "../flow/useFlowTheme";

// Same order as the app (Today, Spark, Inbox, Thread, More). `needs` is the plan level that
// opens the page: "full" = a Thread plan, "spark" = a Spark plan. Inbox opens for everyone
// (Basic sees a preview).
const LIVE_ITEMS = [
  { icon: LayoutGrid,  label: "Overview",  to: "/dashboard" },
  { icon: Sparkles,    label: "Spark",     to: "/dashboard/spark",    needs: "spark" },
  { icon: Inbox,       label: "Inbox",     to: "/dashboard/inbox",    badge: "replies" },
  { icon: Mic,         label: "Meetings",  to: "/dashboard/meetings" },
  { icon: Users,       label: "Contacts",  to: "/dashboard/contacts", needs: "spark" },
  { icon: TrendingUp,  label: "Deals",     to: "/dashboard/deals",    needs: "spark" },
  { icon: CreditCard,  label: "Plan",      to: "/dashboard/plan" },
  { icon: Settings,    label: "Settings",  to: "/dashboard/settings" },
  { icon: LifeBuoy,    label: "Help",      to: "/dashboard/help" },
];

const DISABLED_ITEMS = [
  "Priorities",
  "Venture Pulse",
  "Systems & Devices",
  "Privacy & Trust",
];

// Same status→color mapping as StatusBadge in PlanPage.jsx — kept in sync
// deliberately so "trial" always reads gold, "active" always green, etc.
// wherever a plan indicator shows up in the dashboard.
/** Unread replies to sent emails, refreshed every minute and whenever replies are checked or read. */
function useUnreadReplies(enabled) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (!enabled) return undefined;
    let cancelled = false;
    const load = () => countUnreadReplies()
      .then((r) => { if (!cancelled) setCount(r.unread || 0); })
      .catch(() => {});
    load();
    const timer = setInterval(load, 60_000);
    window.addEventListener(REPLIES_CHANGED_EVENT, load);
    return () => { cancelled = true; clearInterval(timer); window.removeEventListener(REPLIES_CHANGED_EVENT, load); };
  }, [enabled]);
  return count;
}

const PLAN_PILL_STYLES = {
  trial: "border-transparent bg-flow-yellow text-flow-ink",
  active: "border-flow-success/30 bg-flow-success/10 text-flow-success",
  canceled: "border-flow-ink/10 bg-flow-white text-flow-ink/75",
};

export default function Sidebar({ onLogout, planLabel, planStatus }) {
  useFlowTheme();
  const { pathname } = useLocation();
  const { data: entitlements } = useEntitlements();
  const level = levelOf(entitlements); // null while loading: nothing shows as locked yet, to avoid a flash
  // Team members (ADMIN_EMAILS on the server) also see the Orders page.
  const items = entitlements?.isAdmin ? [...LIVE_ITEMS, { icon: Package, label: "Admin: Orders", to: "/dashboard/admin" }] : LIVE_ITEMS;
  const { demo, email } = useAuth();
  const unreadReplies = useUnreadReplies(!demo && atLeast(level, "full"));
  const [menuOpen, setMenuOpen] = useState(false);
  useEffect(() => { setMenuOpen(false); }, [pathname]);
  useEffect(() => {
    document.body.classList.add("has-mobile-nav");
    return () => document.body.classList.remove("has-mobile-nav");
  }, []);

  const renderNav = (drawer) => (
      <nav className="flex flex-col gap-1">
        {items.map(({ icon: Icon, label, to, needs, badge }) => {
          const locked = needs && level != null && !atLeast(level, needs);
          const active = to && pathname === to;

          if (locked) {
            return (
              <div
                key={label}
                data-tour={drawer ? undefined : label.toLowerCase()}
                title={needs === "spark" ? "Part of a Spark plan" : "Upgrade your plan to unlock"}
                className="flex cursor-not-allowed items-center gap-3 rounded-full px-4 py-2.5 text-sm text-flow-ink/70"
              >
                <Lock size={15} />
                {label}
              </div>
            );
          }

          const className = `flex items-center gap-3 rounded-full px-4 py-2.5 text-sm font-medium transition ${
            active ? "bg-flow-ink text-flow-cream" : "text-flow-ink hover:bg-flow-ink/[0.06]"
          }`;
          return to ? (
            <Link key={label} to={to} className={className} data-tour={drawer ? undefined : label.toLowerCase()} onClick={drawer ? () => setMenuOpen(false) : undefined}>
              <Icon size={17} />
              {label}
              {badge === "replies" && unreadReplies > 0 && (
                <span
                  title={`${unreadReplies} unread repl${unreadReplies === 1 ? "y" : "ies"}`}
                  className="ml-auto min-w-[1.25rem] rounded-full bg-flow-coral px-1.5 text-center text-xs font-semibold leading-5 text-flow-ink"
                >
                  {unreadReplies}
                </span>
              )}
            </Link>
          ) : (
            <button key={label} className={className}>
              <Icon size={17} />
              {label}
            </button>
          );
        })}

        <div className="mb-1 mt-6 px-4 text-xs font-semibold text-flow-ink/75">
          Coming soon
        </div>
        {DISABLED_ITEMS.map((label) => (
          <div
            key={label}
            className="flex cursor-not-allowed items-center gap-3 rounded-full px-4 py-2.5 text-sm text-flow-ink/70"
          >
            <Lock size={15} />
            {label}
          </div>
        ))}
      </nav>
  );

  return (
    <>
    <aside className="hidden w-64 shrink-0 flex-col border-r border-flow-ink/10 bg-flow-cream p-5 lg:flex">
      <Link to="/" className="mb-5 flex items-center gap-2 px-1">
        <img src="/logo.jpeg" alt="yAtIverse" className="h-10 w-10 rounded-full object-contain" />
        <span className="text-sm font-bold leading-tight text-flow-ink">
          Founder Command Center
        </span>
      </Link>

      <div className="mb-4 flex items-center justify-between gap-2 px-1 text-xs text-flow-ink/75">
        <span className="truncate" title={email || ""}>{email || "Signed in"}</span>
        <button type="button" onClick={onLogout} className="inline-flex shrink-0 items-center gap-1 font-semibold text-flow-ink underline">
          <LogOut size={13} aria-hidden="true" /> Log out
        </button>
      </div>

      {planLabel && (
        <Link
          to="/dashboard/plan"
          className={`mb-5 flex items-center justify-between gap-2 rounded-full border px-4 py-2 text-xs font-semibold transition hover:border-flow-ink/30 ${
            PLAN_PILL_STYLES[planStatus] || PLAN_PILL_STYLES.canceled
          }`}
        >
          <span className="truncate">{planLabel}</span>
          <span className="shrink-0 text-xs font-medium opacity-70">
            Plan
          </span>
        </Link>
      )}

      {renderNav(false)}

    </aside>

    {/* Phones and small tablets: a top bar with a menu button, and a slide-in menu with the same items. */}
    <header className="fixed inset-x-0 top-0 z-40 flex h-14 items-center justify-between gap-3 border-b border-flow-ink/10 bg-flow-cream px-4 lg:hidden">
      <button type="button" aria-label="Open menu" aria-expanded={menuOpen} onClick={() => setMenuOpen(true)} className="inline-flex h-10 w-10 items-center justify-center rounded-full hover:bg-flow-ink/[0.06]">
        <Menu size={22} aria-hidden="true" />
      </button>
      <Link to="/dashboard" className="flex items-center gap-2">
        <img src="/logo.jpeg" alt="" className="h-8 w-8 rounded-full object-contain" />
        <span className="text-sm font-bold text-flow-ink">yAtIverse</span>
      </Link>
      {planLabel ? <Link to="/dashboard/plan" className="max-w-[40%] truncate rounded-full border border-flow-ink/15 px-3 py-1.5 text-xs font-semibold text-flow-ink">{planLabel}</Link> : <span className="w-10" />}
    </header>
    {menuOpen && (
      <div className="fixed inset-0 z-[60] lg:hidden" role="dialog" aria-modal="true" aria-label="Menu">
        <button type="button" aria-label="Close menu" className="absolute inset-0 bg-black/45" onClick={() => setMenuOpen(false)} />
        <div className="relative flex h-full w-[82%] max-w-xs flex-col overflow-y-auto bg-flow-cream p-5 shadow-2xl">
          <div className="mb-4 flex items-center justify-between">
            <span className="text-sm font-bold text-flow-ink">Founder Command Center</span>
            <button type="button" aria-label="Close menu" onClick={() => setMenuOpen(false)} className="inline-flex h-9 w-9 items-center justify-center rounded-full hover:bg-flow-ink/[0.06]"><X size={20} aria-hidden="true" /></button>
          </div>
          <p className="mb-4 truncate px-1 text-xs text-flow-ink/75">{email || "Signed in"}</p>
          {renderNav(true)}
          <button type="button" onClick={onLogout} className="mt-6 inline-flex items-center gap-2 rounded-full border border-flow-ink/20 px-4 py-2.5 text-sm font-semibold text-flow-ink">
            <LogOut size={16} aria-hidden="true" /> Log out
          </button>
        </div>
      </div>
    )}
    {/* Every dashboard page has the sidebar, so the consent prompt lives here (outside the
        aside, which is hidden on small screens). */}
    <AiConsentPrompt />
    <GuidedTour />
    {!demo && <UsageBanner />}
    {!demo && <UpgradeBanner />}
    </>
  );
}
