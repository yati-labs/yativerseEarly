// Prices the website shows must match the pricing model. Run: npm test  (uses Node's built-in test runner, nothing to install)
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { computeQuote, creditPacks, PRICING_FLAGS, toCredits, CHANGE_PRICES } from '../src/lib/catalog.js'

const q = (sel) => computeQuote({ deviceId: 'thread-one', commitment: '6', ...sel })

test('offers that were removed stay off', () => {
  assert.equal(PRICING_FLAGS.first100, false)
  assert.equal(PRICING_FLAGS.bundle, false)
})

test('Plus: $19 a month paid up front for six months ($114), $29 month to month', () => {
  const plus = q({ captureId: 'capture-plus' })
  assert.equal(plus.prepay, 114)
  assert.equal(plus.prepaySaving, 60)
  assert.equal(plus.phases[0].cap, 0, 'the monthly line is $0 while the six prepaid months run')
  assert.equal(plus.firstCharge, 119 + 114)
  assert.equal(computeQuote({ deviceId: 'thread-one', commitment: 'none', captureId: 'capture-plus' }).phases[0].cap, 29)
  assert.equal(CHANGE_PRICES.capture['capture-plus'], 29)
})

test('Starter: free for the six-month enrollment, then $19 a month', () => {
  const starter = q({ captureId: 'capture-starter' })
  assert.equal(starter.prepay, 0)
  assert.equal(starter.firstCharge, 119, 'only the device is charged today')
  assert.equal(starter.phases[0].cap, 0)
  assert.equal(starter.threadMonthly, 19, 'what it costs after the free six months')
  assert.equal(computeQuote({ deviceId: 'thread-one', commitment: 'none', captureId: 'capture-starter' }).phases[0].cap, 19, 'no free months without the enrollment')
  assert.equal(CHANGE_PRICES.capture['capture-starter'], 19)
})

test('Pro: $29 a month paid up front for six months ($174), $49 month to month', () => {
  assert.equal(q({ captureId: 'capture-pro' }).prepay, 174)
  assert.equal(computeQuote({ deviceId: 'thread-one', commitment: 'none', captureId: 'capture-pro' }).prepay, 0)
  assert.equal(CHANGE_PRICES.capture['capture-pro'], 49)
})

test('after the six months the plan goes to the month-to-month price', () => {
  const phases = q({ captureId: 'capture-plus' }).phases
  assert.equal(phases[phases.length - 1].cap, 29)
})

test('Spark Business is $249 per user, no discount, and users multiply it', () => {
  const one = q({ captureId: 'capture-plus', sparkId: 'spark-business', sparkUsers: 1 }).phases[0]
  const two = q({ captureId: 'capture-plus', sparkId: 'spark-business', sparkUsers: 2 }).phases[0]
  assert.equal(one.spark, 249)
  assert.equal(two.spark, 498)
})

test('monthly allowance in credits', () => {
  assert.equal(toCredits(50), '250')
  assert.equal(toCredits(250), '1,250')
})

test('extra credits: packs come from the server, and an older server still shows what it sells', () => {
  const packs = [{ dollars: 50, credits: 50 }, { dollars: 100, credits: 100 }]
  assert.deepEqual(creditPacks({ topUpPacks: packs, topUpOptions: [50, 100] }), packs)
  assert.deepEqual(creditPacks({ topUpOptions: [50] }), [{ dollars: 50, credits: 250 }])
  assert.deepEqual(creditPacks(null), [])
})

test('customers are never shown a dollar value for a credit', () => {
  for (const f of ['lib/catalog.js', 'pages/PlanPage.jsx', 'pages/Order.jsx', 'pages/dashboard/HelpPage.jsx', 'components/dashboard/SparkWallet.jsx', 'legal/termsText.jsx']) {
    assert.doesNotMatch(readFileSync(new URL(`../src/${f}`, import.meta.url), 'utf8'), /\$0\.20|of listed usage/, f)
  }
})

test('plans billed by Apple are named, dated, and pointed at Apple', async () => {
  const { appleBilled, appleBilledText } = await import('../src/lib/appleBilling.js')
  const p = { billing: { thread: { by: 'apple', renewsAt: '2027-01-22', autoRenew: true }, spark: { by: 'website' } } }
  assert.deepEqual(appleBilled(p), { thread: true, spark: false })
  assert.match(appleBilledText(p, (d) => d), /Thread plan is billed by Apple and renews on 2027-01-22\. To change or cancel/)
  assert.match(appleBilledText({ billing: { spark: { by: 'apple', renewsAt: 'X', autoRenew: false } } }, (d) => d), /^Spark is billed by Apple and ends on X\./)
  assert.deepEqual(appleBilled({ planIds: ['capture-plus'] }), { thread: false, spark: false }) // an older server says nothing about billing
  assert.deepEqual(appleBilled(null), { thread: false, spark: false })
})

test('18 and older only: no page still allows or mentions teen users', async () => {
  const { readFileSync } = await import('node:fs')
  for (const f of ['src/legal/termsText.jsx', 'src/pages/PrivacyPolicy.jsx', 'src/pages/Checkout.jsx', 'src/pages/Order.jsx', 'src/components/dashboard/AccountGate.jsx']) {
    const text = readFileSync(new URL(`../${f}`, import.meta.url), 'utf8')
    assert.doesNotMatch(text, /13\s?(–|-|to)\s?17|under 13|teen|parental/i, f)
    assert.match(text, /18 (years old|or older)/, f)
  }
})
