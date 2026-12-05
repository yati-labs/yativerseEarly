// Words for the "your free period / six months ends soon" bar, from GET /api/entitlements -> product.upgradeReminder:
// { kind: 'starter' | 'enrollment', planId, endsAt, daysLeft, monthlyAfter }. The server sends emails at the same 30, 7 and 1 days.

/** Which reminder this is: 30, 7 or 1 days before the end. A dismissed bar comes back at the next stage. */
export const stageFor = (daysLeft) => (daysLeft <= 1 ? 1 : daysLeft <= 7 ? 7 : 30)

const day = (iso) => new Date(iso).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' })
const when = (n) => (n <= 1 ? 'tomorrow' : `in ${n} days`)

export function reminderText(r) {
  if (!r || !r.endsAt) return null
  const date = day(r.endsAt)
  return r.kind === 'starter'
    ? { text: `Your free Starter plan ends ${when(r.daysLeft)}, on ${date}. After that it is $${r.monthlyAfter} a month on your card unless you upgrade or cancel.`, cta: 'Choose a plan' }
    : { text: `Your six-month plan ends ${when(r.daysLeft)}, on ${date}. It then continues month to month at $${r.monthlyAfter} a month.`, cta: 'See your options' }
}
