/**
 * Single source of truth for what /order shows. Mirrors "YATI Thread Limited Time Pricing v2" and "Website and
 * marketing pricing" (29 Nov 2026; project doc: pricing-v2-thread-offer-2026-11-29.md). Prices are whole dollars, USD,
 * before tax and shipping.
 * The server (yati-api) must hold the same catalog and is the only thing that decides what a customer is charged.
 */

const env = (typeof import.meta !== 'undefined' && import.meta.env) || {}

// Feature flags. All default off (except showReferencePrices), so /order stays parked until each is switched on in the host's env settings.
export const FLAGS = {
  ordersEnabled: env.VITE_ORDERS_ENABLED === 'true', // the /order route renders (otherwise it redirects)
  ordersOpen: env.VITE_ORDERS_OPEN === 'true',       // buyers can start checkout (Dec 25)
  planCheckout: env.VITE_PLAN_CHECKOUT === 'true',   // device + plan orders can be bought (needs the subscription backend)
  // Original prices ($19/$29/$49) crossed out beside the Starter/Plus/Pro enrollment prices. On by owner decision (29 Nov);
  // set VITE_SHOW_REFERENCE_PRICES=false to hide them. Keep evidence that these were the genuine regular prices.
  showReferencePrices: env.VITE_SHOW_REFERENCE_PRICES !== 'false',
  policyApproved: env.VITE_POLICY_APPROVED === 'true', // returns and cancellation terms approved: removes the draft banner, allows indexing
}

export const LAUNCH_LABEL = 'Dec 25'
export const PROMO_END_LABEL = 'Jan 30' // holiday price ends here; confirmed by Aseem 2026-12-07 (can be extended)

// Optional policy text. Shown only when set, so nothing is invented. Fill before orders open.
export const POLICY = {
  returns: '',          // device returns and defects
  warranty: '',
  deliveryEstimate: 'Ships within 2-3 business days.', // confirmed by Aseem 2026-12-07
  cancellation: '',     // Capture commitment cancellation / early termination / renewal
  basicLimitNote: '',   // fair-use limit on device-only transcription (open item)
}

// What standard US shipping would cost a customer. Shown struck through beside "Free shipping"; no shipping is ever charged.
// Keep this equal to what shipping genuinely costs us, and remove the strike-through when the free-shipping offer ends.
export const SHIPPING_STANDARD = 7.45

export const FOUNDER_OS_VALUE = 60 // estimated $/month benefit value, never a former selling price

export const DEVICES = [
  { id: 'thread-one', name: 'Thread One', form: 'Slim aluminum card', blurb: 'Slides in with your cards and notes. Ready when conversation happens.', image: '/flow/thread-one.jpg', w: 225, h: 495, standalone: 149, committed: 119 },
  { id: 'thread-max', name: 'Thread Max', form: 'Wearable capsule', blurb: 'Clips on and stays with you. For days full of conversations.', image: '/flow/thread-max.jpg', w: 230, h: 405, standalone: 179, committed: 149 },
]

// Thread plans (limited-time enrollment). `reference` is the crossed-out comparison price only; nobody is billed it.
// Internal ids keep the old "capture-*" names so they match the server.
export const CAPTURE = [
  { id: 'capture-starter', name: 'Starter plan', price: 0, reference: 19, minutes: '300 minutes a month', storage: '2 GB', credits: 10 },
  { id: 'capture-plus', name: 'Plus plan', price: 19, reference: 29, minutes: '1,800 minutes a month', storage: '5 GB', credits: 10 },
  { id: 'capture-pro', name: 'Pro plan', price: 29, reference: 49, minutes: 'Unlimited transcription minutes', storage: '15 GB', credits: 10 },
]

// Spark Business: priced per named user. creditPerUser is the server's internal dollar figure for the 250 credits each user
// gets every month; show it with toCredits, never as dollars. Keep in sync with yati-api orderPricing.js.
export const SPARK = [
  { id: 'spark-business', name: 'Spark Business', perUser: true, price: 249, intro: 125, feedback: 174, creditPerUser: 50, minUsers: 1, maxUsers: 5, storage: '2 GB', credits: 200 },
]
// Spark Starter and Spark Growth are no longer sold. Accounts that already have them keep them, so the dashboard still needs their names.
export const LEGACY_SPARK = [
  { id: 'spark-starter', name: 'Spark Starter', price: 449 },
  { id: 'spark-growth', name: 'Spark Growth', price: 849 },
]

// Spark Scale is by quote only. Shown for information; it is never added to a cart.
export const SPARK_SCALE = { name: 'Spark Scale', minUsers: 6, blurb: 'Tailored CRM, revenue and operational workflows.' }

export const SPARK_COPY = {
  headline: 'Spark Business',
  price: '$249 per user per month',
  tagline: 'Your AI sales agent for prospecting and outreach.',
  bullets: ['Researches companies and contacts', 'Drafts outreach you approve before it sends', 'Keeps your CRM up to date'],
  credit: 'Includes 250 usage credits per user, every month. Add more any time.',
  covers: 'Your $249 pays for the Spark sales agent seat: prospect research, outreach drafts, CRM updates and team support. The 250 monthly credits are what the agent spends on AI and data when it works for you.',
  noQuotas: 'No separate prospect or task quotas; usage charges apply.',
  scale: 'Spark Scale: tailored CRM, revenue and operational workflows. Contact sales for a scoped quote.',
}

// People only ever see credits. The server sends USAGE and balances in internal dollars; toCredits turns those into credits.
// It is NOT the price of extra credits (that is $1 a credit): for a pack, use creditPacks below.
export const CREDIT_DOLLARS = 0.2
export const toCredits = (dollars) => Math.round(Number(dollars || 0) / CREDIT_DOLLARS).toLocaleString('en-US')
/** The extra-credit packs on sale, from the server: [{ dollars, credits }]. A server from before the packs changed sends only prices, at 5 credits a dollar. */
export const creditPacks = (wallet) => (wallet && wallet.topUpPacks) || ((wallet && wallet.topUpOptions) || []).map((d) => ({ dollars: d, credits: d * 5 }))

export const sparkUsersOf = (sel) => {
  const spark = SPARK.find((s) => s.id === sel.sparkId)
  if (!spark) return 0
  return Math.max(spark.minUsers, Math.min(Number(sel.sparkUsers) || 1, 99))
}

// What each access level unlocks (confirmed with the team 27 Nov 2026).
export const ACCESS_ROWS = [
  { label: 'Record and transcribe with Thread', basic: true, full: true, spark: true },
  { label: 'Connect Gmail, Calendar, Slack and HubSpot', basic: true, full: true, spark: true },
  { label: 'Founder OS insights from your Gmail', basic: 'preview', full: true, spark: true },
  { label: 'Meeting prep from your Calendar', basic: 'preview', full: true, spark: true },
  { label: 'Spark sales agent: prospect research, outreach drafts, CRM updates', basic: false, full: false, spark: true },
]

export const usd = (n) => (Number.isInteger(n) ? `$${n.toLocaleString('en-US')}` : `$${n.toFixed(2)}`)

// 10% off, then round UP to the next whole dollar. The 1e-9 guards against float noise (e.g. 90.00000000000001).
// Off since 2 Dec 2026: no first-100 prices, no 10% bundle saving. Keep in sync with PRICING_FLAGS in yati-api.
export const PRICING_FLAGS = { first100: false, bundle: false }
export const bundleRound = (n) => Math.ceil(n * 0.9 - 1e-9)

// Holiday promotion: everyone pays the `committed` device price. The list price is shown crossed out. Keep in sync with yati-api.
export const DEVICE_PROMO = true

export const getDevice = (id) => DEVICES.find((d) => d.id === id) || DEVICES[0]
export const getCapture = (id) => CAPTURE.find((c) => c.id === id) || null
export const getSpark = (id) => SPARK.find((s) => s.id === id) || null
export const sparkName = (id) => (SPARK.concat(LEGACY_SPARK).find((s) => s.id === id) || {}).name || ''

/**
 * Builds every number the page shows from one selection.
 * sel: { deviceId ('' = Spark only), commitment: 'none'|'6', captureId|null, sparkId|null }
 * earlyActive: server says the first-100 offer is live (feedback prices shown for months 4-6 assume honest feedback by day 75).
 *
 * Rules (2 Dec 2026): the device price is a holiday promotion with no conditions. A Thread plan has an enrolled six-month price and a higher month-to-month price.
 * A "full bundle" is a committed device + Thread plan + Spark: 10% off the device and 10% off Spark, each rounded up
 * separately; Thread plan prices never get the extra discount. First-100 prices apply to Spark only and stack with the bundle.
 */
export function computeQuote(sel, earlyActive = false) {
  const device = sel.deviceId ? getDevice(sel.deviceId) : null
  // A Thread plan needs a Thread device: a new one in this order, or one already owned (sel.ownsDevice, set from the dashboard).
  const capture = device || sel.ownsDevice ? getCapture(sel.captureId) : null
  const spark = getSpark(sel.sparkId)
  const users = spark ? sparkUsersOf(sel) : 0
  const tooManyUsers = users > 5
  const commitment = capture && sel.commitment === '6' ? '6' : 'none'
  const committed = commitment !== 'none'
  const bundle = Boolean(PRICING_FLAGS.bundle && device && committed && capture && spark)
  const early = Boolean(PRICING_FLAGS.first100 && earlyActive && spark)

  const deviceBase = !device ? 0 : DEVICE_PROMO ? device.committed : device.standalone
  const deviceNow = bundle ? bundleRound(deviceBase) : deviceBase

  // Six-month enrollment: the six months are paid up front (enrolled price x 6, `prepay`), so the monthly line is $0 for
  // months 1-6, then month to month. No enrollment: month to month from the start. Keep in sync with yati-api orderPricing.js.
  const prepay = committed && capture ? capture.price * 6 : 0
  const capPrice = (m = 1) => (capture ? (committed && m <= 6 ? 0 : CHANGE_PRICES.capture[capture.id]) : 0)
  const sparkPrice = (m) => {
    if (!spark) return 0
    if (early) return users * (m <= 3 ? spark.intro : m <= 6 ? spark.feedback : spark.price)
    return users * spark.price
  }
  const phaseAt = (m) => {
    const raw = capPrice(m) + sparkPrice(m)
    return { m, raw, net: capPrice(m) + (bundle ? bundleRound(sparkPrice(m)) : sparkPrice(m)), cap: capPrice(m), spark: sparkPrice(m) }
  }
  const probes = [phaseAt(1), phaseAt(4), phaseAt(7)]
  const phases = []
  probes.forEach((p) => {
    const prev = phases[phases.length - 1]
    if (prev && prev.net === p.net) return
    phases.push({ ...p, from: p.m })
  })
  phases.forEach((p, i) => {
    const next = phases[i + 1]
    p.label = next ? (p.from === next.from - 1 ? `Month ${p.from}` : `Months ${p.from}–${next.from - 1}`) : (p.from === 1 ? 'Every month' : `Month ${p.from} onward`)
  })

  const first = phases[0]
  const regularMonthly = capPrice(7) + (spark ? users * spark.price : 0)
  const termMonths = 6
  // Illustrative six-month total if the plans stay active (Spark itself stays monthly).
  let termTotal = deviceNow + prepay
  if (capture || spark) for (let m = 1; m <= termMonths; m++) termTotal += phaseAt(m).net

  return {
    device, capture, spark, users, tooManyUsers, creditPerMonth: spark ? users * spark.creditPerUser : 0, commitment, committed, bundle, early, phases,
    hasPlan: Boolean(capture || spark),
    deviceStandalone: device ? device.standalone : 0,
    deviceNow,
    commitSaving: device && DEVICE_PROMO ? device.standalone - device.committed : 0,
    threadEnrolled: capture ? capture.price : 0,
    prepay, // charged once today for the six enrolled months (0 without an enrollment)
    prepaySaving: committed && capture ? (CHANGE_PRICES.capture[capture.id] - capture.price) * 6 : 0,
    threadMonthly: capture ? CHANGE_PRICES.capture[capture.id] : 0,
    bundleSavingHardware: bundle ? device.committed - deviceNow : 0,
    bundleSavingServices: bundle ? first.raw - first.net : 0,
    firstServices: first ? first.net : 0,
    firstCharge: deviceNow + prepay + (first ? first.net : 0),
    regularMonthly,
    termMonths,
    termTotal,
    // Server needs this exact shape to re-price the order.
    selection: { deviceId: device ? device.id : '', commitment, captureId: capture ? capture.id : null, sparkId: spark ? spark.id : null, sparkUsers: users },
  }
}

/** What a plan costs when chosen later from the dashboard. Keep in sync with CHANGE_PRICES in yati-api orderPricing.js. */
export const CHANGE_PRICES = {
  capture: { 'capture-starter': 19, 'capture-plus': 29, 'capture-pro': 49 }, // Starter is free only during the six-month enrollment, then $19 (4 Dec 2026)
  spark: { 'spark-business': 249, 'spark-starter': 449, 'spark-growth': 849 }, // per user for Business
}
export const CAPTURE_RANK = { 'capture-starter': 0, 'capture-plus': 1, 'capture-pro': 2 }
