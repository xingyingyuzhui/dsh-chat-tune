// dsh-chat-tune —— Client half body. Applies CSS seams, owns prefs, registers settings.
import { createPrefStore } from './chat-tune-prefs.mjs'
import { buildChatCss, SETTINGS_CSS } from './chat-tune-styles.mjs'
import { createTranslator } from './chat-tune-i18n.mjs'
import { registerSettings } from './chat-tune-settings.mjs'
import {
  buildWidthHandleCss,
  createWidthHandleObserver,
  widthHandleActive,
} from './chat-tune-width-handle.mjs'

export function apply(ctx) {
  const doc = document
  const store = createPrefStore(typeof localStorage === 'undefined' ? null : localStorage)
  const i18n = createTranslator(ctx)
  const t = i18n.t
  const widthHandle = createWidthHandleObserver(doc)

  let styleTag = null
  const renderStyle = (prefs) => {
    const chat = prefs.enabled === false ? '' : buildChatCss(prefs)
    const handleCss = buildWidthHandleCss(widthHandleActive(prefs))
    const css = SETTINGS_CSS + (chat ? '\n' + chat : '') + (handleCss ? '\n' + handleCss : '')
    if (styleTag == null) {
      styleTag = doc.createElement('style')
      styleTag.setAttribute('data-dsh-chat-tune', '')
      doc.head.appendChild(styleTag)
    }
    styleTag.textContent = css
  }
  const setEnabled = (enabled) => {
    if (enabled === false) doc.body.removeAttribute('data-dsh-chat-tune')
    else doc.body.setAttribute('data-dsh-chat-tune', '')
  }
  const applyWidthHandleMode = (prefs) => {
    if (widthHandleActive(prefs)) widthHandle.start()
    else widthHandle.stop()
  }
  const syncAll = (prefs) => {
    renderStyle(prefs)
    setEnabled(prefs.enabled)
    applyWidthHandleMode(prefs)
  }

  syncAll(store.get())

  const stopPrefs = store.subscribe(syncAll)

  const stopSettings = registerSettings(ctx, getReact(), store, t)

  ctx.effect(() => () => {
    stopPrefs()
    widthHandle.stop()
    if (typeof stopSettings === 'function') stopSettings()
    i18n.dispose()
    if (styleTag != null) styleTag.remove()
    doc.body.removeAttribute('data-dsh-chat-tune')
  })
}

function getReact() {
  try {
    if (typeof require === 'function') return require('react')
  } catch {
    return null
  }
  return null
}
