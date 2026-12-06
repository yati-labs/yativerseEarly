import test from 'node:test'
import assert from 'node:assert/strict'
import { detectPlatform, cleanSource, setupUrl, storeButtons } from '../src/lib/appLinks.js'

test('platform from the browser', () => {
  assert.equal(detectPlatform('Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)'), 'ios')
  assert.equal(detectPlatform('Mozilla/5.0 (Linux; Android 14; Pixel 8)'), 'android')
  assert.equal(detectPlatform('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)', 0), 'desktop')
  assert.equal(detectPlatform('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)', 5), 'ios') // iPad
  assert.equal(detectPlatform('Mozilla/5.0 (Windows NT 10.0)'), 'desktop')
})

test('source label is short and safe', () => {
  assert.equal(cleanSource('Manual'), 'manual')
  assert.equal(cleanSource('<script>x</script>'), 'scriptxscript')
  assert.equal(cleanSource(''), 'web')
  assert.equal(cleanSource('a'.repeat(60)).length, 24)
})

test('QR address stays short', () => {
  assert.equal(setupUrl('manual'), 'https://yativerse.ai/app?s=manual')
  assert.equal(setupUrl(''), 'https://yativerse.ai/app')
  assert.ok(setupUrl('manual').length < 40)
})

test('store buttons: own phone first, never a dead link', () => {
  const links = { ios: 'https://a', android: 'https://g', mac: '' }
  assert.equal(storeButtons('ios', links).primary.id, 'ios')
  assert.deepEqual(storeButtons('ios', links).others.map((b) => b.id), ['android'])
  assert.equal(storeButtons('android', links).primary.id, 'android')
  assert.equal(storeButtons('desktop', links).primary, null)
  assert.equal(storeButtons('desktop', links).others.length, 2)
  assert.equal(storeButtons('ios', { ios: '', android: '', mac: '' }).primary, null)
})
