/**
 * Which level of the dashboard a person's plan unlocks.
 *   basic: record and transcribe with Thread, connect accounts, previews of the rest
 *   full:  a Thread plan (Starter included): inbox with drafts, sent and email, meeting prep
 *   spark: a Spark plan: also the Spark sales agent, Contacts and Deals
 * Mirrors ACCESS_ROWS in catalog.js. Plans from before the levels existed have no `product`
 * and keep everything they had.
 */
export function levelOf(ent) {
  if (!ent) return null
  if (ent.accessReason === 'bypass') return 'spark'
  const l = ent.product?.level
  if (l === 'full+spark') return 'spark'
  if (l === 'full') return 'full'
  if (l === 'basic') return 'basic'
  return ent.founderOS ? 'spark' : 'basic'
}

const RANK = { basic: 0, full: 1, spark: 2 }
export function atLeast(level, needed) {
  return level != null && RANK[level] >= RANK[needed]
}
