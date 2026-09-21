// Pure sticky-prompt policy. No DOM controllers.

export const STICKY_BODY_ATTR = 'data-dsh-chat-tune-sticky'
export const STICKY_HEAD_ATTR = 'data-dsh-chat-tune-sticky-head'
export const STICKY_OPEN_ATTR = 'data-dsh-chat-tune-sticky-open'
export const STICKY_OVERFLOW_ATTR = 'data-dsh-chat-tune-sticky-overflow'
export const USER_TEXT_SELECTOR = '[data-dsh-chat-tune-user-text]'

export const SCROLLPORT_SELECTOR = '[data-conversation-scroll]'
export const FLOW_SELECTOR = '[data-chat-flow]'
export const USER_ROW_SELECTOR = [
  '[data-chat-flow-kind="user"]',
  '[data-chat-flow-kind="steering"]',
].join(',')

/**
 * Last user/steering flow item whose top has reached (or passed) the scrollport top.
 * Only that row gets position:sticky — handing off on the next user avoids
 * pinning the first message for the whole transcript (no official turn wrappers).
 */
export function pickActiveUserRow(rows, scrollportTop, epsilon = 8) {
  if (rows == null || rows.length === 0) return null
  let active = null
  for (let i = 0; i < rows.length; i++) {
    const row = rows[i]
    if (row == null || typeof row.getBoundingClientRect !== 'function') continue
    const top = row.getBoundingClientRect().top
    if (top <= scrollportTop + epsilon) active = row
  }
  return active
}

export function stickyPromptActive(prefs) {
  return prefs != null && prefs.enabled !== false && prefs.stickyPrompt !== false
}

export function textOverflowsOneLine(el) {
  if (el == null) return false
  const sw = Number(el.scrollWidth)
  const cw = Number(el.clientWidth)
  return Number.isFinite(sw) && Number.isFinite(cw) && sw > cw + 1
}

/** Clicks on copy/edit/links should not expand or collapse the pinned prompt. */
export function shouldIgnoreStickyToggle(target) {
  if (target == null || typeof target.closest !== 'function') return false
  return Boolean(
    target.closest(
      '[data-dsh-chat-tune-user-actions],button,a,input,textarea,[contenteditable="true"]',
    ),
  )
}
