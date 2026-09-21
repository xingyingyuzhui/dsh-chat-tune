import assert from 'node:assert/strict'
import test from 'node:test'
import {
  STICKY_BODY_ATTR,
  STICKY_HEAD_ATTR,
  STICKY_OPEN_ATTR,
  STICKY_OVERFLOW_ATTR,
} from '../chat-tune-sticky-logic.mjs'
import { buildStickyCss, buildUserNodeCss } from '../chat-tune-sticky-styles.mjs'

test('buildUserNodeCss places actions inside owned bubble tokens', () => {
  const css = buildUserNodeCss()
  assert.match(css, /data-dsh-chat-tune-user-bubble/)
  assert.match(css, /data-dsh-chat-tune-user-body/)
  assert.match(css, /data-dsh-chat-tune-user-toggle/)
  assert.match(css, /data-collapsed/)
  assert.match(css, /data-dsh-chat-tune-user-actions/)
  assert.match(css, /data-dsh-chat-tune-user-time/)
  assert.match(css, /data-dsh-chat-tune-user-copy/)
  assert.match(css, /data-dsh-chat-tune-user-edit/)
  assert.match(css, /data-dsh-chat-tune-last-user/)
  assert.match(css, /:not\(:has\(~ :is\(\[data-chat-flow-kind/)
  assert.match(css, /width:calc\(100% \+ 32px\)/)
  assert.match(css, /margin-left:-16px/)
  assert.match(css, /margin-right:-16px/)
  assert.match(css, /data-dsh-chat-tune-rewind-bar/)
  assert.match(css, /data-dsh-chat-tune-restore-btn/)
  assert.match(css, /data-dsh-chat-tune-dismiss-btn/)
  assert.match(css, /dshChatTuneRewindPop/)
  assert.doesNotMatch(css, /display:grid!important/)
})

test('buildStickyCss pins head and forces clock while sticky', () => {
  assert.equal(buildStickyCss(false), '')
  const css = buildStickyCss(true)
  assert.match(css, new RegExp(`body\\[${STICKY_BODY_ATTR}\\]`))
  assert.match(css, new RegExp(`\\[${STICKY_HEAD_ATTR}\\]`))
  assert.match(css, /position:sticky/)
  assert.match(css, /z-index:20/)
  assert.match(css, /isolation:isolate/)
  assert.match(css, /white-space:nowrap/)
  assert.match(css, /text-overflow:ellipsis/)
  assert.match(css, new RegExp(`\\[${STICKY_OVERFLOW_ATTR}\\]:not\\(\\[${STICKY_OPEN_ATTR}\\]\\)`))
  assert.match(css, new RegExp(`\\[${STICKY_OPEN_ATTR}\\]`))
  assert.match(css, /max-height:min\(40vh,220px\)/)
  assert.match(css, /overflow:auto/)
  assert.match(css, /data-dsh-chat-tune-user-bubble/)
  assert.match(css, /opacity:1!important/)
  assert.doesNotMatch(css, /z-index:5/)
  assert.doesNotMatch(css, /grid-area:1\/1/)
  assert.doesNotMatch(css, /HEAD > div/)
})
