// Prices the website shows must match the pricing model. Run: npm test  (uses Node's built-in test runner, nothing to install)
import test from 'node:test'
import assert from 'node:assert/strict'
import { computeQuote, PRICING_FLAGS, toCredits, CHANGE_PRICES } from '../src/lib/catalog.js'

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

test('credits: 1 credit is $0.20', () => {
  assert.equal(toCredits(50), '250')
  assert.equal(toCredits(250), '1,250')
})
