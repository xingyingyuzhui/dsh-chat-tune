import assert from 'node:assert/strict'
import test from 'node:test'
import {
  WIDTH_HANDLE_ATTR,
  WIDTH_HANDLE_HEIGHT_VAR,
  WIDTH_HANDLE_FALLBACK_PX,
  WIDTH_HANDLE_Z_INDEX,
  buildWidthHandleCss,
  createWidthHandleObserver,
  widthHandleActive,
} from '../chat-tune-width-handle.mjs'
import { normalizePrefs } from '../chat-tune-prefs.mjs'

test('widthHandleActive respects enabled and composerWidthOnly', () => {
  assert.equal(widthHandleActive(normalizePrefs(null)), true)
  assert.equal(widthHandleActive(normalizePrefs({ enabled: false })), false)
  assert.equal(widthHandleActive(normalizePrefs({ composerWidthOnly: false })), false)
})

test('buildWidthHandleCss pins strip to bottom seat band above the composer', () => {
  assert.equal(buildWidthHandleCss(false), '')
  const css = buildWidthHandleCss(true)
  assert.match(css, /body\[data-dsh-chat-tune\]\[data-dsh-chat-tune-width-only\]/)
  assert.match(css, /top:auto!important/)
  assert.match(css, /bottom:0!important/)
  assert.match(css, new RegExp(`height:var\\(${WIDTH_HANDLE_HEIGHT_VAR.replace(/-/g, '\\-')}`))
  assert.match(css, new RegExp(`z-index:${WIDTH_HANDLE_Z_INDEX}!important`))
  assert.doesNotMatch(css, /clip-path/)
})

test('start sets body attr and publishes seat height', () => {
  const calls = []
  globalThis.ResizeObserver = class {
    constructor(cb) {
      this.cb = cb
    }
    observe(el) {
      calls.push(['observe', el.offsetHeight])
    }
    disconnect() {
      calls.push('disconnect')
    }
  }
  globalThis.MutationObserver = class {
    constructor() {}
    observe() {
      calls.push('mo')
    }
    disconnect() {
      calls.push('mo-disc')
    }
  }

  const style = {
    setProperty(key, value) {
      calls.push([key, value])
    },
    removeProperty(key) {
      calls.push(['rm', key])
    },
  }
  const body = {
    attrs: {},
    setAttribute(key) {
      this.attrs[key] = ''
    },
    removeAttribute(key) {
      delete this.attrs[key]
    },
  }
  const seat = {
    offsetHeight: 188,
    getBoundingClientRect() {
      return { top: 600, bottom: 788, left: 0, right: 100 }
    },
    closest(sel) {
      if (sel === '[data-conversation-content]') {
        return {
          getBoundingClientRect() {
            return { top: 0, bottom: 800, left: 0, right: 100 }
          },
        }
      }
      return null
    },
  }
  const doc = {
    documentElement: { style },
    body,
    querySelector(sel) {
      if (sel === '[data-composer-seat]') return seat
      if (sel === '[data-slot="conversation"]') return {}
      return null
    },
  }

  const obs = createWidthHandleObserver(doc)
  obs.start()
  assert.ok(Object.prototype.hasOwnProperty.call(body.attrs, WIDTH_HANDLE_ATTR))
  // fromBottom = 800 - 600 = 200
  assert.ok(calls.some((c) => c[0] === WIDTH_HANDLE_HEIGHT_VAR && c[1] === '200px'))
  obs.stop()
  assert.equal(body.attrs[WIDTH_HANDLE_ATTR], undefined)
  assert.ok(calls.includes('disconnect'))
  assert.ok(calls.includes('mo-disc'))
})

test('start without seat falls back to default height', () => {
  const calls = []
  globalThis.ResizeObserver = class {
    observe() {}
    disconnect() {}
  }
  globalThis.MutationObserver = class {
    observe() {}
    disconnect() {}
  }
  const doc = {
    documentElement: {
      style: {
        setProperty(key, value) {
          calls.push([key, value])
        },
        removeProperty() {},
      },
    },
    body: {
      setAttribute() {},
      removeAttribute() {},
    },
    querySelector() {
      return null
    },
  }
  const obs = createWidthHandleObserver(doc)
  obs.start()
  assert.ok(calls.some((c) => c[0] === WIDTH_HANDLE_HEIGHT_VAR && c[1] === `${WIDTH_HANDLE_FALLBACK_PX}px`))
  obs.stop()
})

test('start is idempotent', () => {
  globalThis.ResizeObserver = class {
    observe() {}
    disconnect() {}
  }
  globalThis.MutationObserver = class {
    observe() {}
    disconnect() {}
  }
  let attrCount = 0
  const doc = {
    documentElement: { style: { setProperty() {}, removeProperty() {} } },
    body: {
      setAttribute() {
        attrCount += 1
      },
      removeAttribute() {},
    },
    querySelector: () => ({
      offsetHeight: 120,
      getBoundingClientRect: () => ({ top: 0, bottom: 120 }),
      closest: () => null,
    }),
  }
  const obs = createWidthHandleObserver(doc)
  obs.start()
  obs.start()
  assert.equal(attrCount, 1)
  obs.stop()
})
