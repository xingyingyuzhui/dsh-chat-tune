// Settings group registered as settings.general.item, order 11 — directly under 外观.

import {
  coerceSelectValue, stepIncludes, parseCommitNumber,
  WIDTH_STEPS, LINE_STEPS, PARA_STEPS, FAMILY_PRESETS,
  WIDTH_MIN, WIDTH_MAX, LINE_MIN, LINE_MAX, PARA_MIN, PARA_MAX,
} from './chat-tune-prefs.mjs'
import { NS } from './chat-tune-i18n.mjs'
import { getChatTuneSelect } from './chat-tune-select.mjs'

export function createSettingsCard(React, store) {
  const ChatTuneSelect = getChatTuneSelect(React)
  function NumberField(props) {
    const [draft, setDraft] = React.useState(null)
    React.useEffect(function () { setDraft(null) }, [props.value])
    const shown = draft != null ? draft : String(props.value)
    function commit(raw) {
      const n = parseCommitNumber(raw)
      setDraft(null)
      if (n == null) return
      props.onCommit(n)
    }
    return React.createElement('input', {
      id: props.id,
      className: 'dsh-chat-tune-number',
      type: 'number',
      min: props.min,
      max: props.max,
      step: props.step == null ? '1' : String(props.step),
      value: shown,
      onChange(e) { setDraft(e.target.value) },
      onBlur(e) { commit(e.target.value) },
      onKeyDown(e) {
        if (e.key === 'Enter') {
          e.preventDefault()
          commit(e.target.value)
          e.currentTarget.blur()
        }
      },
    })
  }

  return function ChatTuneSettingsCard(props) {
    const t = typeof props.t === 'function' ? props.t : (key) => key
    const useState = React.useState
    const useEffect = React.useEffect
    const [prefs, setPrefs] = useState(function () { return store.get() })

    useEffect(function () {
      return store.subscribe(function (next) { setPrefs(next) })
    }, [store])

    function setField(key, value) {
      setPrefs(store.set({ [key]: value }))
    }

    function row(id, label, control) {
      return React.createElement('div', { className: 'dsh-chat-tune-row' },
        React.createElement('label', { className: 'dsh-chat-tune-row-label', htmlFor: id }, label),
        React.createElement('div', { className: 'dsh-chat-tune-row-control' }, control),
      )
    }

    function select(id, options, value, onChange, numeric) {
      return React.createElement(ChatTuneSelect, {
        id,
        options,
        value,
        onChange(next) { onChange(coerceSelectValue(next, numeric)) },
      })
    }

    function switchEl(id, checked, onChange) {
      return React.createElement('input', {
        id, className: 'dsh-chat-tune-switch', type: 'checkbox', role: 'switch',
        checked, 'aria-checked': checked ? 'true' : 'false',
        onChange(e) { onChange(e.target.checked) },
      })
    }

    function customControl(id, steps, value, customFlag, labelKey, onPreset, onCustom, min, max, step) {
      const options = steps.map((item) => ({ value: item, label: t(labelKey + item) }))
      options.push({ value: -1, label: t('custom') })
      const isCustom = customFlag === true || !stepIncludes(steps, value)
      return React.createElement(React.Fragment, null,
        select(id, options, isCustom ? -1 : value, (v) => {
          if (v === -1) onPreset(null)
          else onPreset(v)
        }, true),
        isCustom ? React.createElement(NumberField, {
          id: id + '-num', value, min, max, step, onCommit: onCustom,
        }) : null,
      )
    }

    const familyOptions = FAMILY_PRESETS.map((key) => ({ value: key, label: t('family.' + key) }))

    return React.createElement('div', { className: 'dsh-chat-tune-group' },
      React.createElement('div', { className: 'dsh-chat-tune-title' }, t('cardTitle')),
      row('ct-enable', t('enable'), switchEl('ct-enable', prefs.enabled, (v) => setField('enabled', v))),
      // Font size: owned by official settings → 字号 (FontSizeRow / --dsh-content-font-size).
      row('ct-family', t('fontFamily'), select('ct-family', familyOptions, prefs.fontFamily, (v) => setField('fontFamily', v), false)),
      row('ct-font-global', t('fontGlobal'), switchEl('ct-font-global', prefs.fontGlobal, (v) => setField('fontGlobal', v))),
      row('ct-line', t('lineHeight'), customControl(
        'ct-line', LINE_STEPS, prefs.lineHeight, prefs.lineCustom, 'line.',
        (v) => setPrefs(store.set(v == null ? { lineCustom: true } : { lineCustom: false, lineHeight: v })),
        (v) => setField('lineHeight', v),
        LINE_MIN, LINE_MAX, 0.05,
      )),
      row('ct-para', t('paragraphSpacing'), customControl(
        'ct-para', PARA_STEPS, prefs.paragraphSpacing, prefs.paraCustom, 'para.',
        (v) => setPrefs(store.set(v == null ? { paraCustom: true } : { paraCustom: false, paragraphSpacing: v })),
        (v) => setField('paragraphSpacing', v),
        PARA_MIN, PARA_MAX,
      )),
      row('ct-width', t('contentWidth'), customControl(
        'ct-width', WIDTH_STEPS, prefs.contentWidth, prefs.widthCustom, 'width.',
        (v) => setPrefs(store.set(v == null ? { widthCustom: true } : { widthCustom: false, contentWidth: v })),
        (v) => setField('contentWidth', v),
        WIDTH_MIN, WIDTH_MAX,
      )),
      row('ct-mono', t('monoFollow'), switchEl('ct-mono', prefs.monoFollow, (v) => setField('monoFollow', v))),
      row('ct-thicken', t('fontThicken'), switchEl('ct-thicken', prefs.fontThicken, (v) => setField('fontThicken', v))),
      row('ct-composer', t('composerFollow'), switchEl('ct-composer', prefs.composerFollow, (v) => setField('composerFollow', v))),
      row('ct-composer-width-only', t('composerWidthOnly'), switchEl('ct-composer-width-only', prefs.composerWidthOnly, (v) => setField('composerWidthOnly', v))),
      row('ct-sticky-prompt', t('stickyPrompt'), switchEl('ct-sticky-prompt', prefs.stickyPrompt, (v) => setField('stickyPrompt', v))),
    )
  }
}

export function registerSettings(ctx, React, store, t) {
  // Prefer ctx.slots so Cordis binds this.ctx to the caller fiber (Desktop boot-safe).
  const slots = ctx != null && ctx.slots != null
    ? ctx.slots
    : (ctx != null && typeof ctx.get === 'function' ? ctx.get('slots') : null)
  if (slots == null || React == null) return function () {}
  const Card = createSettingsCard(React, store)
  return slots.inject('settings.general.item', () => slots.register({
    name: 'settings.general.item',
    id: 'dsh-chat-tune',
    // After Appearance(10), official FontSize(11), TranscriptView(12).
    order: 13,
    locale: NS,
    label() { return t('cardTitle') },
  }, Card))
}
