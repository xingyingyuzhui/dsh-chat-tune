// Move 设置 out of the account bubble onto a gear beside the username.
// Official AccountMenu (ui-settings-account) owns sign-in, feedback, and
// sign-out. This only adds the gear and hides the settings row in that menu.

export const GEAR_ATTR = 'data-dsh-chat-tune-settings-gear'
export const ACCOUNT_ATTR = 'data-dsh-chat-tune-account'
export const HIDE_ATTR = 'data-dsh-chat-tune-hide-settings'

export const ACCOUNT_TRIGGER_LABELS = ['账号菜单', 'Account menu']
export const SETTINGS_ITEM_LABELS = ['设置', 'Settings']
export const CONTACT_ITEM_LABELS = ['意见反馈', 'Feedback']

// Official IconSettingsOutlineMedium (ui-primitives, stroke 1.3, 16px).
const GEAR_SVG = '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" stroke-width="1.3"><path d="M8 9.75012C8.9665 9.75012 9.75 8.96662 9.75 8.00012C9.75 7.03362 8.9665 6.25012 8 6.25012C7.0335 6.25012 6.25 7.03362 6.25 8.00012C6.25 8.96662 7.0335 9.75012 8 9.75012Z" stroke="currentColor"/><path d="M13.0107 7.79377C12.9505 7.89401 12.9205 7.94413 12.9205 7.99951C12.9205 8.0549 12.9505 8.10502 13.0106 8.20528L13.9849 9.83006C14.045 9.93029 14.0751 9.9804 14.0751 10.0358C14.0751 10.0911 14.045 10.1413 13.9849 10.2415L13.0037 11.8777C12.9468 11.9726 12.9184 12.0201 12.8725 12.0461C12.8267 12.072 12.7713 12.072 12.6607 12.072H10.6704C10.5598 12.072 10.5045 12.072 10.4586 12.098C10.4128 12.1239 10.3843 12.1714 10.3274 12.2662L9.33825 13.9142C9.28133 14.009 9.25287 14.0564 9.20703 14.0823C9.16118 14.1083 9.10588 14.1083 8.99529 14.1083H7.00486C6.89426 14.1083 6.83896 14.1083 6.79312 14.0823C6.74727 14.0564 6.71881 14.009 6.6619 13.9142L5.67273 12.2662C5.61581 12.1714 5.58735 12.1239 5.54151 12.098C5.49566 12.072 5.44036 12.072 5.32977 12.072H3.33945C3.2288 12.072 3.17347 12.072 3.12761 12.0461C3.08176 12.0201 3.0533 11.9726 2.9964 11.8777L2.0152 10.2415C1.9551 10.1413 1.92505 10.0911 1.92505 10.0358C1.92505 9.9804 1.9551 9.93029 2.0152 9.83006L2.98951 8.20528C3.04963 8.10502 3.07969 8.0549 3.07969 7.99951C3.07968 7.94413 3.04961 7.89401 2.98946 7.79377L2.01529 6.17011C1.95514 6.06987 1.92507 6.01975 1.92507 5.96437C1.92506 5.90899 1.95512 5.85886 2.01524 5.7586L2.9964 4.1224C3.0533 4.0275 3.08176 3.98005 3.12761 3.95408C3.17347 3.92811 3.2288 3.92811 3.33945 3.92811H5.32977C5.44036 3.92811 5.49566 3.92811 5.54151 3.90216C5.58735 3.87621 5.61581 3.82879 5.67273 3.73397L6.6619 2.08599C6.71881 1.99116 6.74727 1.94375 6.79312 1.9178C6.83896 1.89185 6.89426 1.89185 7.00486 1.89185H8.99529C9.10588 1.89185 9.16118 1.89185 9.20703 1.9178C9.25287 1.94375 9.28133 1.99116 9.33825 2.08599L10.3274 3.73397C10.3843 3.82879 10.4128 3.87621 10.4586 3.90216C10.5045 3.92811 10.5598 3.92811 10.6704 3.92811H12.6607C12.7713 3.92811 12.8267 3.92811 12.8725 3.95408C12.9184 3.98005 12.9468 4.0275 13.0037 4.1224L13.9849 5.7586C14.045 5.85886 14.0751 5.90899 14.0751 5.96437C14.0751 6.01975 14.045 6.06987 13.9849 6.17011L13.0107 7.79377Z" stroke="currentColor" stroke-miterlimit="10"/></svg>'

export function itemLabel(el) {
  // Official Menu (0.1.7-rc+) puts the title in .itemLabel and the shortcut
  // (⌘,) in a sibling .shortcut — textContent of the menuitem is no longer exact.
  const titled = typeof el?.querySelector === 'function'
    ? el.querySelector('[class*="itemLabel"]')
    : null
  const raw = titled != null ? titled.textContent : el?.textContent
  return String(raw ?? '').replace(/\s+/g, ' ').trim()
}

export function labelMatches(label, candidates) {
  if (!label) return false
  if (candidates.includes(label)) return true
  // Tolerate trailing shortcut glyphs / spacing if .itemLabel is missing.
  return candidates.some((name) => label === name || label.startsWith(name + ' ') || label.startsWith(name + '⌘') || label.startsWith(name + 'Ctrl'))
}

export function isAccountTrigger(el) {
  if (el == null || el.tagName !== 'BUTTON') return false
  return ACCOUNT_TRIGGER_LABELS.includes(el.getAttribute('aria-label') || '')
}

export function isAccountMenu(items) {
  const labels = items.map(itemLabel)
  const hasSettings = labels.some((label) => labelMatches(label, SETTINGS_ITEM_LABELS))
  const hasContact = labels.some((label) => labelMatches(label, CONTACT_ITEM_LABELS))
  return hasSettings && hasContact
}

export function settingsItem(items) {
  return items.find((el) => labelMatches(itemLabel(el), SETTINGS_ITEM_LABELS)) ?? null
}

export function reactFiber(el) {
  if (el == null) return null
  for (const key in el) {
    if (key.indexOf('__reactFiber$') === 0 || key.indexOf('__reactInternalInstance$') === 0) return el[key]
  }
  return null
}

/** Walk up from the account trigger to SettingsRoot's openSettings owner prop. */
export function openSettingsFromFiber(trigger) {
  let fiber = reactFiber(trigger)
  let hops = 0
  while (fiber != null && hops < 40) {
    const props = fiber.memoizedProps || fiber.pendingProps
    if (props != null && typeof props.openSettings === 'function') {
      props.openSettings()
      return true
    }
    fiber = fiber.return
    hops += 1
  }
  return false
}

export function buildSettingsGearCss() {
  return [
    `[${ACCOUNT_ATTR}]{display:flex;align-items:center;gap:2px;min-width:0}`,
    `[${ACCOUNT_ATTR}]>span{flex:1;min-width:0;width:auto}`,
    `[${GEAR_ATTR}]{display:inline-flex;align-items:center;justify-content:center;flex:none;box-sizing:border-box;width:44px;height:44px;margin:0;padding:0;border:0;border-radius:12px;background:transparent;color:var(--dsw-alias-label-secondary,var(--dsw-alias-label-tertiary,#8b93a0));cursor:pointer}`,
    `[${GEAR_ATTR}]:hover{background:var(--dsw-alias-interactive-bg-hover,rgba(128,128,128,.12));color:var(--dsw-alias-label-primary,inherit)}`,
    `[${GEAR_ATTR}]:focus-visible{outline:2px solid var(--dsw-alias-brand-primary,#3b82f6);outline-offset:2px}`,
    `[${HIDE_ATTR}]{display:none!important}`,
  ].join('')
}

export function createSettingsGearController(doc, label) {
  let observer = null
  let active = false
  const gearLabel = () => (typeof label === 'function' ? label() : 'Settings')

  function hideSettingsRows() {
    const menus = doc.querySelectorAll('[role="menu"]')
    for (const menu of menus) {
      const items = [...menu.querySelectorAll('[role="menuitem"]')]
      if (!isAccountMenu(items)) continue
      const item = settingsItem(items)
      if (item != null) item.setAttribute(HIDE_ATTR, '')
    }
  }

  function findSettingsItem() {
    const menus = doc.querySelectorAll('[role="menu"]')
    for (const menu of menus) {
      const items = [...menu.querySelectorAll('[role="menuitem"]')]
      if (!isAccountMenu(items)) continue
      const item = settingsItem(items)
      if (item != null) return item
    }
    return null
  }

  function activateSettingsItem(item) {
    item.removeAttribute(HIDE_ATTR)
    item.click()
  }

  function openSettings(trigger) {
    // Prefer the owner callback (no menu flash). Shortcut-bearing menus broke
    // the old "open account menu → click 设置" path when textContent grew ⌘,.
    if (openSettingsFromFiber(trigger)) {
      if (trigger.getAttribute('aria-expanded') === 'true') trigger.click()
      return true
    }
    if (trigger.getAttribute('aria-expanded') !== 'true') trigger.click()
    const ready = findSettingsItem()
    if (ready != null) {
      activateSettingsItem(ready)
      return true
    }
    // AccountMenu mounts the portal on the click's React commit, after this handler.
    let left = 8
    const raf = doc.defaultView?.requestAnimationFrame ?? globalThis.requestAnimationFrame
    const retry = () => {
      const item = findSettingsItem()
      if (item != null) {
        activateSettingsItem(item)
        return
      }
      left -= 1
      if (left > 0 && typeof raf === 'function') raf(retry)
    }
    if (typeof raf === 'function') raf(retry)
    return false
  }

  function mount(trigger) {
    if (trigger.getAttribute('data-collapsed') === 'true') {
      unmount(trigger)
      return
    }
    const anchor = trigger.parentElement
    const row = anchor?.parentElement
    if (row == null || anchor == null) return
    if (row.getAttribute(ACCOUNT_ATTR) == null) row.setAttribute(ACCOUNT_ATTR, '')
    let gear = row.querySelector(`[${GEAR_ATTR}]`)
    if (gear == null) {
      gear = doc.createElement('button')
      gear.type = 'button'
      gear.setAttribute(GEAR_ATTR, '')
      const name = gearLabel()
      gear.setAttribute('aria-label', name)
      gear.innerHTML = GEAR_SVG
      gear.addEventListener('click', (event) => {
        event.preventDefault()
        event.stopPropagation()
        openSettings(trigger)
      })
      anchor.insertAdjacentElement('afterend', gear)
    } else if (gear.getAttribute('aria-label') !== gearLabel()) {
      gear.setAttribute('aria-label', gearLabel())
    }
  }

  function unmount(trigger) {
    const row = trigger.parentElement?.parentElement
    const gear = row?.querySelector(`[${GEAR_ATTR}]`)
    gear?.remove()
  }

  let scheduled = false
  let mutating = false

  function scan() {
    if (!active || mutating) return
    mutating = true
    try {
      const buttons = doc.querySelectorAll('button[aria-label]')
      for (const button of buttons) {
        if (isAccountTrigger(button)) mount(button)
      }
      if (doc.querySelector('[role="menu"]') != null) hideSettingsRows()
    } finally {
      mutating = false
    }
  }

  function schedule() {
    if (!active || scheduled) return
    scheduled = true
    const raf = doc.defaultView?.requestAnimationFrame ?? globalThis.requestAnimationFrame
    const run = () => {
      scheduled = false
      scan()
    }
    if (typeof raf === 'function') raf(run)
    else run()
  }

  function start() {
    if (active) return
    active = true
    scan()
    if (typeof MutationObserver === 'undefined') return
    // Child list only. Watching aria-label retriggers this observer: mount
    // writes that attribute, and a whole-document attribute listener never goes idle.
    observer = new MutationObserver(schedule)
    const root = doc.body ?? doc.documentElement
    if (root != null) observer.observe(root, { childList: true, subtree: true })
  }

  function stop() {
    if (!active) return
    active = false
    observer?.disconnect()
    observer = null
    const gears = doc.querySelectorAll(`[${GEAR_ATTR}]`)
    for (const gear of gears) gear.remove()
    const rows = doc.querySelectorAll(`[${ACCOUNT_ATTR}]`)
    for (const row of rows) row.removeAttribute(ACCOUNT_ATTR)
  }

  return { start, stop, scan, openSettings, mount }
}
