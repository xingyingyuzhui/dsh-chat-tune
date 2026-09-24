// Append copy-id / export Markdown / permanent-delete to the official session ⋯ menu.
// Official rename / fork / archive / pin stay host-native — do not duplicate.
import {
  isSessionId,
  resolveFromRow,
  sessionIdFromEl,
  tagRow,
} from './chat-tune-session-identity.mjs'
import {
  ICON_COPY,
  ICON_EXPORT,
  ICON_TRASH,
  ITEM_ATTR,
  SESSION_MENU_CSS,
} from './chat-tune-session-menu-styles.mjs'

export function createSessionMenuController(doc, opts) {
  const t = opts.t
  const detectLang = opts.detectLang
  let lastRow = null
  let lastSessionId = ''
  let catalog = []
  let unsubLocale = function () {}
  let observer = null
  let stopTimer = null
  let started = false
  let scheduled = false

  function post(path, payload) {
    return fetch(path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-DSH-Chat-Tune': '1' },
      body: JSON.stringify(payload),
    }).then((res) => res.json().catch(() => ({ ok: false, error: 'bad response' })))
  }

  function refreshCatalog() {
    return post('/dsh-chat-tune/catalog', {}).then((data) => {
      catalog = data && data.ok === true && Array.isArray(data.sessions) ? data.sessions : []
      return catalog
    }).catch(() => {
      catalog = []
      return catalog
    })
  }

  function payloadForAction() {
    let id = lastSessionId
    if (lastRow != null) id = tagRow(lastRow) || id
    if (isSessionId(id)) return { sessionId: id }
    return resolveFromRow(lastRow, lastSessionId, catalog)
  }

  function closeMenus() {
    doc.body.dispatchEvent(new MouseEvent('pointerdown', { bubbles: true, cancelable: true }))
    doc.body.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }))
  }

  function dialog(title, bodyText, actions) {
    const overlay = doc.createElement('div')
    overlay.className = 'dct-overlay'
    const box = doc.createElement('div')
    box.className = 'dct-dialog'
    const head = doc.createElement('div')
    head.className = 'dct-dialog-head'
    head.textContent = title
    const body = doc.createElement('div')
    body.className = 'dct-dialog-body'
    if (typeof bodyText === 'string') body.textContent = bodyText
    else body.appendChild(bodyText)
    const foot = doc.createElement('div')
    foot.className = 'dct-dialog-actions'
    actions.forEach((action) => {
      const btn = doc.createElement('button')
      btn.type = 'button'
      btn.className = 'dct-btn ' + (action.tone || '')
      btn.textContent = action.label
      btn.addEventListener('click', () => {
        overlay.remove()
        if (action.onClick) action.onClick()
      })
      foot.appendChild(btn)
    })
    box.appendChild(head)
    box.appendChild(body)
    box.appendChild(foot)
    overlay.appendChild(box)
    overlay.addEventListener('click', (event) => {
      if (event.target === overlay) overlay.remove()
    })
    doc.body.appendChild(overlay)
    return overlay
  }

  function alertError(message) {
    let text = String(message || '')
    if (text.indexOf('still live') !== -1) text = detectLang() === 'zh' ? '会话还在运行，没能从内存里卸下。' : text
    else if (text.indexOf('files not found') !== -1) text = detectLang() === 'zh' ? '找不到会话文件。' : text
    dialog(t('sessionFail'), text, [{ label: t('sessionOk'), tone: 'dct-primary' }])
  }

  function downloadMarkdown(data) {
    const blob = new Blob([data.markdown], { type: 'text/markdown;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = doc.createElement('a')
    a.href = url
    a.download = data.filename || 'session.md'
    doc.body.appendChild(a)
    a.click()
    a.remove()
    setTimeout(() => { URL.revokeObjectURL(url) }, 3000)
  }

  function runExport(payload) {
    payload.lang = detectLang()
    return post('/dsh-chat-tune/export', payload).then((data) => {
      if (data.ok !== true) {
        if (data.ambiguous === true) return pickCandidate(data.candidates, 'export')
        alertError(data.error)
        return
      }
      downloadMarkdown(data)
    }).catch((error) => { alertError(error) })
  }

  function clientSessions(ctx) {
    try {
      return ctx.sessions || (typeof ctx.get === 'function' ? ctx.get('sessions') : null)
    } catch {
      return null
    }
  }

  function toast(message) {
    const existing = doc.querySelector('.dct-toast')
    if (existing != null) existing.remove()
    const el = doc.createElement('div')
    el.className = 'dct-toast'
    el.setAttribute(ITEM_ATTR, '')
    el.textContent = message
    doc.body.appendChild(el)
    setTimeout(() => { if (el.parentNode) el.remove() }, 1800)
  }

  function copyText(text) {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      return navigator.clipboard.writeText(text)
    }
    return new Promise((resolve, reject) => {
      const ta = doc.createElement('textarea')
      ta.value = text
      ta.setAttribute('readonly', '')
      ta.style.cssText = 'position:fixed;left:-9999px;top:0'
      doc.body.appendChild(ta)
      ta.select()
      try {
        if (doc.execCommand('copy')) resolve()
        else reject(new Error('copy failed'))
      } catch (error) {
        reject(error)
      }
      ta.remove()
    })
  }

  function afterDelete(ctx, sessionId) {
    const sessions = clientSessions(ctx)
    if (sessions != null && sessions.list != null && typeof sessions.list.getSnapshot === 'function') {
      const snap = sessions.list.getSnapshot()
      if (snap != null && snap.current === sessionId && typeof sessions.clear === 'function') {
        sessions.clear()
      }
    }
    if (sessions != null && typeof sessions.refresh === 'function') {
      Promise.resolve(sessions.refresh()).catch(() => { /* list stream may already have dropped it */ })
    }
    const rows = doc.querySelectorAll('[role="treeitem"][data-session-id="' + sessionId + '"]')
    for (let i = 0; i < rows.length; i++) {
      const row = rows[i]
      row.setAttribute('hidden', '')
      row.style.display = 'none'
    }
    if (lastSessionId === sessionId) lastSessionId = ''
    if (lastRow != null && lastRow.getAttribute('data-session-id') === sessionId) lastRow = null
  }

  function runDelete(ctx, payload) {
    return post('/dsh-chat-tune/delete', payload).then((data) => {
      if (data.ok !== true) {
        if (data.ambiguous === true) return pickCandidate(data.candidates, 'delete')
        alertError(data.error)
        return
      }
      try {
        afterDelete(ctx, data.sessionId || payload.sessionId)
      } catch {
        // Delete already committed; UI sync must not look like a failed delete.
      }
    }).catch((error) => { alertError(error) })
  }

  function withPayload(ctx, action, payload) {
    if (payload == null) {
      alertError(t('sessionNoId'))
      return
    }
    if (payload.candidates) {
      pickCandidate(payload.candidates, action)
      return
    }
    if (payload.sessionId) lastSessionId = payload.sessionId
    if (action === 'export') runExport(payload)
    else if (action === 'copy') runCopy(payload)
    else runDelete(ctx, payload)
  }

  function runCopy(payload) {
    const id = payload && payload.sessionId
    if (!isSessionId(id)) {
      alertError(t('sessionNoId'))
      return
    }
    copyText(id).then(() => {
      toast(t('sessionCopiedId'))
    }).catch(() => {
      alertError(t('sessionCopyFail'))
    })
  }

  function handleCopy(ctx) {
    const payload = payloadForAction()
    closeMenus()
    if (payload != null && payload.sessionId) {
      runCopy(payload)
      return
    }
    refreshCatalog().then(() => { withPayload(ctx, 'copy', payloadForAction()) })
  }

  function handleExport(ctx) {
    const payload = payloadForAction()
    closeMenus()
    if (payload != null && payload.sessionId) {
      runExport(payload)
      return
    }
    refreshCatalog().then(() => { withPayload(ctx, 'export', payloadForAction()) })
  }

  function handleDelete(ctx) {
    const payload = payloadForAction()
    closeMenus()
    dialog(t('sessionDeleteTitle'), t('sessionDeleteBody'), [
      { label: t('sessionCancel'), tone: '' },
      {
        label: t('sessionConfirmDelete'), tone: 'dct-danger',
        onClick: function () {
          if (payload != null && payload.sessionId) {
            runDelete(ctx, payload)
            return
          }
          refreshCatalog().then(() => { withPayload(ctx, 'delete', payloadForAction()) })
        },
      },
    ])
  }

  function pickCandidate(candidates, action) {
    const list = doc.createElement('div')
    ;(candidates || []).forEach((candidate) => {
      const row = doc.createElement('div')
      row.className = 'dct-candidate'
      let line = candidate.title || candidate.id
      if (candidate.cwd) line += ' · ' + candidate.cwd
      row.textContent = line
      row.addEventListener('click', () => {
        const payload = { sessionId: candidate.id }
        if (action === 'export') runExport(payload)
        else runDelete(opts.ctx, payload)
      })
      list.appendChild(row)
    })
    dialog(t('sessionPickTitle'), list, [{ label: t('sessionCancel'), tone: '' }])
  }

  function isSessionMenu(menu) {
    const text = menu.textContent || ''
    return /归档会话|Archive session|分叉会话|Fork session/.test(text)
  }

  function makeItem(label, danger, iconSvg, onClick, templateItem, sessionId, actionName) {
    const item = doc.createElement('button')
    item.type = 'button'
    item.setAttribute('role', 'menuitem')
    item.setAttribute(ITEM_ATTR, '')
    if (actionName) item.setAttribute('data-dct-action', actionName)
    if (isSessionId(sessionId)) item.setAttribute('data-session-id', sessionId)
    item.className = 'dct-menu-item' + (danger ? ' dct-danger' : '')
    if (templateItem != null && templateItem.className) item.className += ' ' + templateItem.className
    const icon = doc.createElement('span')
    icon.className = 'dct-menu-icon'
    if (templateItem != null) {
      const officialIcon = templateItem.querySelector('[class*="itemIcon"], [class*="icon"]')
      if (officialIcon != null && officialIcon.className) icon.className += ' ' + officialIcon.className
    }
    icon.innerHTML = iconSvg
    const labelEl = doc.createElement('span')
    labelEl.className = 'dct-menu-label'
    if (templateItem != null) {
      const officialLabel = templateItem.querySelector('[class*="itemLabel"], [class*="label"]')
      if (officialLabel != null && officialLabel.className) labelEl.className += ' ' + officialLabel.className
    }
    labelEl.textContent = label
    item.appendChild(icon)
    item.appendChild(labelEl)
    item.addEventListener('click', (event) => {
      event.preventDefault()
      event.stopPropagation()
      const bound = item.getAttribute('data-session-id')
      if (isSessionId(bound)) lastSessionId = bound
      onClick()
    })
    return item
  }

  function relabelMenuItems() {
    const items = doc.querySelectorAll('[' + ITEM_ATTR + '][data-dct-action]')
    for (let i = 0; i < items.length; i++) {
      const item = items[i]
      const action = item.getAttribute('data-dct-action')
      const key = action === 'copy' ? 'sessionCopyId'
        : action === 'export' ? 'sessionExportMd'
          : action === 'delete' ? 'sessionDelete'
            : ''
      if (!key) continue
      const labelEl = item.querySelector('.dct-menu-label')
      if (labelEl != null) labelEl.textContent = t(key)
    }
  }

  function ensureItems(ctx, menu) {
    if (menu.closest && menu.closest('[data-dar-menu]')) return
    if (menu.getAttribute('data-dar-menu') === '1') return
    if (!isSessionMenu(menu)) return
    if (menu.querySelector('[' + ITEM_ATTR + ']') != null) return
    const sessionId = sessionIdFromEl(menu) || tagRow(lastRow) || lastSessionId
    if (isSessionId(sessionId)) lastSessionId = sessionId
    const template = menu.querySelector('[role="menuitem"]')
    const sep = doc.createElement('div')
    sep.className = 'dct-menu-sep'
    sep.setAttribute(ITEM_ATTR, '')
    sep.setAttribute('role', 'separator')
    if (template != null && template.parentNode != null && template.parentNode.parentNode === menu.querySelector('[role="presentation"]')) {
      const officialSep = menu.querySelector('[role="separator"]')
      if (officialSep != null && officialSep.className) sep.className = officialSep.className
    }
    const copyItem = makeItem(t('sessionCopyId'), false, ICON_COPY, () => handleCopy(ctx), template, sessionId, 'copy')
    const exportItem = makeItem(t('sessionExportMd'), false, ICON_EXPORT, () => handleExport(ctx), template, sessionId, 'export')
    const deleteItem = makeItem(t('sessionDelete'), true, ICON_TRASH, () => handleDelete(ctx), template, sessionId, 'delete')
    const container = menu.querySelector('[role="presentation"]') || menu
    container.appendChild(sep)
    container.appendChild(copyItem)
    container.appendChild(exportItem)
    container.appendChild(deleteItem)
  }

  function scanMenus(ctx) {
    const rows = doc.querySelectorAll('[role="treeitem"]')
    for (let r = 0; r < rows.length; r++) {
      if (rows[r].querySelector('[aria-label]') != null) tagRow(rows[r])
    }
    const menus = doc.querySelectorAll('[role="menu"]')
    for (let i = 0; i < menus.length; i++) {
      const menu = menus[i]
      if (menu.offsetParent === null && menu.getBoundingClientRect().width === 0) continue
      ensureItems(ctx, menu)
    }
  }

  function requestScan(ctx) {
    if (scheduled) return
    scheduled = true
    const run = function () { scheduled = false; scanMenus(ctx) }
    if (typeof requestAnimationFrame === 'function') requestAnimationFrame(run)
    else run()
  }

  const capture = function (event) {
    const target = event.target
    const row = target && typeof target.closest === 'function'
      ? target.closest('[role="treeitem"]')
      : null
    if (row != null && row.querySelector('[aria-label]') != null) {
      lastRow = row
      lastSessionId = tagRow(row) || lastSessionId
    }
  }

  return {
    css: SESSION_MENU_CSS,
    start(ctx) {
      if (started) return
      started = true
      opts.ctx = ctx
      doc.addEventListener('pointerdown', capture, true)
      doc.addEventListener('click', capture, true)
      observer = new MutationObserver(() => { requestScan(ctx) })
      observer.observe(doc.body, { childList: true, subtree: true })
      try {
        const timer = typeof ctx.get === 'function' ? ctx.get('timer') : ctx.timer
        if (timer != null && typeof timer.interval === 'function') {
          stopTimer = timer.interval(() => { scanMenus(ctx) }, 2000)
        }
      } catch { /* timer optional */ }
      try {
        if (ctx.locale && typeof ctx.locale.subscribe === 'function') {
          unsubLocale = ctx.locale.subscribe(() => { relabelMenuItems() }) || function () {}
        }
      } catch { /* locale optional */ }
      refreshCatalog()
      requestScan(ctx)
    },
    stop() {
      if (!started) return
      started = false
      if (observer != null) observer.disconnect()
      observer = null
      if (typeof stopTimer === 'function') stopTimer()
      stopTimer = null
      unsubLocale()
      unsubLocale = function () {}
      doc.removeEventListener('pointerdown', capture, true)
      doc.removeEventListener('click', capture, true)
      const overlays = doc.querySelectorAll('.dct-overlay')
      for (let i = 0; i < overlays.length; i++) overlays[i].remove()
      const items = doc.querySelectorAll('[' + ITEM_ATTR + ']')
      for (let j = 0; j < items.length; j++) items[j].remove()
      lastRow = null
      lastSessionId = ''
      catalog = []
    },
  }
}
