// Words and numbers for the Thread One and Thread Max sales pages (/thread-one, /thread-max).
// Prices are NOT typed here: the pages read them from catalog.js so an ad, the page and checkout never disagree.
// Specs come from the manufacturer listings already shown on /yati-flow; confirm them against real units before ads run.
import { CAPTURE, CHANGE_PRICES, POLICY, PROMO_END_LABEL, getDevice, usd } from './catalog.js'

export { PROMO_END_LABEL }

export const PLATFORM_LINE = 'Works with the yAtI app on iPhone and Android.' // confirm before launch: /yati-flow still says Android is planned

export const PRODUCTS = {
  'thread-one': {
    path: '/thread-one',
    id: 'thread-one',
    short: 'Thread One',
    tag: 'Slim card',
    other: 'thread-max',
    h1: 'The slim recorder that lives with your cards.',
    sub: 'Thread One records your conversations, writes the notes and lists the next steps. Put it on the table, in a pocket or in a bag, and stay in the conversation.',
    facts: ['87 × 56 mm, 5.9 mm thin', '54 g', 'About 18 hours of recording', 'Built-in magnet'],
    fit: 'Best for sit-down conversations: client meetings, coffee, calls at your desk.',
    seo: { title: 'Thread One: the slim AI conversation recorder', description: 'Thread One records, transcribes and summarizes your conversations, then lists the next steps. Slim card, 54 g. Free US shipping.' },
    image: '/flow/thread-one.jpg', w: 225, h: 495, alt: 'Thread One slim card recorder',
    compareLine: 'Want something you wear all day? See Thread Max.',
  },
  'thread-max': {
    path: '/thread-max',
    id: 'thread-max',
    short: 'Thread Max',
    tag: 'Wearable capsule',
    other: 'thread-one',
    h1: 'Clip it on. Say it once. It is saved.',
    sub: 'Thread Max is a 23 g wearable capsule with a one-touch record button. Wear it through the day, then get the transcript, the summary and the action items.',
    facts: ['50.5 × 22 mm', '23 g', '21 hours of continuous recording', 'One-touch record button'],
    fit: 'Best for people in conversations all day: founders, sales, customer-facing roles.',
    seo: { title: 'Thread Max: the wearable AI conversation recorder', description: 'Thread Max is a 23 g wearable recorder that transcribes, summarizes and lists action items from your conversations. Free US shipping.' },
    image: '/flow/thread-max.jpg', w: 230, h: 405, alt: 'Thread Max wearable capsule recorder',
    compareLine: 'Prefer a slim card for the table? See Thread One.',
  },
}

export const STEPS = [
  ['Record', 'Start a recording with a touch. Thread keeps recording for the whole conversation.'],
  ['Get the notes', 'Your phone receives the recording. You get a full transcript with audio playback and a short summary.'],
  ['Know what is next', 'Action items appear as a list you can edit. Add Spark to turn them into email drafts you review and approve.'],
]

export const BENEFITS = [
  ['Full transcripts', 'Search what was said and play the audio for any line.'],
  ['Summaries that matter', 'A short summary of what was decided and who owes what.'],
  ['Action items you can edit', 'Next steps pulled out for you, ready to correct and use.'],
  ['Email drafts, only with your approval', 'With Spark, drafts are prepared for you. Nothing is sent until you approve it.'],
  ['You control your data', 'Delete a recording or your whole account in the app. See our Privacy Policy.'],
  ['Free shipping in the US', 'No shipping charge on your order. Ships within 2-3 business days.'],
]

/** Plan rows built from the catalog so prices stay in sync with checkout. */
export function planRows() {
  return CAPTURE.map((c) => ({
    id: c.id,
    name: c.name.replace(' plan', ''),
    minutes: c.minutes,
    storage: c.storage,
    first: c.price === 0 ? 'Free for six months' : `${usd(c.price * 6)} for six months`,
    then: `then ${usd(CHANGE_PRICES.capture[c.id])} a month`,
  }))
}

export function priceFor(deviceId) {
  const d = getDevice(deviceId)
  return { now: d.committed, was: d.standalone }
}

export const FAQ = (p) => [
  ['What do I pay today?', `${p.short} is ${usd(priceFor(p.id).now)} today (it was ${usd(priceFor(p.id).was)}; holiday price until ${PROMO_END_LABEL}), with free US shipping. Sales tax is calculated from your address and shown before you pay. Your plan is Starter: free for six months, then ${usd(CHANGE_PRICES.capture['capture-starter'])} a month.`],
  ['What happens after the six free months?', `Starter continues month to month at ${usd(CHANGE_PRICES.capture['capture-starter'])} a month on the card you used at checkout, until you cancel or change plan. The free six months are a one-time offer. We email you 30, 7 and 1 days before they end.`],
  ['Can I cancel?', 'Yes. You can cancel your plan any time in your account. A cancelled plan moves to Basic, which keeps the device working with limited features.'],
  ['When will it ship?', `${POLICY.deliveryEstimate} We ship within the United States only. Delivery time after shipping depends on the carrier and your address.`],
  ['What if my device is faulty?', 'It is covered by a 12-month limited warranty, and a faulty device is refunded or replaced under our Returns terms. We do not refund a change of mind.'],
  ['Does it work with my phone?', PLATFORM_LINE],
  ['Can I record anyone?', 'Rules on recording conversations vary by place. You are responsible for telling people and getting consent where it is required.'],
  ['Does it send emails on its own?', 'No. It drafts, you review and approve. Nothing is sent without your approval.'],
  ['How long does the battery last?', p.id === 'thread-one' ? 'Thread One records for about 18 hours.' : 'Thread Max records for 21 hours continuously.'],
]
