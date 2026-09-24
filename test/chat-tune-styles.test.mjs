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

test('system family and default line height leave DSH typography tokens untouched', () => {
  const css = buildChatCss(normalizePrefs({ fontFamily: 'system', lineHeight: 1.75 }))
  assert.match(css, /body\[data-dsh-chat-tune\] \[data-conversation-scroll\]/)
  assert.doesNotMatch(css, /--dsh-content-font-size:\d+px/)
  assert.doesNotMatch(css, /--dsw-font-markdown-(?:base|h[1-4])(?::|-font-)/)
  assert.doesNotMatch(css, /li::marker\{line-height:/)
})

test('custom family keeps official size and line-height ladder', () => {
  const css = buildChatCss(normalizePrefs({ fontFamily: 'pingfang' }))
  assert.match(css, /--dsw-font-markdown-base:var\(--dsh-content-font-size,14px\)\/calc\(\(24px \+ var\(--dsh-content-font-delta,0px\)\) \* 1\.75 \/ 1\.75\) 'PingFang SC'/)
  assert.match(css, /--dsw-font-markdown-h1:700 calc\(21px \+ var\(--dsh-content-font-delta,0px\)\)\/calc\(\(30px \+ var\(--dsh-content-font-delta,0px\)\) \* 1\.75 \/ 1\.75\) 'PingFang SC'/)
  assert.match(css, /--dsw-font-markdown-h2:700 calc\(19px \+ var\(--dsh-content-font-delta,0px\)\)/)
  assert.match(css, /--dsw-font-markdown-h3:700 calc\(18px \+ var\(--dsh-content-font-delta,0px\)\)/)
})

test('buildChatCss fontGlobal writes --dsw-font-family on body', () => {
  const on = buildChatCss(normalizePrefs({ fontFamily: 'jetbrains-nerd', fontGlobal: true }))
  assert.match(on, /body\[data-dsh-chat-tune\]\{[^}]*--dsw-font-family:'JetBrainsMono Nerd Font'/)
  assert.match(on, /body\[data-dsh-chat-tune\]\{[^}]*font-family:'JetBrainsMono Nerd Font'/)
  const off = buildChatCss(normalizePrefs({ fontFamily: 'jetbrains-nerd', fontGlobal: false }))
  assert.doesNotMatch(off, /body\[data-dsh-chat-tune\]\{--dsw-font-family/)
  const system = buildChatCss(normalizePrefs({ fontFamily: 'system', fontGlobal: true }))
  assert.doesNotMatch(system, /body\[data-dsh-chat-tune\]\{--dsw-font-family/)
})

test('buildChatCss applies JetBrains Mono Nerd Font and stroke thicken', () => {
  const family = buildChatCss(normalizePrefs({ fontFamily: 'jetbrains-nerd' }))
  assert.match(family, /JetBrainsMono Nerd Font/)
  const thick = buildChatCss(normalizePrefs({ fontThicken: true }))
  assert.match(thick, /-webkit-text-stroke:0\.28px currentColor/)
  assert.match(thick, /paint-order:stroke fill/)
  const plain = buildChatCss(normalizePrefs({ fontThicken: false }))
  assert.doesNotMatch(plain, /-webkit-text-stroke/)
})

test('buildChatCss applies code follow when requested', () => {
  const css = buildChatCss(normalizePrefs({ fontFamily: 'mono', monoFollow: true }))
  assert.match(css, /--ds-font-family-code:ui-monospace/)
})

test('buildChatCss composer follow writes --dsh-chat-user-width on [data-phase]', () => {
  const withFollow = buildChatCss(normalizePrefs({ contentWidth: 900, composerFollow: true }))
  assert.match(withFollow, /\[data-phase\]\{--dsh-chat-user-width:900px\}/)
  assert.doesNotMatch(withFollow, /\[data-phase\]\{[^}]*--dsh-chat-content-width/)
  const without = buildChatCss(normalizePrefs({ contentWidth: 900, composerFollow: false }))
  assert.doesNotMatch(without, /\[data-phase\]/)
  assert.match(without, /\[data-conversation-scroll\]\{[^}]*--dsh-chat-content-width:900px/)
})

test('buildChatCss clamps widths through normalizePrefs', () => {
  const prefs = normalizePrefs({ contentWidth: 5 })
  assert.equal(prefs.contentWidth, 480)
  const css = buildChatCss({ ...prefs, composerFollow: true })
  assert.match(css, /--dsh-chat-user-width:480px/)
})

test('buildChatCss applies custom line height and paragraph spacing', () => {
  const css = buildChatCss(normalizePrefs({ lineHeight: 2, paragraphSpacing: 24 }))
  assert.match(css, /--dsw-font-markdown-base:var\(--dsh-content-font-size,14px\)\/calc\(\(24px \+ var\(--dsh-content-font-delta,0px\)\) \* 2 \/ 1\.75\)/)
  assert.match(css, /li::marker\{line-height:calc\(\(24px \+ var\(--dsh-content-font-delta,0px\)\) \* 2 \/ 1\.75\)\}/)
  assert.match(css, /p:not\(li p\)\{margin-block:24px\}/)
  assert.match(css, /:is\(ul,ol,blockquote\):not\(li :is\(ul,ol,blockquote\)\)\{margin-block:24px\}/)
  assert.match(css, /:is\(h1,h2,h3\)\{margin-block-start:48px;margin-block-end:24px\}/)
  assert.doesNotMatch(css, /pre\{/)
})

test('buildWidthHandleCss pins handle to bottom seat band when active', () => {
  const css = buildWidthHandleCss(true)
  assert.match(css, /\[data-width-handle\]/)
  assert.match(css, /top:auto!important/)
  assert.match(css, /z-index:8!important/)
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
