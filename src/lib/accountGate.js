// Pure helpers for the account deletion and Terms screens (tested in test/accountGate.test.mjs).

export const GRACE_DAYS = 14

/** The date a deletion requested now would happen. The server counts in UTC days, so this does too. */
export function deleteOnDate(from = new Date()) {
  const d = new Date(Date.UTC(from.getUTCFullYear(), from.getUTCMonth(), from.getUTCDate() + GRACE_DAYS))
  return d.toISOString().slice(0, 10)
}

/** '2026-12-18' -> 'December 18, 2026' */
export function formatDay(iso) {
  if (!iso) return ''
  return new Date(`${String(iso).slice(0, 10)}T12:00:00Z`).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' })
}

/** The person must type DELETE (any case, spaces around are ignored) before the delete buttons work. */
export const deleteConfirmed = (typed) => String(typed || '').trim().toUpperCase() === 'DELETE'

/**
 * What stands between the person and the dashboard, from GET /api/entitlements:
 * 'pending' (deletion scheduled: show only Restore), 'terms' (a Terms version to accept), or null.
 */
export function gateFor(entitlements) {
  if (!entitlements) return null
  if (entitlements.deletionStatus === 'pending_deletion') return 'pending'
  if (entitlements.termsRequired && entitlements.termsVersion) return 'terms'
  return null
}
