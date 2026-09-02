// Clip official [data-width-handle] to the composer seat height.

export const WIDTH_HANDLE_ATTR = 'data-dsh-chat-tune-width-only'
export const WIDTH_HANDLE_HEIGHT_VAR = '--dsh-chat-tune-handle-height'
export const WIDTH_HANDLE_FALLBACK_PX = 152

const SEAT_SELECTOR = '[data-composer-seat]'
const CONVERSATION_SELECTOR = '[data-slot="conversation"]'

export function buildWidthHandleCss(active) {
  if (!active) return ''
  return [
    `body[data-dsh-chat-tune][${WIDTH_HANDLE_ATTR}] [data-width-handle]{`,
    'top:auto;',
    'bottom:0;',
    `height:var(${WIDTH_HANDLE_HEIGHT_VAR},${WIDTH_HANDLE_FALLBACK_PX}px);`,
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

  function bindSeat(seat) {
    unbindSeat()
    if (seat == null) {
      publishHeight(WIDTH_HANDLE_FALLBACK_PX)
      return
    }
    boundSeat = seat
    const sync = () => publishHeight(seat.offsetHeight)
    sync()
    if (typeof ResizeObserver === 'undefined') return
    seatObserver = new ResizeObserver(sync)
    seatObserver.observe(seat)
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
