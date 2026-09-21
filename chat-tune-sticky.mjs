// Sticky prompt DOM controller: mark the active user/steering flow item.
// In-bubble time/copy comes from the shadowed user node (chat-tune-user-node).

import {
  FLOW_SELECTOR,
  SCROLLPORT_SELECTOR,
  STICKY_BODY_ATTR,
  STICKY_HEAD_ATTR,
  STICKY_OPEN_ATTR,
  STICKY_OVERFLOW_ATTR,
  USER_ROW_SELECTOR,
  USER_TEXT_SELECTOR,
  pickActiveUserRow,
  shouldIgnoreStickyToggle,
  textOverflowsOneLine,
} from './chat-tune-sticky-logic.mjs'
import { applyRetractions } from './chat-tune-user-node.mjs'

export function createStickyPromptController(doc) {
  let active = false
  let scrollport = null
  let boundHead = null
  let domObserver = null
  let raf = 0
  let onWinResize = null

  function listUserRows() {
    const flow = doc.querySelector(FLOW_SELECTOR)
    const root = flow || doc
    if (root == null || typeof root.querySelectorAll !== 'function') return []
    const all = Array.from(root.querySelectorAll(USER_ROW_SELECTOR))
    return all.filter(r => typeof r.hasAttribute !== 'function' || !r.hasAttribute('data-dsh-chat-tune-retracted'))
  }

  function syncOverflow(row) {
    if (row == null || typeof row.querySelector !== 'function') return
    if (row.hasAttribute(STICKY_OPEN_ATTR)) return
    const text = row.querySelector(USER_TEXT_SELECTOR)
    if (textOverflowsOneLine(text)) {
      row.setAttribute(STICKY_OVERFLOW_ATTR, '')
      row.setAttribute('title', '点击展开')
    } else {
      row.removeAttribute(STICKY_OVERFLOW_ATTR)
      row.removeAttribute('title')
    }
  }

  function onHeadClick(e) {
    if (boundHead == null) return
    if (shouldIgnoreStickyToggle(e && e.target)) return
    if (boundHead.hasAttribute(STICKY_OPEN_ATTR)) {
      boundHead.removeAttribute(STICKY_OPEN_ATTR)
      syncOverflow(boundHead)
      return
    }
    if (!boundHead.hasAttribute(STICKY_OVERFLOW_ATTR)) return
    boundHead.setAttribute(STICKY_OPEN_ATTR, '')
    boundHead.setAttribute('title', '点击收起')
  }

  function bindHeadClicks(row) {
    if (row == null || typeof row.addEventListener !== 'function') return
    row.addEventListener('click', onHeadClick)
  }

  function unbindHeadClicks(row) {
    if (row == null || typeof row.removeEventListener !== 'function') return
    row.removeEventListener('click', onHeadClick)
  }

  function clearHead() {
    if (boundHead != null) {
      unbindHeadClicks(boundHead)
      boundHead.removeAttribute(STICKY_HEAD_ATTR)
      boundHead.removeAttribute(STICKY_OPEN_ATTR)
      boundHead.removeAttribute(STICKY_OVERFLOW_ATTR)
      boundHead.removeAttribute('title')
      boundHead = null
    }
    const stray = doc.querySelectorAll(`[${STICKY_HEAD_ATTR}]`)
    for (let i = 0; i < stray.length; i++) {
      stray[i].removeAttribute(STICKY_HEAD_ATTR)
      stray[i].removeAttribute(STICKY_OPEN_ATTR)
      stray[i].removeAttribute(STICKY_OVERFLOW_ATTR)
      stray[i].removeAttribute('title')
    }
  }

  function markHead(row) {
    if (boundHead === row) {
      if (row != null && row.getAttribute(STICKY_HEAD_ATTR) == null) {
        row.setAttribute(STICKY_HEAD_ATTR, '')
      }
      syncOverflow(row)
      return
    }
    clearHead()
    if (row == null) return
    row.setAttribute(STICKY_HEAD_ATTR, '')
    bindHeadClicks(row)
    boundHead = row
    syncOverflow(row)
  }

  const LAST_USER_ATTR = 'data-dsh-chat-tune-last-user'

  function updateLastUserRow(rows) {
    const list = rows || listUserRows()
    const last = list.length > 0 ? list[list.length - 1] : null
    for (let i = 0; i < list.length; i++) {
      const r = list[i]
      if (r === last) {
        if (typeof r.hasAttribute === 'function' && !r.hasAttribute(LAST_USER_ATTR)) {
          r.setAttribute(LAST_USER_ATTR, '')
        }
      } else {
        if (typeof r.hasAttribute === 'function' && r.hasAttribute(LAST_USER_ATTR)) {
          r.removeAttribute(LAST_USER_ATTR)
        }
      }
    }
  }

  function update() {
    raf = 0
    applyRetractions()
    const rows = listUserRows()
    updateLastUserRow(rows)
    if (!active || scrollport == null) {
      clearHead()
      return
    }
    const portTop = scrollport.getBoundingClientRect().top
    markHead(pickActiveUserRow(rows, portTop))
  }

  function scheduleUpdate() {
    if (!active) return
    if (raf !== 0) return
    raf = (typeof requestAnimationFrame === 'function'
      ? requestAnimationFrame(update)
      : (update(), 0))
  }

  function unbindScrollport() {
    if (scrollport != null) {
      scrollport.removeEventListener('scroll', scheduleUpdate)
    }
    scrollport = null
  }

  function bindScrollport(port) {
    if (port === scrollport) {
      scheduleUpdate()
      return
    }
    unbindScrollport()
    scrollport = port
    if (port == null) {
      clearHead()
      return
    }
    port.addEventListener('scroll', scheduleUpdate, { passive: true })
    scheduleUpdate()
  }

  function rebind() {
    if (!active) return
    bindScrollport(doc.querySelector(SCROLLPORT_SELECTOR))
  }

  function start() {
    if (active) return
    active = true
    doc.body?.setAttribute(STICKY_BODY_ATTR, '')
    onWinResize = () => scheduleUpdate()
    if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
      window.addEventListener('resize', onWinResize)
    }
    rebind()
    if (typeof MutationObserver === 'undefined') return
    const root = doc.querySelector('[data-slot="conversation"]') ?? doc.body
    if (root == null) return
    domObserver = new MutationObserver(() => {
      applyRetractions()
      const port = doc.querySelector(SCROLLPORT_SELECTOR)
      if (port !== scrollport) rebind()
      else scheduleUpdate()
    })
    domObserver.observe(root, { childList: true, subtree: true })
  }

  function stop() {
    if (!active) return
    active = false
    if (raf !== 0 && typeof cancelAnimationFrame === 'function') cancelAnimationFrame(raf)
    raf = 0
    domObserver?.disconnect()
    domObserver = null
    if (onWinResize != null && typeof window !== 'undefined') {
      window.removeEventListener('resize', onWinResize)
    }
    onWinResize = null
    unbindScrollport()
    clearHead()
    doc.body?.removeAttribute(STICKY_BODY_ATTR)
  }

  return { start, stop, rebind, update, scheduleUpdate }
}
