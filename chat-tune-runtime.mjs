// dsh-chat-tune —— Client half body. Applies CSS seams, owns prefs, registers settings.
import { createPrefStore } from './chat-tune-prefs.mjs'
import { buildChatCss, SETTINGS_CSS } from './chat-tune-styles.mjs'
import { createTranslator, detectLang } from './chat-tune-i18n.mjs'
import { registerSettings } from './chat-tune-settings.mjs'
import {
  buildWidthHandleCss,
  createWidthHandleObserver,
  widthHandleActive,
} from './chat-tune-width-handle.mjs'
import { stickyPromptActive } from './chat-tune-sticky-logic.mjs'
import { buildStickyCss } from './chat-tune-sticky-styles.mjs'
import { createStickyPromptController } from './chat-tune-sticky.mjs'
import { registerUserNodeOverride, restoreRetractedTurns } from './chat-tune-user-node.mjs'
import { buildSettingsGearCss, createSettingsGearController } from './chat-tune-settings-gear.mjs'
import { createSessionMenuController } from './chat-tune-session-menu.mjs'

export function apply(ctx) {
  const doc = document
  const store = createPrefStore(typeof localStorage === 'undefined' ? null : localStorage)
  const i18n = createTranslator(ctx)
  const t = i18n.t
  const widthHandle = createWidthHandleObserver(doc)
  const stickyPrompt = createStickyPromptController(doc)
  const settingsGear = createSettingsGearController(doc, () => t('settingsGear'))
  const sessionMenu = createSessionMenuController(doc, {
    t,
    detectLang: () => {
      try {
        const snap = ctx.locale && (ctx.locale.getLocale ? ctx.locale.getLocale() : ctx.locale.getSnapshot())
        if (snap && typeof snap.active === 'string' && snap.active) return detectLang(snap.active)
      } catch { /* fall through */ }
      const tag = (doc.documentElement && doc.documentElement.lang)
        || (typeof navigator !== 'undefined' ? navigator.language : '')
        || 'zh'
      return detectLang(tag)
    },
  })
  const React = getReact()
  let stopUserNode = null

  let styleTag = null
  const renderStyle = (prefs) => {
    const chat = prefs.enabled === false ? '' : buildChatCss(prefs)
    const handleCss = buildWidthHandleCss(widthHandleActive(prefs))
    const stickyCss = buildStickyCss(stickyPromptActive(prefs))
    const css = SETTINGS_CSS
      + '\n' + buildSettingsGearCss()
      + '\n' + sessionMenu.css
      + (chat ? '\n' + chat : '')
      + (handleCss ? '\n' + handleCss : '')
      + (stickyCss ? '\n' + stickyCss : '')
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
  const applyStickyPrompt = (prefs) => {
    const on = stickyPromptActive(prefs)
    if (on) stickyPrompt.start()
    else stickyPrompt.stop()
    if (on && React != null) {
      if (stopUserNode == null) stopUserNode = registerUserNodeOverride(ctx, React)
    } else if (stopUserNode != null) {
      stopUserNode()
      stopUserNode = null
    }
  }
  const syncAll = (prefs) => {
    renderStyle(prefs)
    setEnabled(prefs.enabled)
    applyWidthHandleMode(prefs)
    applyStickyPrompt(prefs)
  }

  try {
    settingsGear.start()
  } catch {
    /* a gear failure must not wedge the client boot */
  }
  try {
    sessionMenu.start(ctx)
  } catch {
    /* menu failure must not wedge the client boot */
  }
  syncAll(store.get())

  const stopPrefs = store.subscribe(syncAll)

  const stopSettings = registerSettings(ctx, React, store, t)

  let unsubSessions = null
  try {
    const sessions = ctx.get('sessions')
    let lastSessionId = null
    if (sessions && sessions.list && typeof sessions.list.subscribe === 'function') {
      unsubSessions = sessions.list.subscribe(() => {
        const snap = typeof sessions.list.getSnapshot === 'function' ? sessions.list.getSnapshot() : null
        const curr = snap ? snap.current : null
        if (curr != null && curr !== lastSessionId) {
          lastSessionId = curr
          restoreRetractedTurns()
        }
      })
    }
  } catch {
    /* ignore */
  }

  ctx.effect(() => () => {
    stopPrefs()
    widthHandle.stop()
    stickyPrompt.stop()
    settingsGear.stop()
    sessionMenu.stop()
    if (typeof stopUserNode === 'function') stopUserNode()
    stopUserNode = null
    if (typeof stopSettings === 'function') stopSettings()
    if (typeof unsubSessions === 'function') unsubSessions()
    unsubSessions = null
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
