import test from 'node:test'
import assert from 'node:assert/strict'
import { deleteOnDate, formatDay, deleteConfirmed, gateFor, GRACE_DAYS } from '../src/lib/accountGate.js'

test('deletion date is 14 UTC days out, across month and year ends', () => {
  assert.equal(GRACE_DAYS, 14)
  assert.equal(deleteOnDate(new Date('2026-12-04T10:00:00Z')), '2026-12-18')
  assert.equal(deleteOnDate(new Date('2026-12-20T23:59:00Z')), '2027-01-03')
  assert.equal(deleteOnDate(new Date('2027-02-20T00:00:00Z')), '2027-03-06')
})

test('dates read as long US dates, with no time zone shift', () => {
  assert.equal(formatDay('2026-12-18'), 'December 18, 2026')
  assert.equal(formatDay('2026-12-18T00:00:00.000Z'), 'December 18, 2026')
  assert.equal(formatDay(''), '')
})

test('the delete buttons need DELETE typed', () => {
  assert.equal(deleteConfirmed('DELETE'), true)
  assert.equal(deleteConfirmed('  delete '), true)
  assert.equal(deleteConfirmed('delet'), false)
  assert.equal(deleteConfirmed('DELETE ME'), false)
  assert.equal(deleteConfirmed(undefined), false)
})

test('which gate shows: deletion first, then Terms, otherwise none', () => {
  assert.equal(gateFor(null), null)
  assert.equal(gateFor({ deletionStatus: '', termsRequired: false }), null)
  assert.equal(gateFor({ deletionStatus: 'pending_deletion', deleteAfter: '2026-12-18' }), 'pending')
  assert.equal(gateFor({ deletionStatus: 'pending_deletion', termsRequired: true, termsVersion: 'v' }), 'pending')
  assert.equal(gateFor({ deletionStatus: '', termsRequired: true, termsVersion: '2026-12-04-C1' }), 'terms')
  assert.equal(gateFor({ termsRequired: true, termsVersion: '' }), null, 'no version set on the server: nobody is asked')
})
