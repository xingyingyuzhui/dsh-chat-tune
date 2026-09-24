// Pin official [data-width-handle] to the composer seat band only.
// Official ConversationRoot.module.css uses top:0;bottom:0 on .body, and the
// sticky [data-composer-seat] (z-index 7) owns the footer gutter — so a
// clip-path that only keeps the bottom band leaves a dead hit zone. Override
// top/height with !important and lift z-index above the seat so the side
// gutters beside the input remain draggable.

export const WIDTH_HANDLE_ATTR = 'data-dsh-chat-tune-width-only'
export const WIDTH_HANDLE_HEIGHT_VAR = '--dsh-chat-tune-handle-height'
export const WIDTH_HANDLE_FALLBACK_PX = 152
/** Match official .widthHandle[data-dragging] so the strip clears the seat. */
export const WIDTH_HANDLE_Z_INDEX = 8

const SEAT_SELECTOR = '[data-composer-seat]'
const BODY_SELECTOR = '[data-conversation-content]'
const CONVERSATION_SELECTOR = '[data-slot="conversation"]'

export function buildWidthHandleCss(active) {
  if (!active) return ''
  return [
    `body[data-dsh-chat-tune][${WIDTH_HANDLE_ATTR}] [data-width-handle]{`,
    'top:auto!important;',
    'bottom:0!important;',
    `height:var(${WIDTH_HANDLE_HEIGHT_VAR},${WIDTH_HANDLE_FALLBACK_PX}px)!important;`,
    `z-index:${WIDTH_HANDLE_Z_INDEX}!important;`,
    '}',
  ].join('')
}

export function widthHandleActive(prefs) {
  return prefs.enabled !== false && prefs.composerWidthOnly !== false
}

export function createWidthHandleObserver(doc) {
  let seatObserver = null
  let domObserver = null
  let boundSeat = null
  let active = false

  function publishHeight(px) {
    const root = doc.documentElement
    if (root == null) return
    const n = Number(px)
    const height = Number.isFinite(n) && n > 0 ? Math.round(n) : WIDTH_HANDLE_FALLBACK_PX
    root.style.setProperty(WIDTH_HANDLE_HEIGHT_VAR, `${height}px`)
  }

  function clearHeight() {
    doc.documentElement?.style.removeProperty(WIDTH_HANDLE_HEIGHT_VAR)
  }

  function unbindSeat() {
    seatObserver?.disconnect()
    seatObserver = null
    boundSeat = null
  }

  function measureSeat(seat) {
    if (seat == null || typeof seat.getBoundingClientRect !== 'function') {
      return seat != null && Number(seat.offsetHeight) > 0 ? seat.offsetHeight : WIDTH_HANDLE_FALLBACK_PX
    }
    // Bottom-anchored strip: distance from seat top to .body bottom.
    const body = typeof seat.closest === 'function' ? seat.closest(BODY_SELECTOR) : null
    if (body != null && typeof body.getBoundingClientRect === 'function') {
      const seatBox = seat.getBoundingClientRect()
      const bodyBox = body.getBoundingClientRect()
      const fromBottom = bodyBox.bottom - seatBox.top
      if (Number.isFinite(fromBottom) && fromBottom > 0) return fromBottom
    }
    return seat.offsetHeight || WIDTH_HANDLE_FALLBACK_PX
  }

  function bindSeat(seat) {
    unbindSeat()
    if (seat == null) {
      publishHeight(WIDTH_HANDLE_FALLBACK_PX)
      return
    }
    boundSeat = seat
    const sync = () => publishHeight(measureSeat(seat))
    sync()
    if (typeof ResizeObserver === 'undefined') return
    seatObserver = new ResizeObserver(sync)
    seatObserver.observe(seat)
    const body = typeof seat.closest === 'function' ? seat.closest(BODY_SELECTOR) : null
    if (body != null) seatObserver.observe(body)
  }

  function findSeat() {
    return doc.querySelector(SEAT_SELECTOR)
  }

  function rebind() {
    if (!active) return
    bindSeat(findSeat())
  }

  function start() {
    if (active) return
    active = true
    doc.body?.setAttribute(WIDTH_HANDLE_ATTR, '')
    rebind()
    if (typeof MutationObserver === 'undefined') return
    const root = doc.querySelector(CONVERSATION_SELECTOR) ?? doc.body
    if (root == null) return
    domObserver = new MutationObserver(() => {
      const seat = findSeat()
      if (seat !== boundSeat) rebind()
      else if (seat != null) publishHeight(measureSeat(seat))
    })
    domObserver.observe(root, { childList: true, subtree: true })
  }

  function stop() {
    if (!active) return
    active = false
    domObserver?.disconnect()
    domObserver = null
    unbindSeat()
    doc.body?.removeAttribute(WIDTH_HANDLE_ATTR)
    clearHeight()
  }

  return { start, stop, rebind, publishHeight, clearHeight }
}
