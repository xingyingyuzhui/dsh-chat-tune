// Pure prefs for the chat tune overlay. Shared by runtime, settings and tests.

export const PREFS_KEY = 'dsh-chat-tune:prefs'

export const SIZE_STEPS = [13, 14, 16, 18, 20]
export const DEFAULT_SIZE = 16
export const SIZE_MIN = 8
export const SIZE_MAX = 48

export const WIDTH_STEPS = [640, 748, 900, 1100]
export const DEFAULT_WIDTH = 748
export const WIDTH_MIN = 480
export const WIDTH_MAX = 2000

export const LINE_STEPS = [1.4, 1.6, 1.75, 2, 2.4]
export const DEFAULT_LINE = 1.75
export const LINE_MIN = 1
export const LINE_MAX = 3

export const PARA_STEPS = [8, 12, 16, 24, 32]
export const DEFAULT_PARA = 16
export const PARA_MIN = 0
export const PARA_MAX = 80

export const FAMILY_PRESETS = ['system', 'sans', 'serif', 'mono', 'jetbrains-nerd', 'pingfang', 'noto']
export const DEFAULT_FAMILY = 'system'

export function coerceSelectValue(raw, numeric) {
  if (numeric) {
    const n = Number(raw)
    return Number.isFinite(n) ? n : raw
  }
  return String(raw)
}

/** Parse a custom-field commit. Empty / non-numeric returns null (keep previous). */
export function parseCommitNumber(raw) {
  if (raw == null) return null
  const text = String(raw).trim()
  if (text === '') return null
  const n = Number(text)
  return Number.isFinite(n) ? n : null
}

export function stepIncludes(steps, value) {
  return steps.some((step) => Math.abs(Number(step) - Number(value)) < 1e-6)
}

function clampInt(value, min, max, fallback) {
  const n = Number(value)
  if (!Number.isFinite(n)) return fallback
  return Math.min(max, Math.max(min, Math.round(n)))
}

function clampLine(value) {
  const n = Number(value)
  if (!Number.isFinite(n)) return DEFAULT_LINE
  return Math.min(LINE_MAX, Math.max(LINE_MIN, Math.round(n * 100) / 100))
}

export function normalizePrefs(raw) {
  const value = raw && typeof raw === 'object' ? raw : {}
  const family = FAMILY_PRESETS.includes(value.fontFamily) ? value.fontFamily : DEFAULT_FAMILY
  return {
    enabled: value.enabled !== false,
    fontSize: clampInt(value.fontSize, SIZE_MIN, SIZE_MAX, DEFAULT_SIZE),
    contentWidth: clampInt(value.contentWidth, WIDTH_MIN, WIDTH_MAX, DEFAULT_WIDTH),
    fontFamily: family,
    lineHeight: clampLine(value.lineHeight),
    paragraphSpacing: clampInt(value.paragraphSpacing, PARA_MIN, PARA_MAX, DEFAULT_PARA),
    sizeCustom: value.sizeCustom === true,
    widthCustom: value.widthCustom === true,
    lineCustom: value.lineCustom === true,
    paraCustom: value.paraCustom === true,
    monoFollow: value.monoFollow === true,
    fontThicken: value.fontThicken === true,
    fontGlobal: value.fontGlobal === true,
    composerFollow: value.composerFollow !== false,
    composerWidthOnly: value.composerWidthOnly !== false,
    stickyPrompt: value.stickyPrompt !== false,
  }
}

export function loadPrefs(storage) {
  if (storage == null || typeof storage.getItem !== 'function') return normalizePrefs(null)
  try {
    const text = storage.getItem(PREFS_KEY)
    if (text == null || text === '') return normalizePrefs(null)
    return normalizePrefs(JSON.parse(text))
  } catch {
    return normalizePrefs(null)
  }
}

export function savePrefs(storage, prefs) {
  const next = normalizePrefs(prefs)
  if (storage != null && typeof storage.setItem === 'function') {
    storage.setItem(PREFS_KEY, JSON.stringify(next))
  }
  return next
}

export function createPrefStore(storage) {
  let current = loadPrefs(storage)
  const listeners = new Set()
  return {
    get() { return current },
    set(patch) {
      current = savePrefs(storage, { ...current, ...patch })
      for (const listener of listeners) listener(current)
      return current
    },
    subscribe(listener) {
      listeners.add(listener)
      return () => { listeners.delete(listener) }
    },
  }
}
