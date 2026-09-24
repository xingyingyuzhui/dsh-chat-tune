// Prefs normalization + persistence tests.
import assert from 'node:assert/strict'
import test from 'node:test'
import {
  normalizePrefs, loadPrefs, savePrefs, coerceSelectValue, stepIncludes, parseCommitNumber,
  SIZE_STEPS, DEFAULT_SIZE, WIDTH_STEPS, SIZE_MIN, SIZE_MAX,
} from '../chat-tune-prefs.mjs'

test('normalizePrefs keeps composerWidthOnly false when explicit', () => {
  assert.equal(normalizePrefs({ composerWidthOnly: false }).composerWidthOnly, false)
})

test('normalizePrefs applies defaults', () => {
  const p = normalizePrefs(null)
  assert.equal(p.fontSize, 16)
  assert.equal(p.contentWidth, 748)
  assert.equal(p.fontFamily, 'system')
  assert.equal(p.lineHeight, 1.75)
  assert.equal(p.paragraphSpacing, 16)
  assert.equal(p.enabled, true)
  assert.equal(p.composerFollow, true)
  assert.equal(p.composerWidthOnly, true)
  assert.equal(p.stickyPrompt, true)
  assert.equal(p.monoFollow, false)
  assert.equal(p.fontThicken, false)
  assert.equal(p.fontGlobal, false)
  assert.equal(p.sizeCustom, false)
  assert.equal(p.widthCustom, false)
  assert.equal(p.lineCustom, false)
  assert.equal(p.paraCustom, false)
})

test('normalizePrefs sanitizes ranges and unknown family', () => {
  const p = normalizePrefs({
    fontSize: 1000, contentWidth: -3, fontFamily: 'comic',
    lineHeight: 9, paragraphSpacing: -4,
  })
  assert.equal(p.fontSize, SIZE_MAX)
  assert.equal(p.contentWidth, 480)
  assert.equal(p.fontFamily, 'system')
  assert.equal(p.lineHeight, 3)
  assert.equal(p.paragraphSpacing, 0)
  const low = normalizePrefs({ fontSize: 2, lineHeight: 0.2 })
  assert.equal(low.fontSize, SIZE_MIN)
  assert.equal(low.lineHeight, 1)
})

test('normalizePrefs keeps custom flags only when explicit', () => {
  assert.equal(normalizePrefs({ sizeCustom: true, widthCustom: true, lineCustom: true, paraCustom: true }).sizeCustom, true)
  assert.equal(normalizePrefs({ sizeCustom: 'yes' }).sizeCustom, false)
})

test('loadPrefs reads JSON and falls back on junk', () => {
  const storage = { getItem: () => '{ bad json' }
  assert.deepEqual(loadPrefs(storage), normalizePrefs(null))
  const ok = { getItem: () => JSON.stringify({ fontSize: 36, lineHeight: 2 }) }
  assert.equal(loadPrefs(ok).fontSize, 36)
  assert.equal(loadPrefs(ok).lineHeight, 2)
})

test('savePrefs persists normalized prefs', () => {
  let stored = null
  const storage = { setItem: (k, v) => { stored = v } }
  const next = savePrefs(storage, { fontSize: 18, junk: true })
  assert.equal(next.fontSize, 18)
  assert.equal(JSON.parse(stored).fontSize, 18)
  assert.equal(JSON.parse(stored).junk, undefined)
})

test('SIZE_STEPS includes the official default size', () => {
  assert.ok(SIZE_STEPS.includes(DEFAULT_SIZE))
  assert.ok(WIDTH_STEPS.includes(748))
})

test('stepIncludes matches line-height floats', () => {
  assert.equal(stepIncludes([1.4, 1.75, 2], 1.75), true)
  assert.equal(stepIncludes([1.4, 1.75, 2], 1.7500001), true)
  assert.equal(stepIncludes([1.4, 1.75, 2], 1.5), false)
})

test('coerceSelectValue keeps family strings and parses numbers', () => {
  assert.equal(coerceSelectValue('pingfang', false), 'pingfang')
  assert.equal(coerceSelectValue('18', true), 18)
  assert.equal(coerceSelectValue('-1', true), -1)
  assert.equal(coerceSelectValue('sans', true), 'sans')
})

test('parseCommitNumber ignores empty and junk, keeps finite numbers', () => {
  assert.equal(parseCommitNumber(''), null)
  assert.equal(parseCommitNumber('   '), null)
  assert.equal(parseCommitNumber(null), null)
  assert.equal(parseCommitNumber('abc'), null)
  assert.equal(parseCommitNumber('32'), 32)
  assert.equal(parseCommitNumber('1.75'), 1.75)
  assert.equal(parseCommitNumber('1'), 1)
})
