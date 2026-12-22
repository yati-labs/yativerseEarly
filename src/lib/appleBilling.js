/** Which plans Apple bills (bought in the iPhone app), from GET /api/entitlements -> product.billing. */
export function appleBilled(product) {
  const by = (k) => product?.billing?.[k]?.by === 'apple'
  return { thread: by('thread'), spark: by('spark') }
}

/** "Your Thread plan is billed by Apple and renews on ... Change or cancel it on your iPhone ..." */
export function appleBilledText(product, fmtDate) {
  const a = appleBilled(product)
  const one = (name, b) => `${name} is billed by Apple and ${b.autoRenew === false ? 'ends' : 'renews'} on ${fmtDate(b.renewsAt)}.`
  const parts = []
  if (a.thread) parts.push(one('Your Thread plan', product.billing.thread))
  if (a.spark) parts.push(one('Spark', product.billing.spark))
  if (!parts.length) return ''
  return `${parts.join(' ')} To change or cancel, open Settings on your iPhone, tap your name, then Subscriptions.`
}
