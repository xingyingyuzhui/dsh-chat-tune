import assert from 'node:assert/strict'
import test from 'node:test'
import {
  pickActiveUserRow,
  shouldIgnoreStickyToggle,
  stickyPromptActive,
  STICKY_HEAD_ATTR,
  STICKY_OPEN_ATTR,
} from '../chat-tune-sticky-logic.mjs'
import { normalizePrefs } from '../chat-tune-prefs.mjs'

function rectRow(top, bottom) {
  return {
    getBoundingClientRect() {
      return { top, bottom, left: 0, right: 100, width: 100, height: bottom - top }
    },
  }
}

test('stickyPrompt defaults on and can be disabled', () => {
  assert.equal(normalizePrefs(null).stickyPrompt, true)
  assert.equal(stickyPromptActive(normalizePrefs({ stickyPrompt: false })), false)
  assert.equal(stickyPromptActive(normalizePrefs({ enabled: false })), false)
})

test('pickActiveUserRow takes the last row that reached the scrollport top', () => {
  const rows = [rectRow(10, 40), rectRow(-20, 10), rectRow(80, 120)]
  assert.equal(pickActiveUserRow(rows, 0), rows[1])
  assert.equal(pickActiveUserRow(rows, 100), rows[2])
})

test('STICKY_HEAD_ATTR is stable', () => {
  assert.equal(STICKY_HEAD_ATTR, 'data-dsh-chat-tune-sticky-head')
  assert.equal(STICKY_OPEN_ATTR, 'data-dsh-chat-tune-sticky-open')
})

test('shouldIgnoreStickyToggle skips action buttons', () => {
  assert.equal(shouldIgnoreStickyToggle(null), false)
  assert.equal(
    shouldIgnoreStickyToggle({
      closest(sel) {
        return sel.includes('user-actions') ? {} : null
      },
    }),
    true,
  )
  assert.equal(
    shouldIgnoreStickyToggle({
      closest() {
        return null
      },
    }),
    false,
  )
})
