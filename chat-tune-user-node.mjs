// Shadow official user/steering chat nodes so time + copy live *inside* the
// blue bubble. Official MessageItem puts MessageIconActions as a sibling
// *below* the bubble; CSS cannot reliably relocate hashed IconActions.
// Slot rule: keyed cell lowest priority wins — register at priority -1.

import { getMessageText } from './chat-tune-i18n.mjs'

// ui-chat owns user/steering; locale namespace is `chat` (was `conversation`).
const CHAT_NS = 'chat'
const NODE_PRIORITY = -1

function pad2(n) {
  return String(n).padStart(2, '0')
}

/** Compact clock: same day → HH:mm; else YYYY-M-D HH:mm. */
export function formatUserClock(time, now = Date.now()) {
  if (time == null || typeof time !== 'number' || !Number.isFinite(time)) return ''
  const d = new Date(time)
  const n = new Date(now)
  const clock = `${pad2(d.getHours())}:${pad2(d.getMinutes())}`
  if (
    d.getFullYear() === n.getFullYear()
    && d.getMonth() === n.getMonth()
    && d.getDate() === n.getDate()
  ) {
    return clock
  }
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()} ${clock}`
}

export function splitUserContent(content) {
  const texts = []
  const images = []
  const rest = []
  if (typeof content === 'string') {
    return { text: content, images, rest }
  }
  if (!Array.isArray(content)) {
    if (content && typeof content === 'object' && typeof content.text === 'string') {
      return { text: content.text, images, rest }
    }
    return { text: '', images, rest }
  }
  for (let i = 0; i < content.length; i++) {
    const block = content[i]
    if (block == null) continue
    if (typeof block === 'string') {
      texts.push(block)
      continue
    }
    if (typeof block !== 'object') {
      rest.push(block)
      continue
    }
    if (typeof block.text === 'string') {
      texts.push(block.text)
    } else if (block.type === 'image' && block.attachment !== undefined) {
      images.push({ attachment: block.attachment })
    } else {
      rest.push(block)
    }
  }
  return { text: texts.join(''), images, rest }
}

function copyIcon(React) {
  return React.createElement('svg', {
    width: 16, height: 16, viewBox: '0 0 16 16', fill: 'none', 'aria-hidden': true,
  },
  React.createElement('rect', {
    x: 5, y: 5, width: 8, height: 8, rx: 1.5, stroke: 'currentColor', strokeWidth: 1.5,
  }),
  React.createElement('path', {
    d: 'M3 10.5V3.5A1.5 1.5 0 0 1 4.5 2H10.5',
    stroke: 'currentColor',
    strokeWidth: 1.5,
  }))
}

function checkIcon(React) {
  return React.createElement('svg', {
    width: 16, height: 16, viewBox: '0 0 16 16', fill: 'none', 'aria-hidden': true,
  },
  React.createElement('path', {
    d: 'M3.5 8.5 6.5 11.5 12.5 4.5',
    stroke: 'currentColor',
    strokeWidth: 1.5,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
  }))
}

function chevronIcon(React, direction) {
  return React.createElement('svg', {
    width: 12, height: 12, viewBox: '0 0 16 16', fill: 'none', 'aria-hidden': true,
    style: { marginLeft: 4, verticalAlign: '-1px' },
  },
  React.createElement('path', {
    d: direction === 'up' ? 'M3 10l5-5 5 5' : 'M3 6l5 5 5-5',
    stroke: 'currentColor',
    strokeWidth: 2,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
  }))
}

export function editIcon(React) {
  return React.createElement('svg', {
    width: 16, height: 16, viewBox: '0 0 16 16', fill: 'none', 'aria-hidden': true,
  },
  React.createElement('path', {
    d: 'M9.94076 1.34942C10.7047 0.90231 11.6503 0.902415 12.4143 1.34942C12.7061 1.52015 12.9688 1.79118 13.3104 2.13284C13.6521 2.47448 13.9231 2.73721 14.0939 3.02894C14.5408 3.79294 14.5409 4.73856 14.0939 5.50251C13.9231 5.79415 13.652 6.05704 13.3104 6.39861L6.65932 13.0497C6.28068 13.4284 6.00695 13.7108 5.66543 13.9097C5.32391 14.1085 4.94315 14.2074 4.42705 14.3498L3.24394 14.6761C2.77527 14.8054 2.34538 14.9262 2.00131 14.9684C1.65196 15.0112 1.17964 15.0013 0.810764 14.6325C0.441921 14.2637 0.432107 13.7913 0.47486 13.442C0.517035 13.0979 0.6379 12.668 0.767181 12.1993L1.09352 11.0162C1.23588 10.5001 1.33481 10.1193 1.5336 9.77784C1.7325 9.43632 2.0149 9.1626 2.39355 8.78395L9.04466 2.13284C9.38625 1.79126 9.64911 1.52016 9.94076 1.34942ZM15.5427 14.8398H7.55223L8.96707 13.425H15.5427V14.8398ZM3.39382 9.78422C2.965 10.213 2.84244 10.3436 2.75709 10.49C2.67183 10.6366 2.61862 10.8079 2.45733 11.3925L2.13099 12.5756C2.00183 13.0439 1.92194 13.3419 1.88863 13.5536C2.10041 13.5204 2.39872 13.4416 2.86764 13.3123L4.05075 12.9859C4.63544 12.8246 4.80669 12.7715 4.95323 12.6862C5.09968 12.6008 5.23022 12.4783 5.65905 12.0494L10.721 6.98644L8.45577 4.72121L3.39382 9.78422ZM11.7 2.57079C11.3774 2.38198 10.9777 2.38198 10.6551 2.57079C10.5602 2.62647 10.4487 2.72931 10.0449 3.13311L9.45604 3.72094L11.7213 5.98617L12.3102 5.39833C12.7139 4.99457 12.8168 4.88307 12.8725 4.78818C13.0613 4.46561 13.0612 4.06585 12.8725 3.74326C12.8169 3.64827 12.7146 3.53752 12.3102 3.13311C11.9057 2.72863 11.795 2.6264 11.7 2.57079Z',
    fill: 'currentColor',
  }))
}

let currentCtx = null

export function populateComposer(text) {
  if (typeof text !== 'string') return false
  let populated = false

  // 1. Native Cordis input facade via currentCtx
  try {
    if (currentCtx) {
      const conversation = currentCtx.get('conversation')
      const sessions = currentCtx.get('sessions')
      const listSnapshot = sessions && sessions.list && typeof sessions.list.getSnapshot === 'function'
        ? sessions.list.getSnapshot()
        : null
      const sessionId = listSnapshot
        ? (listSnapshot.current || (Array.isArray(listSnapshot.ids) ? listSnapshot.ids[0] : null))
        : null

      if (conversation && conversation.input && sessionId) {
        const shell = typeof conversation.input.shell === 'function'
          ? conversation.input.shell(sessionId)
          : (typeof conversation.input.keyboard === 'function' ? conversation.input.keyboard(sessionId) : null)

        if (shell) {
          if (typeof shell.setDraft === 'function') {
            shell.setDraft(text)
            if (typeof shell.track === 'function') {
              shell.track(text, text.length)
            }
            populated = true
          } else if (shell.actions && typeof shell.actions.setDraft === 'function') {
            shell.actions.setDraft(text)
            populated = true
          }
        }
      }
    }
  } catch (err) {
    console.warn('[dsh-chat-tune] native inputHub setDraft error:', err)
  }

  // 2. DOM manipulation & event dispatch
  if (typeof document !== 'undefined') {
    const textarea = document.querySelector('textarea[data-phase]') ||
      document.querySelector('[data-input-mirror]')?.parentElement?.querySelector('textarea') ||
      document.querySelector('textarea')

    if (textarea) {
      if (!populated) {
        const prototype = typeof window !== 'undefined' && window.HTMLTextAreaElement
          ? window.HTMLTextAreaElement.prototype
          : Object.getPrototypeOf(textarea)
        const descriptor = Object.getOwnPropertyDescriptor(prototype, 'value')
        const nativeSet = descriptor ? descriptor.set : null

        const previousValue = textarea.value

        if (textarea._valueTracker) {
          textarea._valueTracker.setValue(previousValue !== text ? previousValue : '')
        }

        if (nativeSet) {
          nativeSet.call(textarea, text)
        } else {
          textarea.value = text
        }

        const reactPropsKey = Object.keys(textarea).find(function (k) { return k.startsWith('__reactProps$') })
        if (reactPropsKey && textarea[reactPropsKey] && typeof textarea[reactPropsKey].onChange === 'function') {
          try {
            textarea[reactPropsKey].onChange({
              target: textarea,
              currentTarget: textarea,
              bubbles: true,
              preventDefault: function () {},
              stopPropagation: function () {},
            })
          } catch {
            /* ignore */
          }
        }

        const inputEvt = typeof InputEvent === 'function'
          ? new InputEvent('input', { bubbles: true, composed: true, inputType: 'insertText', data: text })
          : new Event('input', { bubbles: true, composed: true })
        textarea.dispatchEvent(inputEvt)
        textarea.dispatchEvent(new Event('change', { bubbles: true, composed: true }))
        populated = true
      }

      try {
        textarea.focus()
        if (typeof textarea.setSelectionRange === 'function') {
          textarea.setSelectionRange(text.length, text.length)
        }
      } catch {
        /* ignore */
      }

      try {
        const scrollEl = document.querySelector('[data-conversation-scroll]') ||
          textarea.closest('[data-conversation-scroll]') ||
          document.querySelector('.chat-scroll')
        if (scrollEl && typeof scrollEl.scrollTo === 'function') {
          scrollEl.scrollTo({
            top: scrollEl.scrollHeight || 999999,
            behavior: 'smooth',
          })
        }
        if (typeof textarea.scrollIntoView === 'function') {
          textarea.scrollIntoView({ behavior: 'smooth', block: 'end' })
        }
      } catch {
        /* ignore */
      }
    }
  }

  return populated
}

export const retractedTurnKeys = new Set()

export function applyRetractions() {
  if (typeof document === 'undefined') return
  if (retractedTurnKeys.size === 0) return

  for (const key of retractedTurnKeys) {
    const start = document.querySelector(`[data-chat-flow-key="${key}"],[data-chat-anchor-key="${key}"]`)
    if (!start) continue

    let curr = start
    while (curr) {
      if (curr !== start) {
        const kind = curr.getAttribute('data-chat-flow-kind')
        if (kind === 'user' || kind === 'steering') {
          const currKey = curr.getAttribute('data-chat-flow-key') || curr.getAttribute('data-chat-anchor-key')
          if (currKey && !retractedTurnKeys.has(currKey)) {
            break
          }
        }
      }
      if (!curr.hasAttribute('data-dsh-chat-tune-retracted')) {
        curr.setAttribute('data-dsh-chat-tune-retracted', '')
      }
      curr = curr.nextElementSibling
    }
  }
}

export function restoreRetractedTurns() {
  if (typeof document === 'undefined') return
  retractedTurnKeys.clear()
  const allRetracted = document.querySelectorAll('[data-dsh-chat-tune-retracted]')
  for (let i = 0; i < allRetracted.length; i++) {
    allRetracted[i].removeAttribute('data-dsh-chat-tune-retracted')
  }
  const bar = document.querySelector('[data-dsh-chat-tune-rewind-bar]')
  if (bar && bar.parentElement) {
    bar.parentElement.removeChild(bar)
  }
  const scrollEl = document.querySelector('[data-conversation-scroll]')
  if (scrollEl && typeof scrollEl.scrollTo === 'function') {
    scrollEl.scrollTo({ top: scrollEl.scrollHeight || 999999, behavior: 'smooth' })
  }
}

export function retractTurn(flowKey, flowItem, t) {
  if (flowKey) {
    retractedTurnKeys.add(flowKey)
  }
  if (flowItem) {
    let curr = flowItem
    while (curr) {
      if (curr !== flowItem) {
        const kind = curr.getAttribute('data-chat-flow-kind')
        if (kind === 'user' || kind === 'steering') {
          const currKey = curr.getAttribute('data-chat-flow-key') || curr.getAttribute('data-chat-anchor-key')
          if (currKey && !retractedTurnKeys.has(currKey)) {
            break
          }
        }
      }
      curr.setAttribute('data-dsh-chat-tune-retracted', '')
      curr = curr.nextElementSibling
    }
  }
  applyRetractions()
  showRewindBar(t)
}

export function showRewindBar(t) {
  if (typeof document === 'undefined') return
  let bar = document.querySelector('[data-dsh-chat-tune-rewind-bar]')
  if (bar) return

  const seat = document.querySelector('[data-composer-seat]') || document.querySelector('[data-phase]')?.parentElement
  if (!seat) return

  bar = document.createElement('div')
  bar.setAttribute('data-dsh-chat-tune-rewind-bar', '')

  const left = document.createElement('div')
  left.setAttribute('data-dsh-chat-tune-rewind-left', '')

  const iconWrap = document.createElement('span')
  iconWrap.setAttribute('data-dsh-chat-tune-rewind-icon', '')
  iconWrap.innerHTML = '<svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 6.5h7a3.5 3.5 0 1 1 0 7H2"/><path d="m6 3.5-3 3 3 3"/></svg>'
  left.appendChild(iconWrap)

  const textSpan = document.createElement('span')
  textSpan.setAttribute('data-dsh-chat-tune-rewind-text', '')
  const noticeText = '已撤回上一轮提问，正在重新编辑'
  textSpan.textContent = noticeText
  left.appendChild(textSpan)

  bar.appendChild(left)

  const actions = document.createElement('div')
  actions.setAttribute('data-dsh-chat-tune-rewind-actions', '')

  const restoreBtn = document.createElement('button')
  restoreBtn.type = 'button'
  restoreBtn.setAttribute('data-dsh-chat-tune-restore-btn', '')
  const restoreText = '恢复原回答'
  restoreBtn.innerHTML = '<svg width="11" height="11" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12.5 6.5h-7a3.5 3.5 0 1 0 0 7H14"/><path d="m10 3.5 3 3-3 3"/></svg><span>' + restoreText + '</span>'
  restoreBtn.onclick = function (e) {
    if (e && typeof e.preventDefault === 'function') e.preventDefault()
    restoreRetractedTurns()
  }
  actions.appendChild(restoreBtn)

  const dismissBtn = document.createElement('button')
  dismissBtn.type = 'button'
  dismissBtn.setAttribute('data-dsh-chat-tune-dismiss-btn', '')
  const dismissTitle = '关闭提示'
  dismissBtn.setAttribute('aria-label', dismissTitle)
  dismissBtn.title = dismissTitle
  dismissBtn.innerHTML = '<svg width="10" height="10" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4l8 8m0-8l-8 8"/></svg>'
  dismissBtn.onclick = function (e) {
    if (e && typeof e.preventDefault === 'function') e.preventDefault()
    if (bar && bar.parentElement) {
      bar.parentElement.removeChild(bar)
    }
  }
  actions.appendChild(dismissBtn)

  bar.appendChild(actions)

  const phase = typeof seat.querySelector === 'function' ? seat.querySelector('[data-phase]') : null
  if (phase && phase.parentElement === seat && typeof seat.insertBefore === 'function') {
    seat.insertBefore(bar, phase)
  } else if (typeof seat.prepend === 'function') {
    seat.prepend(bar)
  } else if (typeof seat.appendChild === 'function') {
    seat.appendChild(bar)
  }
}

if (typeof document !== 'undefined' && typeof window !== 'undefined' && !window.__dsh_chat_tune_rewind_init) {
  window.__dsh_chat_tune_rewind_init = true
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) {
      const bar = document.querySelector('[data-dsh-chat-tune-rewind-bar]')
      if (bar && bar.parentElement) {
        bar.parentElement.removeChild(bar)
      }
    }
  }, true)

  document.addEventListener('click', function (e) {
    const target = e.target
    if (target && target.closest && (target.closest('[data-phase] button') || target.closest('[data-composer-seat] button'))) {
      if (!target.closest('[data-dsh-chat-tune-restore-btn]')) {
        const bar = document.querySelector('[data-dsh-chat-tune-rewind-bar]')
        if (bar && bar.parentElement) {
          bar.parentElement.removeChild(bar)
        }
      }
    }
  }, true)
}

async function writeText(text) {
  try {
    if (typeof navigator !== 'undefined' && navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      await navigator.clipboard.writeText(text)
      return true
    }
  } catch {
    /* fall through */
  }
  return false
}

export function createUserMessageView(React) {
  return function ChatTuneUserMessageView(props) {
    const node = props.node
    const data = node && node.data != null ? node.data : {}
    const content = data.content
    const { text, images, rest } = splitUserContent(content)
    const t = typeof props.t === 'function' ? props.t : (key) => key
    const renderMessageImages = typeof props.renderMessageImages === 'function'
      ? props.renderMessageImages
      : null
    const [copied, setCopied] = React.useState(false)
    const [collapsible, setCollapsible] = React.useState(false)
    const [expanded, setExpanded] = React.useState(false)
    const [edited, setEdited] = React.useState(false)
    const bodyRef = React.useRef(null)
    const pendingRef = React.useRef(false)
    const timerRef = React.useRef(null)
    const editTimerRef = React.useRef(null)

    React.useEffect(function () {
      return function () {
        pendingRef.current = false
        if (timerRef.current != null) clearTimeout(timerRef.current)
        if (editTimerRef.current != null) clearTimeout(editTimerRef.current)
      }
    }, [])

    React.useEffect(function () {
      const el = bodyRef.current
      if (el == null) return
      function checkHeight() {
        const should = el.scrollHeight > 220
        setCollapsible(function (prev) {
          return prev !== should ? should : prev
        })
      }
      checkHeight()
      if (typeof ResizeObserver === 'function') {
        const ro = new ResizeObserver(checkHeight)
        ro.observe(el)
        return function () {
          ro.disconnect()
        }
      }
    }, [text, rest])

    function onCopy(e) {
      if (e && typeof e.stopPropagation === 'function') e.stopPropagation()
      if (copied || pendingRef.current) return
      pendingRef.current = true
      const payload = text || (bodyRef.current && bodyRef.current.innerText ? bodyRef.current.innerText.trim() : '')
      void writeText(payload).then(function (ok) {
        pendingRef.current = false
        if (!ok) return
        setCopied(true)
        timerRef.current = setTimeout(function () {
          timerRef.current = null
          setCopied(false)
        }, 1000)
      })
    }

    function onEdit(e) {
      if (e && typeof e.stopPropagation === 'function') e.stopPropagation()
      if (e && typeof e.preventDefault === 'function') e.preventDefault()
      const payload = text || (bodyRef.current && bodyRef.current.innerText ? bodyRef.current.innerText.trim() : '')
      populateComposer(payload)

      const target = (e && e.currentTarget) || (e && e.target)
      const flowItem = (target && target.closest ? target.closest('[data-chat-flow-kind="user"],[data-chat-flow-kind="steering"],[data-chat-anchor-key]') : null)
        || (bodyRef.current ? (bodyRef.current.closest('[data-chat-flow-kind="user"],[data-chat-flow-kind="steering"]') || bodyRef.current.closest('[data-chat-anchor-key]')) : null)
      const flowKey = flowItem ? (flowItem.getAttribute('data-chat-flow-key') || flowItem.getAttribute('data-chat-anchor-key')) : (node ? (node.key || String(node.data?.seq)) : null)

      retractTurn(flowKey, flowItem, t)

      setEdited(true)
      if (editTimerRef.current != null) clearTimeout(editTimerRef.current)
      editTimerRef.current = setTimeout(function () {
        editTimerRef.current = null
        setEdited(false)
      }, 1200)
    }

    const copyLabel = copied ? '已复制' : '复制'
    const editLabel = edited ? '已填入输入框' : '重新编辑'
    const clock = formatUserClock(data.time)
    const showBubble = text !== '' || rest.length > 0

    const actionKids = []
    if (clock) {
      actionKids.push(React.createElement('span', {
        key: 'clock',
        'data-dsh-chat-tune-user-time': '',
      }, clock))
    }
    if (text !== '' || (bodyRef.current && bodyRef.current.innerText)) {
      actionKids.push(React.createElement('button', {
        key: 'edit',
        type: 'button',
        'data-dsh-chat-tune-user-edit': '',
        'data-edited': edited ? '' : undefined,
        'aria-label': editLabel,
        title: editLabel,
        onClick: onEdit,
      }, edited ? checkIcon(React) : editIcon(React)))
    }
    actionKids.push(React.createElement('button', {
      key: 'copy',
      type: 'button',
      'data-dsh-chat-tune-user-copy': '',
      'aria-label': copyLabel,
      title: copyLabel,
      onClick: onCopy,
    }, copied ? checkIcon(React) : copyIcon(React)))

    const actions = React.createElement('div', {
      'data-dsh-chat-tune-user-actions': '',
    }, actionKids)

    const isCollapsed = collapsible && !expanded
    const bodyKids = [
      React.createElement('div', { key: 'text', 'data-dsh-chat-tune-user-text': '' }, text),
    ]
    for (let i = 0; i < rest.length; i++) {
      bodyKids.push(React.createElement('pre', {
        key: 'rest-' + i,
        'data-dsh-chat-tune-user-extra': '',
      }, typeof rest[i] === 'string' ? rest[i] : JSON.stringify(rest[i], null, 2)))
    }

    const bodyProps = {
      key: 'body',
      ref: bodyRef,
      'data-dsh-chat-tune-user-body': '',
    }
    if (isCollapsed) {
      bodyProps['data-collapsed'] = ''
      bodyProps.style = { cursor: 'pointer' }
      bodyProps.title = '展开全部'
      bodyProps.onClick = function () {
        const sel = typeof window !== 'undefined' && window.getSelection ? window.getSelection() : null
        if (sel && sel.toString().length > 0) return
        setExpanded(true)
      }
    }
    const bodyEl = React.createElement('div', bodyProps, bodyKids)

    const bubbleKids = [bodyEl]
    if (collapsible) {
      const toggleLabel = expanded ? '收起' : '展开全部'
      bubbleKids.push(React.createElement('div', {
        key: 'toggle-row',
        'data-dsh-chat-tune-user-toggle-row': '',
      },
      React.createElement('button', {
        type: 'button',
        'data-dsh-chat-tune-user-toggle': '',
        onClick: function (e) {
          e.stopPropagation()
          setExpanded(function (prev) { return !prev })
        },
      },
      React.createElement('span', null, toggleLabel),
      chevronIcon(React, expanded ? 'up' : 'down'))))
    }
    bubbleKids.push(React.createElement(React.Fragment, { key: 'act' }, actions))

    const stackKids = []
    if (renderMessageImages != null && images.length > 0) {
      stackKids.push(React.createElement(React.Fragment, { key: 'imgs' },
        renderMessageImages({ images, align: 'end' })))
    }
    if (showBubble) {
      stackKids.push(React.createElement('div', {
        key: 'bubble',
        'data-dsh-chat-tune-user-bubble': '',
      }, bubbleKids))
    }
    if (Array.isArray(data.referenceLabels) && data.referenceLabels.length > 0) {
      stackKids.push(React.createElement('div', {
        key: 'refs',
        'data-dsh-chat-tune-user-refs': '',
      }, data.referenceLabels.join(' · ')))
    }

    return React.createElement('div', {
      'data-dsh-chat-tune-user-row': '',
      'data-time-hover-root': '',
    },
    React.createElement('div', { 'data-dsh-chat-tune-user-stack': '' }, stackKids))
  }
}

/**
 * Shadow official user + steering renderers. Returns a disposer.
 * @param {object} ctx - Cordis client context
 * @param {object} React - react module
 */
export function registerUserNodeOverride(ctx, React) {
  currentCtx = ctx
  const slots = ctx != null && ctx.slots != null
    ? ctx.slots
    : (ctx != null && typeof ctx.get === 'function' ? ctx.get('slots') : null)
  if (slots == null || React == null) return function () {}
  const View = createUserMessageView(React)
  const opts = { name: 'conversation.chat.node', priority: NODE_PRIORITY, locale: CHAT_NS }
  const stopUser = slots.inject('conversation.chat.node', function () {
    return slots.register(Object.assign({}, opts, { key: 'user' }), View)
  })
  const stopSteer = slots.inject('conversation.chat.node', function () {
    return slots.register(Object.assign({}, opts, { key: 'steering' }), View)
  })
  return function () {
    currentCtx = null
    if (typeof stopUser === 'function') stopUser()
    if (typeof stopSteer === 'function') stopSteer()
  }
}
