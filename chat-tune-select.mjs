/**
 * CustomSelect for dsh-chat-tune settings.
 * Pure DOM floating popover dropdown replacing native OS <select> popups.
 */

function normalizeOption(opt) {
  if (opt == null) return null
  if (typeof opt === 'string' || typeof opt === 'number' || typeof opt === 'boolean') {
    return { value: opt, label: String(opt), disabled: false }
  }
  if (typeof opt === 'object') {
    const val = opt.value !== undefined ? opt.value : opt.key
    return {
      value: val,
      label: opt.label != null ? String(opt.label) : String(val ?? ''),
      disabled: !!opt.disabled,
    }
  }
  return null
}

export function normalizeOptions(options) {
  const result = []
  if (Array.isArray(options)) {
    for (const opt of options) {
      const norm = normalizeOption(opt)
      if (norm) result.push(norm)
    }
  }
  return result
}

function findNextEnabledIndex(options, startIdx, step) {
  if (!options || !options.length) return -1
  const len = options.length
  let cur = startIdx >= 0 ? startIdx : step > 0 ? -1 : len
  for (let i = 0; i < len; i++) {
    cur = (cur + step + len) % len
    if (!options[cur].disabled) return cur
  }
  return -1
}

export function renderChatTuneSelect(el, props) {
  const {
    id,
    value,
    options: rawOptions,
    onChange,
    disabled = false,
    placeholder = '',
    className = '',
    internalOpen = false,
    onToggle,
    highlightIndex = -1,
    onHighlightIndexChange,
    containerRef,
  } = props

  const options = normalizeOptions(rawOptions)
  const selectedOpt = options.find((opt) => String(opt.value) === String(value))
  const selectedIndex = options.findIndex((opt) => String(opt.value) === String(value))
  const effectiveHighlight =
    highlightIndex >= 0 ? highlightIndex : internalOpen ? (selectedIndex >= 0 ? selectedIndex : 0) : -1

  const displayLabel = selectedOpt
    ? selectedOpt.label
    : value !== undefined && value !== ''
      ? String(value)
      : placeholder

  const selectId = id || 'ct-select'
  const listboxId = `${selectId}-listbox`
  const activeDescendant =
    internalOpen && effectiveHighlight >= 0 && options[effectiveHighlight]
      ? `${listboxId}-opt-${effectiveHighlight}`
      : undefined

  const triggerNode = el(
    'button',
    {
      type: 'button',
      id: id ? `${id}-btn` : undefined,
      role: 'combobox',
      className: `dsh-chat-tune-select-trigger${internalOpen ? ' is-open' : ''}${disabled ? ' is-disabled' : ''}`,
      disabled: !!disabled,
      'aria-haspopup': 'listbox',
      'aria-expanded': internalOpen ? 'true' : 'false',
      'aria-controls': internalOpen ? listboxId : undefined,
      'aria-activedescendant': activeDescendant,
      onClick(e) {
        e.preventDefault()
        e.stopPropagation()
        if (disabled) return
        if (typeof onToggle === 'function') onToggle(!internalOpen)
      },
      onKeyDown(e) {
        if (disabled) return
        if (!internalOpen) {
          if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowDown' || e.key === 'ArrowUp') {
            e.preventDefault()
            if (typeof onToggle === 'function') onToggle(true)
          }
          return
        }

        if (e.key === 'ArrowDown') {
          e.preventDefault()
          const next = findNextEnabledIndex(options, effectiveHighlight, 1)
          if (next >= 0 && typeof onHighlightIndexChange === 'function') onHighlightIndexChange(next)
        } else if (e.key === 'ArrowUp') {
          e.preventDefault()
          const prev = findNextEnabledIndex(options, effectiveHighlight, -1)
          if (prev >= 0 && typeof onHighlightIndexChange === 'function') onHighlightIndexChange(prev)
        } else if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          const chosen = effectiveHighlight >= 0 ? options[effectiveHighlight] : selectedOpt
          if (chosen && !chosen.disabled) {
            if (typeof onChange === 'function') onChange(chosen.value)
            if (typeof onToggle === 'function') onToggle(false)
          }
        } else if (e.key === 'Escape' || e.key === 'Tab') {
          if (e.key === 'Escape') {
            e.preventDefault()
            e.stopPropagation()
          }
          if (typeof onToggle === 'function') onToggle(false)
        }
      },
    },
    el('span', { className: 'dsh-chat-tune-select-label' }, displayLabel),
    el(
      'svg',
      {
        className: 'dsh-chat-tune-select-chevron',
        viewBox: '0 0 12 12',
        fill: 'none',
        stroke: 'currentColor',
        strokeWidth: 1.8,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
      },
      el('polyline', { points: '2.5 4.5 6 8 9.5 4.5' }),
    ),
  )

  const dropdownNode = internalOpen
    ? el(
        'div',
        {
          id: listboxId,
          className: 'dsh-chat-tune-select-dropdown',
          role: 'listbox',
          tabIndex: -1,
          'aria-activedescendant': activeDescendant,
          onClick(e) {
            e.stopPropagation()
          },
        },
        options.map((opt, idx) => {
          const isSelected = selectedOpt ? opt.value === selectedOpt.value : String(opt.value) === String(value)
          const isHighlighted = effectiveHighlight === idx
          const optClasses = [
            'dsh-chat-tune-select-option',
            isSelected ? 'is-selected' : '',
            isHighlighted ? 'is-highlighted' : '',
            opt.disabled ? 'is-disabled' : '',
          ]
            .filter(Boolean)
            .join(' ')

          return el(
            'div',
            {
              id: `${listboxId}-opt-${idx}`,
              key: `${opt.value}-${idx}`,
              className: optClasses,
              role: 'option',
              'aria-selected': isSelected ? 'true' : 'false',
              'aria-disabled': opt.disabled ? 'true' : undefined,
              onMouseEnter() {
                if (!opt.disabled && typeof onHighlightIndexChange === 'function') {
                  onHighlightIndexChange(idx)
                }
              },
              onClick(e) {
                e.preventDefault()
                e.stopPropagation()
                if (opt.disabled) return
                if (typeof onChange === 'function') onChange(opt.value)
                if (typeof onToggle === 'function') onToggle(false)
              },
            },
            el('span', { className: 'dsh-chat-tune-select-option-text' }, opt.label),
            isSelected
              ? el(
                  'svg',
                  {
                    className: 'dsh-chat-tune-select-check',
                    viewBox: '0 0 24 24',
                    fill: 'none',
                    stroke: 'currentColor',
                    strokeWidth: 2.4,
                    strokeLinecap: 'round',
                    strokeLinejoin: 'round',
                  },
                  el('polyline', { points: '20 6 9 17 4 12' }),
                )
              : null,
          )
        }),
      )
    : null

  // Invisible native select kept for form / accessibility compatibility
  const nativeSelectNode = el(
    'select',
    {
      id,
      tabIndex: -1,
      'aria-hidden': 'true',
      value: value !== undefined && value !== null ? String(value) : '',
      disabled: !!disabled,
      style: {
        position: 'absolute',
        width: '1px',
        height: '1px',
        padding: 0,
        margin: -1,
        overflow: 'hidden',
        clip: 'rect(0, 0, 0, 0)',
        whiteSpace: 'nowrap',
        border: 0,
        opacity: 0,
        pointerEvents: 'none',
      },
      onChange(e) {
        if (typeof onChange === 'function') onChange(e.target.value)
      },
    },
    options.map((opt, idx) =>
      el('option', { key: `${opt.value}-${idx}`, value: String(opt.value), disabled: !!opt.disabled }, opt.label),
    ),
  )

  const childrenNodes = [triggerNode, dropdownNode, nativeSelectNode].filter(Boolean)

  return el(
    'div',
    {
      className: `dsh-chat-tune-select-wrap ${className}`.trim(),
      ref: containerRef,
    },
    ...childrenNodes,
  )
}

const componentCache = new WeakMap()

function getPrimitives() {
  try {
    if (typeof require === 'function') {
      return require('@deepseek-ai/dsh-client-ui-primitives')
    }
  } catch {
    return null
  }
  return null
}

export function createChatTuneSelect(React, customPrimitives) {
  const primitives = customPrimitives !== undefined ? customPrimitives : getPrimitives()
  const OfficialMenu = primitives && typeof primitives.Menu === 'function' ? primitives.Menu : null
  const ChevronIcon = primitives && primitives.IconChevronDownOutline14 ? primitives.IconChevronDownOutline14 : null

  if (OfficialMenu && React && typeof React.useState === 'function') {
    return function OfficialChatTuneSelect(props) {
      const [open, setOpen] = React.useState(false)
      const options = normalizeOptions(props.options)
      const selected = options.find((opt) => String(opt.value) === String(props.value))
      const label = selected
        ? selected.label
        : props.value !== undefined && props.value !== ''
          ? String(props.value)
          : (props.placeholder || '')

      const chevron = ChevronIcon
        ? React.createElement(ChevronIcon, { className: 'dsh-chat-tune-select-chevron' })
        : React.createElement(
            'svg',
            {
              className: 'dsh-chat-tune-select-chevron',
              viewBox: '0 0 12 12',
              fill: 'none',
              stroke: 'currentColor',
              strokeWidth: 1.8,
              strokeLinecap: 'round',
              strokeLinejoin: 'round',
            },
            React.createElement('polyline', { points: '2.5 4.5 6 8 9.5 4.5' }),
          )

      const anchor = React.createElement(
        'button',
        {
          id: props.id ? `${props.id}-btn` : undefined,
          type: 'button',
          className: `dsh-chat-tune-select-trigger${open ? ' is-open' : ''}${props.disabled ? ' is-disabled' : ''}`,
          disabled: !!props.disabled,
          'aria-haspopup': 'menu',
          'aria-expanded': open,
          onClick: (e) => {
            e.preventDefault()
            if (!props.disabled) setOpen((v) => !v)
          },
        },
        React.createElement('span', { className: 'dsh-chat-tune-select-label' }, label),
        chevron,
      )

      return React.createElement(
        'div',
        { className: `dsh-chat-tune-select-wrap ${props.className || ''}`.trim() },
        React.createElement(OfficialMenu, {
          open,
          onClose: () => setOpen(false),
          items: options.map((opt) => ({
            id: String(opt.value),
            label: opt.label,
            disabled: !!opt.disabled,
          })),
          selectedId: props.value !== undefined && props.value !== null ? String(props.value) : undefined,
          onSelect: (id) => {
            setOpen(false)
            const matched = options.find((o) => String(o.value) === String(id))
            if (typeof props.onChange === 'function') {
              props.onChange(matched ? matched.value : id)
            }
          },
          align: 'end',
          portal: true,
          anchor,
        }),
      )
    }
  }

  if (!React || typeof React.useState !== 'function' || typeof React.useRef !== 'function') {
    return function MockChatTuneSelect(props) {
      const el =
        React && typeof React.createElement === 'function'
          ? React.createElement
          : (type, p, ...children) => ({ type, props: p, children: children.flat() })
      return renderChatTuneSelect(el, props)
    }
  }

  const el = React.createElement

  return function ChatTuneSelect(props) {
    const [internalOpen, setInternalOpen] = React.useState(false)
    const [highlightIndex, setHighlightIndex] = React.useState(-1)
    const containerRef = React.useRef(null)

    const isOpen = typeof props.open === 'boolean' ? props.open : internalOpen

    React.useLayoutEffect(() => {
      if (!isOpen || !containerRef.current) return undefined
      const trigger = containerRef.current.querySelector('.dsh-chat-tune-select-trigger')
      const menu = containerRef.current.querySelector('.dsh-chat-tune-select-dropdown')
      if (!trigger || !menu) return undefined

      const place = () => {
        const r = trigger.getBoundingClientRect()
        const maxH = 260
        const spaceBelow = window.innerHeight - r.bottom
        const h = Math.min(menu.scrollHeight || maxH, maxH)
        const top = spaceBelow < h + 8 && r.top > h ? r.top - h - 4 : r.bottom + 4

        menu.style.position = 'fixed'
        menu.style.top = `${Math.max(8, top)}px`
        menu.style.right = `${Math.max(8, window.innerWidth - r.right)}px`
        menu.style.left = 'auto'
        menu.style.minWidth = `${Math.max(r.width, 130)}px`
        menu.style.zIndex = '5000'
      }

      place()
      window.addEventListener('resize', place)
      window.addEventListener('scroll', place, true)
      return () => {
        window.removeEventListener('resize', place)
        window.removeEventListener('scroll', place, true)
      }
    }, [isOpen])

    React.useEffect(() => {
      if (!isOpen) return undefined

      function onPointerDown(e) {
        if (containerRef.current && !containerRef.current.contains(e.target)) {
          setInternalOpen(false)
          if (typeof props.onToggle === 'function') props.onToggle(false)
        }
      }

      function onKeyDown(e) {
        if (e.key === 'Escape') {
          e.stopPropagation()
          setInternalOpen(false)
          if (typeof props.onToggle === 'function') props.onToggle(false)
        }
      }

      document.addEventListener('pointerdown', onPointerDown, true)
      document.addEventListener('keydown', onKeyDown, true)
      return () => {
        document.removeEventListener('pointerdown', onPointerDown, true)
        document.removeEventListener('keydown', onKeyDown, true)
      }
    }, [isOpen, props.onToggle])

    const handleToggle = (nextOpen) => {
      if (!nextOpen) setHighlightIndex(-1)
      if (typeof props.onToggle === 'function') {
        props.onToggle(nextOpen)
      } else {
        setInternalOpen(nextOpen)
      }
    }

    return renderChatTuneSelect(el, {
      ...props,
      internalOpen: isOpen,
      containerRef,
      highlightIndex,
      onHighlightIndexChange: setHighlightIndex,
      onToggle: handleToggle,
    })
  }
}

export function getChatTuneSelect(React, customPrimitives) {
  if (!React) return createChatTuneSelect(null, customPrimitives)
  let comp = componentCache.get(React)
  if (!comp) {
    comp = createChatTuneSelect(React, customPrimitives)
    componentCache.set(React, comp)
  }
  return comp
}
