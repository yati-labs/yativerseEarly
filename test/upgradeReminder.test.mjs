import test from 'node:test'
import assert from 'node:assert/strict'
import { reminderText, stageFor } from '../src/lib/upgradeReminder.js'

test('stages: 30, 7 and 1 days before the end', () => {
  assert.equal(stageFor(30), 30)
  assert.equal(stageFor(8), 30)
  assert.equal(stageFor(7), 7)
  assert.equal(stageFor(2), 7)
  assert.equal(stageFor(1), 1)
})

test('Starter reminder says what it costs after the free months', () => {
  const t = reminderText({ kind: 'starter', planId: 'capture-starter', endsAt: '2027-03-05T12:00:00.000Z', daysLeft: 10, monthlyAfter: 19 })
  assert.match(t.text, /free Starter plan ends in 10 days, on March 5, 2027/)
  assert.match(t.text, /\$19 a month/)
  assert.equal(t.cta, 'Choose a plan')
})

test('a paid enrollment reminder, and tomorrow wording', () => {
  const t = reminderText({ kind: 'enrollment', planId: 'capture-plus', endsAt: '2027-03-05T12:00:00.000Z', daysLeft: 1, monthlyAfter: 29 })
  assert.match(t.text, /ends tomorrow/)
  assert.match(t.text, /\$29 a month/)
})

test('no reminder, no bar', () => {
  assert.equal(reminderText(null), null)
  assert.equal(reminderText({ kind: 'starter' }), null)
})
