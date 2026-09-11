// Pure CSS generation for the chat-tune overlay. No DOM — host/tests share.
// Overrides official token seams inside the conversation-area scope:
//   --dsw-font-markdown-base / -h1..h4  (complete `font` shorthand)
//   --ds-font-family-code               (code family)
//   --dsh-chat-content-width            (message column)
//   --dsh-composer-card-max-width       (composer; only when composerFollow)

import { DEFAULT_LINE } from './chat-tune-prefs.mjs'

const OFFICIAL_BASE = 16

export function familyStack(key) {
  switch (key) {
    case 'sans':
      return "-apple-system, 'PingFang SC', 'Noto Sans SC', 'Microsoft YaHei', 'Segoe UI', sans-serif"
    case 'serif':
      return "Georgia, 'Songti SC', 'Noto Serif SC', 'Source Han Serif SC', serif"
    case 'mono':
      return "ui-monospace, SFMono-Regular, Menlo, Consolas, 'JetBrains Mono', 'Courier New', monospace"
    case 'pingfang':
      return "'PingFang SC', -apple-system, 'Noto Sans SC', sans-serif"
    case 'noto':
      return "'Noto Sans SC', -apple-system, 'PingFang SC', sans-serif"
    default:
      return null
  }
}

export function fontFamilyValue(key) {
  return familyStack(key) || 'var(--dsw-font-family)'
}

function scalePx(base, officialPx) {
  return Math.round(officialPx * (base / OFFICIAL_BASE))
}

function fontShorthand(weight, sizePx, linePx, family) {
  const prefix = weight ? weight + ' ' : ''
  return `${prefix}${sizePx}px/${linePx}px ${family}`
}

export function buildChatCss(prefs) {
  const base = prefs.fontSize
  const family = fontFamilyValue(prefs.fontFamily)
  const lineRatio = Number(prefs.lineHeight) || DEFAULT_LINE
  const lhScale = lineRatio / DEFAULT_LINE
  const sizes = {
    base,
    h1: scalePx(base, 24),
    h2: scalePx(base, 22),
    h3: scalePx(base, 20),
    h4: scalePx(base, 16),
  }
  const lines = {
    base: Math.round(base * lineRatio),
    h1: Math.round(scalePx(base, 34) * lhScale),
    h2: Math.round(scalePx(base, 32) * lhScale),
    h3: Math.round(scalePx(base, 30) * lhScale),
    h4: Math.round(scalePx(base, 28) * lhScale),
  }

  const scroll = []
  scroll.push(`--dsw-font-markdown-base:${fontShorthand('', sizes.base, lines.base, family)}`)
  scroll.push(`--dsw-font-markdown-base-strong:${fontShorthand('600', sizes.base, lines.base, family)}`)
  scroll.push(`--dsw-font-markdown-h1:${fontShorthand('700', sizes.h1, lines.h1, family)}`)
  scroll.push(`--dsw-font-markdown-h2:${fontShorthand('700', sizes.h2, lines.h2, family)}`)
  scroll.push(`--dsw-font-markdown-h3:${fontShorthand('700', sizes.h3, lines.h3, family)}`)
  scroll.push(`--dsw-font-markdown-h4:${fontShorthand('600', sizes.h4, lines.h4, family)}`)
  scroll.push(`--dsw-font-markdown-base-font-size:${sizes.base}px`)
  scroll.push(`--dsw-font-markdown-base-line-height:${lines.base}px`)
  scroll.push(`--dsw-font-markdown-base-font-family:${family}`)

  const codeFamily = prefs.monoFollow ? familyStack(prefs.fontFamily) : null
  if (codeFamily != null) scroll.push(`--ds-font-family-code:${codeFamily}`)

  if (!prefs.composerFollow) {
    scroll.push(`--dsh-chat-content-width:${prefs.contentWidth}px`)
  }

  const gap = prefs.paragraphSpacing
  const parts = [
    `body[data-dsh-chat-tune] [data-conversation-scroll]{${scroll.join(';')}}`,
    `body[data-dsh-chat-tune] [data-conversation-scroll] p:not(li p){margin-block:${gap}px}`,
    `body[data-dsh-chat-tune] [data-conversation-scroll] :is(ul,ol,blockquote):not(li :is(ul,ol,blockquote)){margin-block:${gap}px}`,
    `body[data-dsh-chat-tune] [data-conversation-scroll] :is(h1,h2,h3){margin-block-start:${gap * 2}px;margin-block-end:${gap}px}`,
    `body[data-dsh-chat-tune] [data-conversation-scroll] :is(h4,h5,h6){margin-block:${gap}px}`,
    `body[data-dsh-chat-tune] [data-conversation-scroll] li::marker{line-height:${lines.base}px}`,
    `body[data-dsh-chat-tune] :is([data-composer-seat],[data-composer-card],[data-composer-input],[data-input-scroll]) :is(p,ul,ol,blockquote,h1,h2,h3,h4,h5,h6){margin:0!important;margin-block:0!important}`,
  ]
  if (prefs.composerFollow) {
    parts.push(
      `body[data-dsh-chat-tune] [data-phase]{--dsh-chat-content-width:${prefs.contentWidth}px;--dsh-composer-card-max-width:calc(var(--dsh-chat-content-width) + 32px)}`,
    )
  }
  return parts.join('\n')
}

export const SETTINGS_CSS = [
  '.dsh-chat-tune-group{display:flex;flex-direction:column;gap:8px;padding:16px 0;border-bottom:1px solid var(--dsw-alias-border-l2)}',
  '.dsh-chat-tune-title{font-size:14px;font-weight:400;line-height:22px;color:var(--dsw-alias-label-primary)}',
  '.dsh-chat-tune-row{display:flex;align-items:center;gap:8px;min-height:36px}',
  '.dsh-chat-tune-row-label{flex:1;min-width:0;font-size:14px;font-weight:400;line-height:22px;color:var(--dsw-alias-label-primary)}',
  '.dsh-chat-tune-row-control{display:inline-flex;align-items:center;gap:8px;flex:none}',
  '.dsh-chat-tune-select-wrap{position:relative;display:inline-block;vertical-align:middle;max-width:100%}',
  '.dsh-chat-tune-select-sizer{visibility:hidden;display:block;white-space:nowrap;height:36px;padding:0 32px 0 14px;font:inherit;font-size:14px;line-height:36px;pointer-events:none}',
  '.dsh-chat-tune-select{appearance:none;-webkit-appearance:none;position:absolute;inset:0;width:100%;height:100%;box-sizing:border-box;min-width:0;padding:0 32px 0 14px;border:none;border-radius:18px;background-color:var(--dsw-alias-bg-module-platform);font:inherit;font-size:14px;line-height:22px;color:var(--dsw-alias-label-primary);cursor:pointer;background-image:url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'12\' height=\'12\' viewBox=\'0 0 12 12\'%3E%3Cpath fill=\'%238b93a0\' d=\'M2.2 4.2 6 8l3.8-3.8\'/%3E%3C/svg%3E");background-repeat:no-repeat;background-position:right 12px center}',
  '.dsh-chat-tune-select:hover{background-color:var(--dsw-alias-interactive-bg-hover)}',
  '.dsh-chat-tune-select:focus-visible{outline:2px solid var(--dsw-alias-brand-primary,#3b82f6);outline-offset:2px}',
  '.dsh-chat-tune-select-trigger{appearance:none;-webkit-appearance:none;box-sizing:border-box;height:36px;padding:0 14px;border:none;border-radius:18px;background-color:var(--dsw-alias-bg-module-platform);font:inherit;font-size:14px;line-height:22px;color:var(--dsw-alias-label-primary);cursor:pointer;display:inline-flex;align-items:center;justify-content:space-between;gap:12px;outline:none;user-select:none;transition:background-color .15s ease}',
  '.dsh-chat-tune-select-trigger:hover:not(:disabled){background-color:var(--dsw-alias-interactive-bg-hover)}',
  '.dsh-chat-tune-select-trigger:focus-visible{outline:2px solid var(--dsw-alias-brand-primary,#3b82f6);outline-offset:2px}',
  '.dsh-chat-tune-select-trigger.is-disabled{opacity:.45;cursor:not-allowed}',
  '.dsh-chat-tune-select-label{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;text-align:left}',
  '.dsh-chat-tune-select-chevron{width:12px;height:12px;flex:none;color:var(--dsw-alias-label-tertiary,#8b93a0)}',
  '.dsh-chat-tune-select-dropdown{display:flex;flex-direction:column;gap:2px;position:fixed;max-height:260px;overflow-y:auto;z-index:5000;padding:6px;border:1px solid var(--dsw-alias-border-l2,rgba(128,128,128,.18));border-radius:14px;background:var(--dsw-alias-bg-layer-1,#ffffff);color:var(--dsw-alias-label-primary);box-shadow:0 12px 36px rgba(0,0,0,.12),0 4px 12px rgba(0,0,0,.06);box-sizing:border-box;scrollbar-width:thin}',
  '.dsh-chat-tune-select-option{display:flex;align-items:center;justify-content:space-between;gap:12px;width:100%;box-sizing:border-box;height:36px;padding:0 12px;border-radius:8px;border:none;background:transparent;color:var(--dsw-alias-label-primary,inherit);font:inherit;font-size:14px;cursor:pointer;text-align:left;transition:background-color .12s ease;user-select:none}',
  ':is(.dsh-chat-tune-select-option:hover:not(.is-disabled),.dsh-chat-tune-select-option.is-highlighted:not(.is-disabled)){background:var(--dsw-alias-bg-module-platform,rgba(128,128,128,.08))}',
  '.dsh-chat-tune-select-option.is-selected{background:transparent;font-weight:400}',
  '.dsh-chat-tune-select-option.is-disabled{opacity:.4;cursor:not-allowed}',
  '.dsh-chat-tune-select-option-text{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
  '.dsh-chat-tune-select-check{width:16px;height:16px;flex:none;color:var(--dsw-alias-label-primary,currentColor);stroke-width:2.2}',
  '.dsh-chat-tune-number{box-sizing:border-box;width:84px;height:36px;padding:0 10px;border:none;border-radius:18px;background:var(--dsw-alias-bg-module-platform);font:inherit;font-size:14px;line-height:22px;color:var(--dsw-alias-label-primary)}',
  '.dsh-chat-tune-number:focus-visible{outline:2px solid var(--dsw-alias-brand-primary,#3b82f6);outline-offset:2px}',
  '.dsh-chat-tune-switch{appearance:none;width:36px;height:20px;flex:none;margin:0;border:0;border-radius:999px;background:var(--dsw-alias-border-l2);cursor:pointer;position:relative}',
  '.dsh-chat-tune-switch::after{content:"";position:absolute;top:2px;left:2px;width:16px;height:16px;border-radius:50%;background:var(--dsw-alias-bg-base,#fff);transition:transform .16s}',
  '.dsh-chat-tune-switch:checked{background:var(--dsw-alias-brand-primary,#3b82f6)}',
  '.dsh-chat-tune-switch:checked::after{transform:translateX(16px)}',
  '.dsh-chat-tune-switch:focus-visible{outline:2px solid var(--dsw-alias-brand-primary,#3b82f6);outline-offset:2px}',
  '@media (prefers-reduced-motion:reduce){.dsh-chat-tune-switch::after{transition:none}}',
].join('\n')
