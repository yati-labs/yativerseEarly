// The Thread sales pages must quote the same prices as checkout. Run: npm test
import test from 'node:test'
import assert from 'node:assert/strict'
import { PRODUCTS, FAQ, planRows, priceFor } from '../src/lib/threadPages.js'
import { getDevice, CHANGE_PRICES } from '../src/lib/catalog.js'

test('page prices come from the catalog', () => {
  for (const id of Object.keys(PRODUCTS)) {
    const d = getDevice(id)
    assert.deepEqual(priceFor(id), { now: d.committed, was: d.standalone })
  }
})

test('faq quotes today price and the Starter monthly price', () => {
  for (const p of Object.values(PRODUCTS)) {
    const text = FAQ(p).map((r) => r.join(' ')).join(' ')
    assert.ok(text.includes(`$${priceFor(p.id).now}`))
    assert.ok(text.includes(`$${CHANGE_PRICES.capture['capture-starter']} a month`))
  }
})

test('plan rows: Starter free, Plus six months up front', () => {
  const rows = Object.fromEntries(planRows().map((r) => [r.id, r]))
  assert.equal(rows['capture-starter'].first, 'Free for six months')
  assert.equal(rows['capture-plus'].first, '$114 for six months')
})

test('each page links to the other', () => {
  assert.equal(PRODUCTS['thread-one'].other, 'thread-max')
  assert.equal(PRODUCTS['thread-max'].other, 'thread-one')
})

test('confirmed ship promise and promo end are set', async () => {
  const { POLICY, PROMO_END_LABEL } = await import('../src/lib/catalog.js')
  assert.match(POLICY.deliveryEstimate, /2-3 business days/)
  assert.equal(PROMO_END_LABEL, 'Jan 30')
})
