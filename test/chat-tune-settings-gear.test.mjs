import assert from 'node:assert/strict'
import test from 'node:test'
import {
  ACCOUNT_ATTR,
  GEAR_ATTR,
  HIDE_ATTR,
  buildSettingsGearCss,
  createSettingsGearController,
  isAccountMenu,
  isAccountTrigger,
  itemLabel,
  labelMatches,
  openSettingsFromFiber,
  settingsItem,
} from '../chat-tune-settings-gear.mjs'

function el(tag, attrs = {}, text = '') {
  const node = {
    tagName: tag.toUpperCase(),
    attrs: { ...attrs },
    children: [],
    parentElement: null,
    textContent: text,
    innerHTML: '',
    removed: false,
    listeners: {},
    getAttribute(key) { return Object.prototype.hasOwnProperty.call(this.attrs, key) ? this.attrs[key] : null },
    setAttribute(key, value) { this.attrs[key] = value },
    removeAttribute(key) { delete this.attrs[key] },
    addEventListener(type, fn) { this.listeners[type] = fn },
    click() { this.clicks = (this.clicks || 0) + 1 },
    remove() { this.removed = true },
    querySelector(sel) { return this.querySelectorAll(sel)[0] ?? null },
    querySelectorAll(sel) {
      const out = []
      const walk = (n) => {
        if (match(n, sel)) out.push(n)
        for (const child of n.children) walk(child)
      }
      for (const child of this.children) walk(child)
      return out
    },
    insertAdjacentElement(where, child) {
      child.parentElement = this.parentElement
      const kids = this.parentElement.children
      const index = kids.indexOf(this)
      kids.splice(where === 'afterend' ? index + 1 : index, 0, child)
    },
  }
  return node
}

function match(node, sel) {
  if (sel === `[${GEAR_ATTR}]`) return node.getAttribute(GEAR_ATTR) != null
  if (sel === 'button[aria-label]') return node.tagName === 'BUTTON' && node.getAttribute('aria-label') != null
  if (sel === '[role="menu"]') return node.getAttribute('role') === 'menu'
  if (sel === '[role="menuitem"]') return node.getAttribute('role') === 'menuitem'
  if (sel === '[class*="itemLabel"]') return String(node.className || '').includes('itemLabel')
  return false
}

function append(parent, child) {
  child.parentElement = parent
  parent.children.push(child)
  parent.textContent += child.textContent
  return child
}

function docOf(root) {
  return {
    body: root,
    documentElement: root,
    createElement(tag) { return el(tag) },
    querySelector(sel) { return root.querySelector(sel) },
    querySelectorAll(sel) {
      const out = match(root, sel) ? [root] : []
      return out.concat(root.querySelectorAll(sel))
    },
  }
}

test('itemLabel prefers .itemLabel over shortcut sibling text', () => {
  const item = el('button', { role: 'menuitem' }, '设置⌘,')
  const title = el('span', {}, '设置')
  title.className = 'itemLabel'
  const shortcut = el('span', {}, '⌘,')
  shortcut.className = 'shortcut'
  append(item, title)
  append(item, shortcut)
  assert.equal(itemLabel(item), '设置')
  assert.equal(labelMatches('设置⌘,', ['设置']), true)
})

test('isAccountMenu tolerates shortcut-bearing settings rows', () => {
  const settings = el('button', { role: 'menuitem' }, '设置⌘,')
  const title = el('span', {}, '设置')
  title.className = 'itemLabel'
  append(settings, title)
  const contact = el('button', { role: 'menuitem' }, '意见反馈')
  const signOut = el('button', { role: 'menuitem' }, '退出登录')
  assert.equal(isAccountMenu([settings, contact, signOut]), true)
  assert.equal(isAccountMenu([settings, signOut]), false)
  assert.equal(settingsItem([settings, contact]), settings)
})

test('isAccountTrigger matches the official account button', () => {
  assert.equal(isAccountTrigger(el('button', { 'aria-label': '账号菜单' })), true)
  assert.equal(isAccountTrigger(el('button', { 'aria-label': 'Account menu' })), true)
  assert.equal(isAccountTrigger(el('button', { 'aria-label': '设置' })), false)
})

test('buildSettingsGearCss lays the gear beside the account row', () => {
  const css = buildSettingsGearCss()
  assert.match(css, new RegExp(`\\[${ACCOUNT_ATTR}\\]\\{display:flex`))
  assert.match(css, new RegExp(`\\[${GEAR_ATTR}\\]`))
  assert.match(css, new RegExp(`\\[${HIDE_ATTR}\\]\\{display:none`))
})

test('openSettingsFromFiber calls the owner openSettings prop', () => {
  const calls = []
  const trigger = el('button', { 'aria-label': '账号菜单' })
  trigger.__reactFiber$test = {
    memoizedProps: {},
    return: {
      memoizedProps: { openSettings: () => { calls.push(1) } },
      return: null,
    },
  }
  assert.equal(openSettingsFromFiber(trigger), true)
  assert.deepEqual(calls, [1])
})

test('mount inserts a gear and click prefers fiber openSettings', () => {
  const trigger = el('button', { 'aria-label': '账号菜单', 'aria-expanded': 'false' })
  const calls = []
  trigger.__reactFiber$test = {
    memoizedProps: { openSettings: () => { calls.push('open') } },
    return: null,
  }
  const anchor = el('span')
  const row = el('div')
  append(anchor, trigger)
  append(row, anchor)
  const root = el('div')
  append(root, row)
  const doc = docOf(root)
  const gear = createSettingsGearController(doc, () => '设置')
  gear.mount(trigger)
  assert.equal(row.getAttribute(ACCOUNT_ATTR), '')
  const button = row.querySelector(`[${GEAR_ATTR}]`)
  assert.equal(button.getAttribute('aria-label'), '设置')
  assert.match(button.innerHTML, /stroke-width="1\.3"/)
  assert.match(button.innerHTML, /M8 9\.75012/)
  button.listeners.click({ preventDefault() {}, stopPropagation() {} })
  assert.deepEqual(calls, ['open'])
  assert.equal(trigger.clicks || 0, 0)
})

test('openSettings waits until the account menu is mounted when fiber is absent', () => {
  const trigger = el('button', { 'aria-label': '账号菜单', 'aria-expanded': 'false' })
  const frames = []
  const doc = {
    body: el('div'),
    querySelector() { return null },
    querySelectorAll() { return [] },
    defaultView: { requestAnimationFrame(fn) { frames.push(fn) } },
  }
  const gear = createSettingsGearController(doc, () => '设置')
  const settings = el('button', { role: 'menuitem' }, '设置')
  const title = el('span', {}, '设置')
  title.className = 'itemLabel'
  append(settings, title)
  const contact = el('button', { role: 'menuitem' }, '意见反馈')
  const menu = el('div', { role: 'menu' })
  append(menu, settings)
  append(menu, contact)
  assert.equal(gear.openSettings(trigger), false)
  assert.equal(trigger.clicks, 1)
  doc.querySelectorAll = (sel) => (sel === '[role="menu"]' ? [menu] : menu.querySelectorAll(sel))
  frames[0]()
  assert.equal(settings.clicks, 1)
})

test('start watches childList only so its own aria-label writes cannot loop', () => {
  let options = null
  globalThis.MutationObserver = class {
    observe(_root, opts) { options = opts }
    disconnect() {}
  }
  const doc = {
    body: { nodeType: 1 },
    querySelector() { return null },
    querySelectorAll() { return [] },
  }
  const gear = createSettingsGearController(doc, () => '设置')
  gear.start()
  assert.deepEqual(options, { childList: true, subtree: true })
  gear.stop()
})

test('mount skips the collapsed rail', () => {
  const trigger = el('button', { 'aria-label': 'Account menu', 'data-collapsed': 'true' })
  const anchor = el('span')
  const row = el('div')
  append(anchor, trigger)
  append(row, anchor)
  const doc = docOf(row)
  createSettingsGearController(doc, () => 'Settings').mount(trigger)
  assert.equal(row.querySelector(`[${GEAR_ATTR}]`), null)
})
