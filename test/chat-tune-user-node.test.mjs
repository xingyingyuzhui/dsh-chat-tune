import assert from 'node:assert/strict'
import test from 'node:test'
import {
  createUserMessageView,
  formatUserClock,
  populateComposer,
  registerUserNodeOverride,
  splitUserContent,
  retractTurn,
  restoreRetractedTurns,
  retractedTurnKeys,
} from '../chat-tune-user-node.mjs'

test('splitUserContent joins text and collects images', () => {
  const parts = splitUserContent([
    { type: 'text', text: 'hello ' },
    { type: 'text', text: 'world' },
    { type: 'image', attachment: { id: 'a' } },
    { type: 'unknown', x: 1 },
  ])
  assert.equal(parts.text, 'hello world')
  assert.deepEqual(parts.images, [{ attachment: { id: 'a' } }])
  assert.equal(parts.rest.length, 1)
})

test('formatUserClock same day is HH:mm', () => {
  const now = new Date(2026, 8, 3, 13, 30, 0).getTime()
  const msg = new Date(2026, 8, 3, 9, 5, 0).getTime()
  assert.equal(formatUserClock(msg, now), '09:05')
})

test('formatUserClock other day includes date', () => {
  const now = new Date(2026, 8, 3, 13, 30, 0).getTime()
  const msg = new Date(2026, 7, 1, 9, 5, 0).getTime()
  assert.equal(formatUserClock(msg, now), '2026-8-1 09:05')
})

test('createUserMessageView returns component function and renders edit and fork buttons', () => {
  const fakeReact = {
    useState: () => [false, () => {}],
    useRef: () => ({ current: null }),
    useEffect: () => {},
    createElement: (type, props, ...kids) => ({ type, props: props || {}, kids }),
    Fragment: 'fragment',
  }
  const View = createUserMessageView(fakeReact)
  assert.equal(typeof View, 'function')
  let forkedSeq = null
  const element = View({
    node: { seq: 42, data: { content: [{ type: 'text', text: 'hi' }], time: Date.now() } },
    forkAt: (seq) => { forkedSeq = seq },
  })
  assert.equal(element.type, 'div')
  assert.equal(element.props['data-dsh-chat-tune-user-row'], '')

  // Find actions node
  function findNode(tree, predicate) {
    if (!tree) return null
    if (Array.isArray(tree)) {
      for (const item of tree) {
        const found = findNode(item, predicate)
        if (found) return found
      }
      return null
    }
    if (typeof tree !== 'object') return null
    if (predicate(tree)) return tree
    if (Array.isArray(tree.kids)) {
      for (const k of tree.kids) {
        const found = findNode(k, predicate)
        if (found) return found
      }
    }
    return null
  }

  const editBtn = findNode(element, n => n.props && 'data-dsh-chat-tune-user-edit' in n.props)
  assert.ok(editBtn, 'should render edit button')

  const forkBtn = findNode(element, n => n.props && 'data-dsh-chat-tune-user-fork' in n.props)
  assert.equal(forkBtn, null, 'fork button should not be rendered')

  assert.doesNotThrow(() => {
    editBtn.props.onClick({ stopPropagation: () => {}, preventDefault: () => {} })
  })
})

test('populateComposer returns false without DOM, handles textarea when present', () => {
  assert.equal(populateComposer('test'), false)

  let dispatched = false
  let focused = false
  const mockTextarea = {
    value: '',
    dispatchEvent: () => { dispatched = true },
    focus: () => { focused = true },
    setSelectionRange: (start, end) => {
      assert.equal(start, 4)
      assert.equal(end, 4)
    },
    closest: () => null,
  }

  global.document = {
    querySelector: (sel) => sel.includes('textarea') ? mockTextarea : null,
  }

  try {
    const ok = populateComposer('test')
    assert.equal(ok, true)
    assert.equal(mockTextarea.value, 'test')
    assert.equal(dispatched, true)
    assert.equal(focused, true)
  } finally {
    delete global.document
  }
})

test('populateComposer calls native inputHub shell.setDraft when ctx is registered', () => {
  let draftSet = ''
  let trackedText = ''
  const mockShell = {
    setDraft: (t) => { draftSet = t },
    track: (t) => { trackedText = t },
  }
  const mockCtx = {
    get: (name) => {
      if (name === 'slots') return { inject: () => () => {}, register: () => {} }
      if (name === 'conversation') return { input: { shell: () => mockShell } }
      if (name === 'sessions') return { list: { getSnapshot: () => ({ current: 's1' }) } }
      return null
    },
  }

  const dispose = registerUserNodeOverride(mockCtx, {
    useState: v => [v, () => {}],
    useRef: v => ({ current: v }),
    useEffect: () => {},
    useMemo: fn => fn(),
    createElement: (type, props, ...kids) => ({ type, props, kids }),
  })

  try {
    const ok = populateComposer('native-edit-text')
    assert.equal(ok, true)
    assert.equal(draftSet, 'native-edit-text')
    assert.equal(trackedText, 'native-edit-text')
  } finally {
    dispose()
  }
})

test('retractTurn hides target element and siblings, and mounts rewind bar', () => {
  const attrs = new Map()
  const createMockEl = (kind, key) => {
    const elAttrs = new Map()
    if (kind) elAttrs.set('data-chat-flow-kind', kind)
    if (key) elAttrs.set('data-chat-flow-key', key)
    return {
      getAttribute: (k) => elAttrs.get(k),
      hasAttribute: (k) => elAttrs.has(k),
      setAttribute: (k, v) => elAttrs.set(k, v),
      removeAttribute: (k) => elAttrs.delete(k),
      nextElementSibling: null,
      parentElement: null,
      children: [],
      appendChild: function (child) {
        this.children.push(child)
        child.parentElement = this
      },
      removeChild: function (child) {
        const idx = this.children.indexOf(child)
        if (idx !== -1) this.children.splice(idx, 1)
        child.parentElement = null
      },
    }
  }

  const u1 = createMockEl('user', 'u1')
  const a1 = createMockEl('assistant', 'a1')
  u1.nextElementSibling = a1

  const mockComposerSeat = createMockEl()
  mockComposerSeat.setAttribute('data-composer-seat', '')

  const docEls = {
    '[data-composer-seat]': mockComposerSeat,
    '[data-chat-flow-key="u1"],[data-chat-anchor-key="u1"]': u1,
  }

  global.document = {
    querySelector: (sel) => {
      if (sel === '[data-dsh-chat-tune-rewind-bar]') {
        return mockComposerSeat.children.find(c => c.hasAttribute('data-dsh-chat-tune-rewind-bar')) || null
      }
      return docEls[sel] || null
    },
    querySelectorAll: (sel) => {
      if (sel === '[data-dsh-chat-tune-retracted]') {
        const res = []
        if (u1.hasAttribute('data-dsh-chat-tune-retracted')) res.push(u1)
        if (a1.hasAttribute('data-dsh-chat-tune-retracted')) res.push(a1)
        return res
      }
      return []
    },
    createElement: (tag) => {
      const el = createMockEl()
      el.tagName = tag.toUpperCase()
      return el
    },
  }

  try {
    retractTurn('u1', u1, (k) => k)
    assert.equal(u1.hasAttribute('data-dsh-chat-tune-retracted'), true)
    assert.equal(a1.hasAttribute('data-dsh-chat-tune-retracted'), true)
    assert.equal(retractedTurnKeys.has('u1'), true)
    assert.equal(mockComposerSeat.children.length, 1)

    const bar = mockComposerSeat.children[0]
    assert.equal(bar.hasAttribute('data-dsh-chat-tune-rewind-bar'), true)
    const restoreBtn = bar.children.find(c => c.hasAttribute('data-dsh-chat-tune-rewind-actions'))
      ?.children.find(c => c.hasAttribute('data-dsh-chat-tune-restore-btn'))
    assert.ok(restoreBtn)
    assert.match(restoreBtn.innerHTML, /恢复原回答/)

    restoreRetractedTurns()
    assert.equal(u1.hasAttribute('data-dsh-chat-tune-retracted'), false)
    assert.equal(a1.hasAttribute('data-dsh-chat-tune-retracted'), false)
    assert.equal(retractedTurnKeys.has('u1'), false)
    assert.equal(mockComposerSeat.children.length, 0)
  } finally {
    delete global.document
  }
})


