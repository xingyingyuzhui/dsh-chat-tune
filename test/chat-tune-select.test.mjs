import assert from 'node:assert/strict'
import test from 'node:test'
import {
  normalizeOptions,
  renderChatTuneSelect,
  createChatTuneSelect,
  getChatTuneSelect,
} from '../chat-tune-select.mjs'

test('normalizeOptions normalizes strings, numbers, and objects', () => {
  const raw = ['system', 16, { value: 'custom', label: '自定义' }, null, undefined]
  const res = normalizeOptions(raw)
  assert.equal(res.length, 3)
  assert.deepEqual(res[0], { value: 'system', label: 'system', disabled: false })
  assert.deepEqual(res[1], { value: 16, label: '16', disabled: false })
  assert.deepEqual(res[2], { value: 'custom', label: '自定义', disabled: false })
})

test('renderChatTuneSelect produces valid virtual tree when closed', () => {
  const el = (type, props, ...children) => ({
    type,
    props: { ...props, children: children.flat().filter(Boolean) },
  })

  const tree = renderChatTuneSelect(el, {
    id: 'test-select',
    value: 16,
    options: [
      { value: 14, label: '14px' },
      { value: 16, label: '16px' },
    ],
    internalOpen: false,
  })

  assert.equal(tree.type, 'div')
  assert.match(tree.props.className, /dsh-chat-tune-select-wrap/)

  const [trigger, nativeSelect] = tree.props.children
  assert.equal(trigger.type, 'button')
  assert.equal(trigger.props.role, 'combobox')
  assert.equal(trigger.props['aria-expanded'], 'false')
  assert.equal(nativeSelect.type, 'select')
  assert.equal(nativeSelect.props.value, '16')
})

test('renderChatTuneSelect produces dropdown with options and checkmark when open', () => {
  const el = (type, props, ...children) => ({
    type,
    props: { ...props, children: children.flat().filter(Boolean) },
  })

  const tree = renderChatTuneSelect(el, {
    id: 'test-select',
    value: 16,
    options: [
      { value: 14, label: '14px' },
      { value: 16, label: '16px' },
    ],
    internalOpen: true,
  })

  const [trigger, dropdown, nativeSelect] = tree.props.children
  assert.equal(trigger.props['aria-expanded'], 'true')
  assert.equal(dropdown.type, 'div')
  assert.equal(dropdown.props.role, 'listbox')
  assert.equal(dropdown.props.children.length, 2)

  const opt0 = dropdown.props.children[0]
  const opt1 = dropdown.props.children[1]
  assert.equal(opt0.props['aria-selected'], 'false')
  assert.equal(opt1.props['aria-selected'], 'true')
  assert.match(opt1.props.className, /is-selected/)
})

test('createChatTuneSelect falls back gracefully on minimal mock React', () => {
  const mockReact = {
    createElement: (type, props, ...children) => ({ type, props, children: children.flat().filter(Boolean) }),
  }

  const Comp = createChatTuneSelect(mockReact)
  assert.equal(typeof Comp, 'function')

  const tree = Comp({
    id: 'fallback-select',
    value: 'mono',
    options: [{ value: 'mono', label: '等宽' }],
  })

  assert.equal(tree.type, 'div')
  assert.match(tree.props.className, /dsh-chat-tune-select-wrap/)
})

test('getChatTuneSelect caches component per React runtime', () => {
  const mockReact1 = { createElement() {} }
  const mockReact2 = { createElement() {} }

  const comp1a = getChatTuneSelect(mockReact1)
  const comp1b = getChatTuneSelect(mockReact1)
  const comp2 = getChatTuneSelect(mockReact2)

  assert.equal(comp1a, comp1b)
  assert.notEqual(comp1a, comp2)
})

test('createChatTuneSelect integrates official Menu when available', () => {
  let menuProps = null
  const mockPrimitives = {
    Menu: (props) => {
      menuProps = props
      return { type: 'Menu', props }
    },
    IconChevronDownOutline14: () => ({ type: 'Icon' }),
  }

  const mockReact = {
    useState: (init) => [init, () => {}],
    createElement: (type, props, ...children) => {
      if (typeof type === 'function') return type(props)
      return { type, props: { ...props, children: children.flat().filter(Boolean) } }
    },
  }

  const Comp = createChatTuneSelect(mockReact, mockPrimitives)
  let changedVal = null
  const tree = Comp({
    id: 'official-select',
    value: 16,
    options: [
      { value: 14, label: '14px' },
      { value: 16, label: '16px' },
    ],
    onChange: (v) => { changedVal = v },
  })

  assert.ok(menuProps, 'Menu props were captured')
  assert.equal(menuProps.align, 'end')
  assert.equal(menuProps.portal, true)
  assert.equal(menuProps.selectedId, '16')
  assert.equal(menuProps.items.length, 2)

  menuProps.onSelect('14')
  assert.equal(changedVal, 14)
})
