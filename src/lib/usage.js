import { useEffect, useState } from 'react'
import { getSparkWallet } from './api'
import { getMeetingUsage, listMeetings } from './foundersApi'
import { useEntitlements } from './useEntitlements'

let cache = null // { at, key, value }
const MAX_AGE = 120_000

/**
 * What the person has used this billing month: Spark credits (owner of a Spark Business plan) and Thread minutes (a plan with a minute limit).
 * Returns { credits: { left, used, total, pct }|null, minutes: { used, cap, pct }|null, cycle: { startsAt, endsAt }|null, loading }.
 * 1 credit = $0.20 of usage. Quietly returns nothing for a part it cannot read, so the page never breaks because of a meter.
 */
export function useUsage() {
  const { data: ent } = useEntitlements()
  const p = ent && ent.product
  const key = p ? `${(p.planIds || []).join('+')}|${p.cycle && p.cycle.startsAt}|${p.limits && p.limits.captureMinutes}` : null
  const [state, setState] = useState(cache && cache.key === key ? cache.value : { loading: true })

  useEffect(() => {
    if (!p || !key) return undefined
    if (cache && cache.key === key && Date.now() - cache.at < MAX_AGE) { setState(cache.value); return undefined }
    let off = false
    ;(async () => {
      const value = { credits: null, minutes: null, cycle: p.cycle || null, loading: false }
      const jobs = []
      if (p.spark && p.spark.usageBased) {
        jobs.push(getSparkWallet().then((r) => {
          const w = r && r.wallet
          if (!w) return
          const left = Number(w.availableDollars) / 0.2
          const used = Number(w.spentThisCycleDollars) / 0.2
          const total = left + used
          value.credits = { left: Math.round(left), used: Math.round(used), total: Math.round(total), pct: total > 0 ? Math.min(100, Math.round((used / total) * 100)) : 0 }
        }).catch(() => {}))
      }
      const cap = p.limits && p.limits.captureMinutes
      if (cap > 0 && p.planIds && p.planIds.some((id) => id.startsWith('capture'))) {
        // The server's own count (the same one the plan limit enforces). Until that is deployed, add up the recent meetings here.
        jobs.push(getMeetingUsage().then((r) => {
          const used = Math.round(Number(r.minutes_used) || 0)
          value.minutes = { used, cap, pct: Math.min(100, Math.round((used / cap) * 100)) }
        }).catch(() => listMeetings().then((r) => {
          const list = Array.isArray(r) ? r : (r && (r.meetings || r.items)) || []
          const since = p.cycle && p.cycle.startsAt ? Date.parse(p.cycle.startsAt) : 0
          const secs = list.reduce((a, m) => (Date.parse(m.created_at || m.recorded_at || 0) >= since ? a + (Number(m.duration_seconds) || 0) : a), 0)
          const used = Math.round(secs / 60)
          value.minutes = { used, cap, pct: Math.min(100, Math.round((used / cap) * 100)) }
        })).catch(() => {}))
      }
      await Promise.all(jobs)
      cache = { at: Date.now(), key, value }
      if (!off) setState(value)
    })()
    return () => { off = true }
  }, [key]) // eslint-disable-line react-hooks/exhaustive-deps

  return state
}
