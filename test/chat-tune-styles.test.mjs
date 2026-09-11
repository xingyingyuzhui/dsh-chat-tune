// Pure CSS generation tests.
import assert from 'node:assert/strict'
import test from 'node:test'
import { buildChatCss, familyStack, fontFamilyValue } from '../chat-tune-styles.mjs'
import { buildWidthHandleCss } from '../chat-tune-width-handle.mjs'
import { normalizePrefs } from '../chat-tune-prefs.mjs'

test('familyStack returns null for system and stacks for others', () => {
  assert.equal(familyStack('system'), null)
  assert.equal(fontFamilyValue('system'), 'var(--dsw-font-family)')
  assert.match(familyStack('serif'), /serif/)
  assert.match(familyStack('mono'), /monospace/)
  assert.match(familyStack('pingfang'), /PingFang SC/)
})

test('buildChatCss system family keeps a valid font shorthand', () => {
  const css = buildChatCss(normalizePrefs({ fontSize: 18 }))
  assert.match(css, /body\[data-dsh-chat-tune\] \[data-conversation-scroll\]/)
  assert.match(css, /--dsw-font-markdown-base:18px\/32px var\(--dsw-font-family\)/)
  assert.match(css, /--dsw-font-markdown-h1:700 27px\/38px var\(--dsw-font-family\)/)
  assert.match(css, /--dsw-font-markdown-base-strong:600 18px\/32px var\(--dsw-font-family\)/)
})

test('buildChatCss writes pingfang into the font shorthand', () => {
  const css = buildChatCss(normalizePrefs({ fontFamily: 'pingfang', fontSize: 16 }))
  assert.match(css, /--dsw-font-markdown-base:16px\/28px 'PingFang SC'/)
})

test('buildChatCss applies code follow when requested', () => {
  const css = buildChatCss(normalizePrefs({ fontFamily: 'mono', monoFollow: true }))
  assert.match(css, /--ds-font-family-code:ui-monospace/)
})

test('buildChatCss composer follow writes both width vars on [data-phase]', () => {
  const withFollow = buildChatCss(normalizePrefs({ contentWidth: 900, composerFollow: true }))
  assert.match(withFollow, /\[data-phase\]\{--dsh-chat-content-width:900px;--dsh-composer-card-max-width:calc\(var\(--dsh-chat-content-width\) \+ 32px\)\}/)
  const without = buildChatCss(normalizePrefs({ contentWidth: 900, composerFollow: false }))
  assert.doesNotMatch(without, /\[data-phase\]/)
  assert.match(without, /\[data-conversation-scroll\]\{[^}]*--dsh-chat-content-width:900px/)
})

test('buildChatCss clamps widths and sizes through normalizePrefs', () => {
  const prefs = normalizePrefs({ fontSize: 999, contentWidth: 5 })
  assert.equal(prefs.fontSize, 48)
  assert.equal(prefs.contentWidth, 480)
  const css = buildChatCss({ ...prefs, composerFollow: true })
  assert.match(css, /--dsh-chat-content-width:480px/)
})

test('buildChatCss applies custom line height and paragraph spacing', () => {
  const css = buildChatCss(normalizePrefs({ fontSize: 16, lineHeight: 2, paragraphSpacing: 24 }))
  assert.match(css, /--dsw-font-markdown-base:16px\/32px var\(--dsw-font-family\)/)
  assert.match(css, /p:not\(li p\)\{margin-block:24px\}/)
  assert.match(css, /:is\(ul,ol,blockquote\):not\(li :is\(ul,ol,blockquote\)\)\{margin-block:24px\}/)
  assert.match(css, /:is\(h1,h2,h3\)\{margin-block-start:48px;margin-block-end:24px\}/)
  assert.doesNotMatch(css, /pre\{/)
})

test('buildWidthHandleCss emits handle clip rule when active', () => {
  const css = buildWidthHandleCss(true)
  assert.match(css, /\[data-width-handle\]/)
  assert.match(css, /top:auto/)
  assert.match(css, /bottom:0/)
  assert.match(css, /--dsh-chat-tune-handle-height/)
})

test('buildWidthHandleCss returns empty when inactive', () => {
  assert.equal(buildWidthHandleCss(false), '')
})

test('buildChatCss protects composer input from paragraph spacing pollution', () => {
  const css = buildChatCss(normalizePrefs({ paragraphSpacing: 24 }))
  assert.match(css, /\[data-composer-input\]/)
  assert.match(css, /margin:0!important;margin-block:0!important/)
})
