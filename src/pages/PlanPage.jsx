import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  CheckCircle2,
  Clock,
  Mail,
  Info,
  Users,
  HardDrive,
  Cpu,
  Sparkles,
  Lock,
  X,
} from "lucide-react";
import SEO from "../components/SEO";
import Sidebar from "../components/dashboard/Sidebar";
import { useAuth } from "../lib/auth";
import { getEntitlements, getPlans, selectAgents, createSubscriptionCheckout } from "../lib/api";
import { SAMPLE_ENTITLEMENTS } from "../lib/sampleRingData";

const GB = 1024 * 1024 * 1024;

// Real address, confirmed in use elsewhere in this codebase (Order.jsx's
// return-policy copy, Checkout.jsx's payment-failure fallback) — not
// invented for this page. Still used as the CTA for bundles (physical
// hardware, real fulfillment) — the four core plans go through real
// Stripe checkout now (see claude/subscription-entitlement-model.md).
const SUPPORT_EMAIL = "support@yativerse.ai";

// Matches the family in plans.js / Agents.jsx's marketing copy.
const AGENT_LABELS = {
  ai_cmo: { label: "AI CMO", blurb: "Marketing & growth" },
  ai_cro: { label: "AI CRO", blurb: "Revenue & sales" },
  ai_cfo: { label: "AI CFO", blurb: "Finance & runway" },
  ai_coo: { label: "AI COO", blurb: "Operations & systems" },
};

function formatBytes(bytes) {
  if (bytes === null || bytes === undefined) return "—";
  const gb = bytes / GB;
  if (gb >= 1000) {
    const tb = gb / 1000;
    return `${tb % 1 === 0 ? tb : tb.toFixed(1)} TB`;
  }
  return `${gb % 1 === 0 ? gb : gb.toFixed(1)} GB`;
}

function formatTokens(tokens) {
  if (tokens === null || tokens === undefined) return "—";
  if (tokens >= 1_000_000) return `${Math.round(tokens / 1_000_000)}M tokens`;
  if (tokens >= 1_000) return `${Math.round(tokens / 1_000)}K tokens`;
  return `${tokens} tokens`;
}

function daysLeft(isoDate) {
  if (!isoDate) return null;
  const ms = new Date(isoDate).getTime() - Date.now();
  return Math.max(0, Math.ceil(ms / (24 * 60 * 60 * 1000)));
}

// The `trial` tier isn't a real catalog entry (see plans.js) — it mirrors
// Founder's limits as a placeholder. Rather than hardcode "founder" here
// (fragile if that assumption changes), find whichever catalog plan has
// the exact same storage/AI-capacity/agent-slot limits the account is
// actually trialing, so the "matches your trial" ribbon below stays
// correct even if the mirrored plan changes.
function findTrialMirror(catalog, entitlements) {
  if (!catalog?.plans || entitlements?.status !== "trial") return null;
  return (
    catalog.plans.find(
      (p) =>
        p.storageBytes === entitlements.storage?.limitBytes &&
        p.aiCapacityTokens === entitlements.aiCapacity?.limitTokens &&
        p.includedAgentSlots === entitlements.agents?.includedSlots
    ) || null
  );
}

function findCatalogEntry(catalog, planId) {
  if (!catalog || !planId) return null;
  return catalog.plans?.find((p) => p.id === planId) || catalog.bundles?.find((b) => b.id === planId) || null;
}

function mailtoUpgrade(accountEmail, targetPlanName) {
  const subject = encodeURIComponent(`Upgrade to ${targetPlanName}`);
  const body = encodeURIComponent(
    `Hi yAtIverse team,\n\nI'd like to upgrade my account (${accountEmail || "—"}) to ${targetPlanName}.\n\nThanks!`
  );
  return `mailto:${SUPPORT_EMAIL}?subject=${subject}&body=${body}`;
}

function StatusBadge({ status }) {
  const styles = {
    trial: "bg-flow-stone text-flow-ink border-flow-ink/15",
    active: "bg-flow-success/10 text-flow-success border-flow-success/30",
    canceled: "bg-flow-white text-flow-ink/75 border-flow-ink/10",
  };
  const label = { trial: "Free trial", active: "Active", canceled: "Canceled" }[status] || status || "—";
  return (
    <span className={`rounded-full border px-2.5 py-1 text-xs font-semibold ${styles[status] || styles.canceled}`}>
      {label}
    </span>
  );
}

function UsageBar({ icon: Icon, label, usedText, limitText, pct }) {
  const clamped = Math.min(100, Math.max(0, pct || 0));
  const over = pct > 100;
  const warn = pct >= 80;
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between text-sm">
        <span className="flex items-center gap-1.5 font-medium text-flow-ink/75">
          <Icon size={14} />
          {label}
        </span>
        <span className={over ? "text-flow-danger" : "text-flow-ink/75"}>
          {usedText} / {limitText}
        </span>
      </div>
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-flow-white">
        <div
          className={`h-full rounded-full transition-all ${
            over ? "bg-flow-coral" : warn ? "bg-flow-yellow" : "bg-flow-yellow"
          }`}
          style={{ width: `${clamped}%` }}
        />
      </div>
    </div>
  );
}

function PlanCard({ plan, isCurrent, isTrialMirror, accountEmail, onUpgrade, upgrading, upgradeError }) {
  const isBundle = plan.upfrontUsd !== undefined;
  const highlighted = isCurrent || isTrialMirror;
  return (
    <div
      className={`relative flex flex-col overflow-hidden rounded-2xl border p-5 ${
        isCurrent
          ? "border-transparent ring-2 ring-flow-ink bg-flow-stone"
          : isTrialMirror
          ? "border-transparent bg-flow-stone"
          : "border-flow-ink/10 bg-flow-white"
      }`}
    >
      {highlighted && (
        <div
          className={`-mx-5 -mt-5 mb-4 px-5 py-1.5 text-center text-xs font-bold ${
            isCurrent ? "bg-flow-yellow text-flow-ink" : "bg-flow-yellow text-flow-ink"
          }`}
        >
          {isCurrent ? "✓ Your current plan" : "Matches your trial limits"}
        </div>
      )}
      <div className="mb-1 flex items-center justify-between">
        <h4 className="font-display text-sm font-bold text-flow-ink">{plan.name}</h4>
      </div>
      <div className="mb-4 text-2xl font-bold text-flow-ink">
        ${plan.priceMonthlyUsd}
        <span className="text-sm font-normal text-flow-ink/75">/mo</span>
        {isBundle && (
          <div className="mt-0.5 text-xs font-normal text-flow-ink/75">
            + ${plan.upfrontUsd} upfront (hardware)
          </div>
        )}
      </div>
      <ul className="mb-5 space-y-1.5 text-sm text-flow-ink/75">
        <li className="flex items-center gap-1.5">
          <Users size={13} className="text-flow-ink/70" />
          {plan.maxUsers} {plan.maxUsers === 1 ? "user" : "users"}
          {plan.pooled ? " (pooled)" : ""}
        </li>
        <li className="flex items-center gap-1.5">
          <HardDrive size={13} className="text-flow-ink/70" />
          {formatBytes(plan.storageBytes)} storage
        </li>
        <li className="flex items-center gap-1.5">
          <Cpu size={13} className="text-flow-ink/70" />
          {formatTokens(plan.aiCapacityTokens)} AI capacity
        </li>
        <li className="flex items-center gap-1.5">
          <Sparkles size={13} className="text-flow-ink/70" />
          {plan.includedAgentSlots} agent slot{plan.includedAgentSlots === 1 ? "" : "s"}
        </li>
      </ul>
      {isCurrent ? (
        <div className="mt-auto rounded-lg bg-flow-white px-3 py-2 text-center text-xs font-medium text-flow-ink/75">
          This is your plan
        </div>
      ) : isBundle || !onUpgrade ? (
        // Bundles ship physical hardware — real fulfillment, not something
        // a Checkout Session alone handles — so they stay on the honest
        // mailto CTA (see claude/subscription-entitlement-model.md).
        <a
          href={mailtoUpgrade(accountEmail, plan.name)}
          className="mt-auto inline-flex items-center justify-center gap-1.5 rounded-lg border border-transparent px-3 py-2 text-xs font-semibold text-flow-ink transition-colors hover:bg-flow-yellow"
        >
          <Mail size={13} />
          {isBundle ? "Email us about bundles" : "Email us to switch"}
        </a>
      ) : (
        <>
          <button
            type="button"
            onClick={() => onUpgrade(plan.id)}
            disabled={upgrading}
            className="mt-auto inline-flex items-center justify-center gap-1.5 rounded-lg bg-flow-yellow px-3 py-2 text-xs font-semibold text-flow-ink transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {upgrading ? "Redirecting to checkout…" : isTrialMirror ? "Subscribe" : `Upgrade to ${plan.name}`}
          </button>
          {upgradeError && <p className="mt-2 text-xs text-flow-danger">{upgradeError}</p>}
        </>
      )}
    </div>
  );
}

export default function PlanPage() {
  const { email, demo, logout } = useAuth();
  const [entitlements, setEntitlements] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [catalog, setCatalog] = useState(null);
  const [catalogError, setCatalogError] = useState(null);
  const [selected, setSelected] = useState([]);
  const [savingAgents, setSavingAgents] = useState(false);
  const [agentError, setAgentError] = useState(null);
  const [searchParams, setSearchParams] = useSearchParams();
  const [checkoutPlanId, setCheckoutPlanId] = useState(null); // which plan's button is mid-redirect
  const [checkoutError, setCheckoutError] = useState(null); // { planId, message }
  const checkoutResult = searchParams.get("checkout"); // 'success' | 'cancel' | null, set by Stripe's redirect

  useEffect(() => {
    let cancelled = false;

    async function load() {
      if (demo) {
        if (!cancelled) {
          setEntitlements(SAMPLE_ENTITLEMENTS);
          setSelected(SAMPLE_ENTITLEMENTS.agents?.selected || []);
          setLoading(false);
        }
        return;
      }
      try {
        const data = await getEntitlements();
        if (!cancelled) {
          setEntitlements(data);
          setSelected(data.agents?.selected || []);
          setLoading(false);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message);
          setLoading(false);
        }
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [demo]);

  // Public catalog — same call regardless of demo/login, since /api/plans
  // needs no auth. Kept in its own effect/error state so a catalog hiccup
  // never blocks the "your plan" section above from rendering.
  useEffect(() => {
    let cancelled = false;

    async function loadCatalog() {
      try {
        const data = await getPlans();
        if (!cancelled) setCatalog(data);
      } catch (err) {
        if (!cancelled) setCatalogError(err.message);
      }
    }

    loadCatalog();
    return () => {
      cancelled = true;
    };
  }, []);

  // Stripe redirects back here with ?checkout=success once payment
  // completes, but the workspace's planId/status only actually change once
  // stripeWebhookCore.js processes the checkout.session.completed event —
  // that can lag the redirect by a second or two. One short delayed
  // re-fetch covers the common case without polling indefinitely.
  useEffect(() => {
    if (checkoutResult !== "success" || demo) return;
    const t = setTimeout(async () => {
      try {
        const data = await getEntitlements();
        setEntitlements(data);
        setSelected(data.agents?.selected || []);
      } catch {
        // leave whatever's already on screen — the banner already tells
        // them it can take a minute, and a manual refresh always works.
      }
    }, 2000);
    return () => clearTimeout(t);
  }, [checkoutResult, demo]);

  function dismissCheckoutBanner() {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        next.delete("checkout");
        return next;
      },
      { replace: true }
    );
  }

  async function startCheckout(planId) {
    setCheckoutError(null);
    setCheckoutPlanId(planId);
    try {
      const { url } = await createSubscriptionCheckout(planId);
      window.location.href = url;
    } catch (err) {
      setCheckoutError({ planId, message: err.message });
      setCheckoutPlanId(null);
    }
  }

  async function toggleAgent(agentId) {
    if (demo || !entitlements?.isOwner || savingAgents) return;
    const totalSlots = entitlements.agents?.totalSlots || 0;
    const isSelected = selected.includes(agentId);
    const next = isSelected ? selected.filter((id) => id !== agentId) : [...selected, agentId];

    if (!isSelected && next.length > totalSlots) {
      setAgentError(
        `Your plan includes ${totalSlots} agent slot${totalSlots === 1 ? "" : "s"} — unselect one first, or add an agent slot below.`
      );
      return;
    }

    const prev = selected;
    setSelected(next);
    setSavingAgents(true);
    setAgentError(null);
    try {
      await selectAgents(next);
    } catch (err) {
      setSelected(prev);
      setAgentError(err.message);
    } finally {
      setSavingAgents(false);
    }
  }

  const trialDays = entitlements?.status === "trial" ? daysLeft(entitlements.trialEndsAt) : null;
  const totalSlots = entitlements?.agents?.totalSlots || 0;
  const canManageAgents = !demo && entitlements?.isOwner && totalSlots > 0;
  const trialMirror = findTrialMirror(catalog, entitlements);
  const currentCatalogEntry = entitlements ? findCatalogEntry(catalog, entitlements.planId) : null;

  return (
    <div className="flex min-h-screen bg-flow-cream font-body text-flow-ink">
      <SEO title="Your Plan — yAtIverse" description="Your subscription, usage, and AI agents." />
      <Sidebar onLogout={logout} planLabel={entitlements?.planName} planStatus={entitlements?.status} />

      <main className="flex-1 px-5 py-8 sm:px-8 lg:px-10">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="dsp text-[2.25rem] font-bold text-flow-ink sm:text-[3rem]">Your Plan</h1>
            <p className="mt-0.5 text-sm text-flow-ink/75">{email}</p>
          </div>
        </div>

        {checkoutResult === "success" && (
          <div className="mb-6 flex items-start justify-between gap-3 rounded-xl border border-flow-success/30 bg-flow-success/10 px-4 py-3 text-sm text-flow-success">
            <span className="flex items-start gap-2">
              <CheckCircle2 size={16} className="mt-0.5 shrink-0" />
              Payment received — your plan updates here within a minute or two once Stripe confirms it. Refresh
              if it doesn't show up right away.
            </span>
            <button onClick={dismissCheckoutBanner} className="shrink-0 text-flow-success hover:text-flow-success">
              <X size={15} />
            </button>
          </div>
        )}
        {checkoutResult === "cancel" && (
          <div className="mb-6 flex items-start justify-between gap-3 rounded-xl border border-flow-ink/10 bg-flow-white px-4 py-3 text-sm text-flow-ink/75">
            <span>Checkout canceled — nothing was charged, no changes made.</span>
            <button onClick={dismissCheckoutBanner} className="shrink-0 text-flow-ink/70 hover:text-flow-ink">
              <X size={15} />
            </button>
          </div>
        )}

        {(demo || error) && (
          <div className="mb-6 flex items-start gap-2.5 rounded-xl border border-flow-ink/15 bg-flow-stone px-4 py-3 text-sm text-flow-ink">
            <Info size={16} className="mt-0.5 shrink-0" />
            <span>
              {error
                ? `Couldn't reach yati-api (${error}) — showing what we can.`
                : "Sample data — this is demo mode. Log in with a real account to see your actual plan and usage."}
            </span>
          </div>
        )}

        {loading ? (
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            {[0, 1].map((i) => (
              <div key={i} className="h-56 animate-pulse rounded-2xl bg-flow-white" />
            ))}
          </div>
        ) : entitlements ? (
          <>
            {/* Current plan + usage — redesigned Sept 18 to actually answer
                "which plan am I on" at a glance: a large, high-contrast
                hero instead of a small inline heading, plus (for trial
                accounts) an explicit note about which real plan the trial
                mirrors, since nothing in the comparison grid below used to
                highlight anything for a trial account. */}
            <section className="relative overflow-hidden rounded-flow-md bg-flow-yellow p-7 md:rounded-flow-lg sm:p-10">
              <div className="mb-3 text-sm font-semibold">
                Your current plan
              </div>
              <div className="flex flex-wrap items-end gap-x-3 gap-y-1">
                <h2 className="dsp text-[2.75rem] font-bold leading-none text-flow-ink sm:text-[4rem]">
                  {entitlements.planName || "No plan"}
                </h2>
                {currentCatalogEntry && (
                  <span className="pb-0.5 text-lg font-semibold text-flow-ink/75">
                    ${currentCatalogEntry.priceMonthlyUsd}/mo
                  </span>
                )}
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-3">
                <StatusBadge status={entitlements.status} />
                {trialDays !== null && (
                  <span className="flex items-center gap-1.5 text-xs font-medium text-flow-ink/75">
                    <Clock size={13} />
                    {trialDays === 0 ? "Trial ends today" : `${trialDays} day${trialDays === 1 ? "" : "s"} left in trial`}
                  </span>
                )}
              </div>

              {entitlements.status === "trial" && trialMirror && (
                <p className="mt-3 text-sm text-flow-ink/75">
                  Free trial, using the same limits as{" "}
                  <strong className="font-semibold text-flow-ink/75">{trialMirror.name}</strong> — marked below.
                </p>
              )}

              <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2">
                <UsageBar
                  icon={HardDrive}
                  label="Storage"
                  usedText={formatBytes(entitlements.storage?.usedBytes)}
                  limitText={formatBytes(entitlements.storage?.limitBytes)}
                  pct={entitlements.storage?.usedPct}
                />
                <UsageBar
                  icon={Cpu}
                  label="AI capacity"
                  usedText={formatTokens(entitlements.aiCapacity?.usedTokens)}
                  limitText={formatTokens(entitlements.aiCapacity?.limitTokens)}
                  pct={entitlements.aiCapacity?.usedPct}
                />
              </div>

              {(entitlements.storage?.approachingLimit || entitlements.aiCapacity?.approachingLimit) && (
                <div className="mt-4 flex items-start gap-2 rounded-lg bg-flow-stone px-3 py-2 text-xs text-flow-ink">
                  <Info size={13} className="mt-0.5 shrink-0" />
                  You're approaching a plan limit — see the comparison below if you'd like more room.
                </div>
              )}

              {entitlements.maxUsers > 1 && (
                <div className="mt-5 border-t border-flow-ink/10 pt-4">
                  <div className="mb-2 flex items-center gap-1.5 text-sm font-medium text-flow-ink/75">
                    <Users size={14} />
                    Team ({entitlements.members?.length || 0} of {entitlements.maxUsers})
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {(entitlements.members || []).map((m) => (
                      <span key={m} className="rounded-full bg-flow-white px-2.5 py-1 text-xs text-flow-ink/75">
                        {m}
                        {m === entitlements.ownerEmail ? " · owner" : ""}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </section>

            {/* Agents */}
            <section className="mt-5 rounded-flow-md bg-flow-white p-6">
              <div className="mb-1 flex items-center gap-1.5">
                <Sparkles size={16} className="text-flow-ink" />
                <h2 className="dsp text-xl font-bold text-flow-ink">AI Agents</h2>
              </div>

              {totalSlots === 0 ? (
                <p className="mt-2 flex items-start gap-2 text-sm text-flow-ink/75">
                  <Lock size={14} className="mt-0.5 shrink-0" />
                  Your current plan doesn't include any agent slots — see the comparison below to upgrade.
                </p>
              ) : (
                <>
                  <p className="mt-1 text-sm text-flow-ink/75">
                    {selected.length} of {totalSlots} slot{totalSlots === 1 ? "" : "s"} filled
                    {!entitlements.isOwner && !demo ? " · only the plan owner can change this" : ""}
                  </p>

                  <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    {Object.entries(AGENT_LABELS).map(([id, meta]) => {
                      const checked = selected.includes(id);
                      return (
                        <label
                          key={id}
                          className={`flex cursor-pointer items-start gap-3 rounded-xl border px-3.5 py-3 transition-colors ${
                            checked
                              ? "border-transparent bg-flow-stone"
                              : "border-flow-ink/10 bg-flow-white hover:bg-flow-ink/[0.05]"
                          } ${!canManageAgents ? "cursor-default opacity-70" : ""}`}
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            disabled={!canManageAgents || savingAgents}
                            onChange={() => toggleAgent(id)}
                            className="mt-0.5 accent-flow-ink"
                          />
                          <span>
                            <span className="block text-sm font-semibold text-flow-ink">{meta.label}</span>
                            <span className="block text-xs text-flow-ink/75">{meta.blurb}</span>
                          </span>
                        </label>
                      );
                    })}
                  </div>

                  {agentError && <p className="mt-3 text-sm text-flow-danger">{agentError}</p>}

                  {catalog?.addOns && (
                    <p className="mt-4 text-xs text-flow-ink/70">
                      Need more slots?{" "}
                      {Object.values(catalog.addOns).map((addOn, i) => (
                        <span key={addOn.id}>
                          {i > 0 ? " · " : ""}
                          <a
                            href={mailtoUpgrade(email, addOn.name)}
                            className="text-flow-ink hover:underline"
                          >
                            {addOn.name} (+${addOn.priceMonthlyUsd}/mo, +{addOn.extraAgentSlots} slot{addOn.extraAgentSlots === 1 ? "" : "s"})
                          </a>
                        </span>
                      ))}
                    </p>
                  )}
                </>
              )}
            </section>
          </>
        ) : null}

        {/* Plan comparison */}
        <div className="mb-3 mt-8 text-xs font-semibold text-flow-ink/70">
          All plans
        </div>
        {catalogError ? (
          <p className="text-sm text-flow-ink/70">Couldn't load the plan catalog ({catalogError}).</p>
        ) : !catalog ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="h-72 animate-pulse rounded-2xl bg-flow-white" />
            ))}
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
              {catalog.plans.map((plan) => (
                <PlanCard
                  key={plan.id}
                  plan={plan}
                  isCurrent={entitlements?.planId === plan.id}
                  isTrialMirror={trialMirror?.id === plan.id}
                  accountEmail={email}
                  onUpgrade={startCheckout}
                  upgrading={checkoutPlanId === plan.id}
                  upgradeError={checkoutError?.planId === plan.id ? checkoutError.message : null}
                />
              ))}
            </div>

            {catalog.bundles?.length > 0 && (
              <>
                <div className="mb-3 mt-6 text-xs font-semibold text-flow-ink/70">
                  Hardware + subscription bundles
                </div>
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
                  {catalog.bundles.map((bundle) => (
                    <PlanCard
                      key={bundle.id}
                      plan={bundle}
                      isCurrent={entitlements?.planId === bundle.id}
                      accountEmail={email}
                    />
                  ))}
                </div>
              </>
            )}
          </>
        )}

        <p className="mt-8 flex items-start gap-2 text-xs text-flow-ink/70">
          <Info size={13} className="mt-0.5 shrink-0" />
          "Upgrade" on Signal/Founder/Startup/Scale opens a real, secure Stripe checkout. Bundles ship physical
          hardware, so those go through our team for now — "Email us about bundles" opens a pre-filled email to{" "}
          {SUPPORT_EMAIL}, not a charge.
        </p>
      </main>
    </div>
  );
}
