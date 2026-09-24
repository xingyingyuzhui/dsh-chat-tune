// zh/en copy + translator for dsh-chat-tune (locale-service aware, navigator fallback).

export const NS = 'dsh-chat-tune'

export const COPY = {
  zh: {
    cardTitle: '对话区界面设置',
    enable: '启用',
    fontSize: '字号',
    fontFamily: '字体',
    contentWidth: '显示宽度',
    lineHeight: '行间距',
    paragraphSpacing: '段落间距',
    monoFollow: '代码块跟随正文字体',
    fontThicken: '笔画加粗',
    fontGlobal: '字体全局生效',
    composerFollow: '输入框跟随内容宽度',
    composerWidthOnly: '仅在输入框边缘调节宽度',
    settingsGear: '设置',
    stickyPrompt: '滚动时钉住本轮用户消息',
    custom: '自定义',
    copy: '复制',
    copied: '已复制',
    edit: '重新编辑',
    edited: '已填入输入框',
    rewindNotice: '已撤回上一轮提问，正在重新编辑',
    restore: '恢复原回答',
    dismiss: '关闭提示',
    fork: '由此分支',
    expand: '展开全部',
    collapse: '收起',
    sessionCopyId: '复制会话 ID',
    sessionCopiedId: '已复制会话 ID',
    sessionCopyFail: '复制失败',
    sessionExportMd: '导出 Markdown',
    sessionDelete: '删除会话',
    sessionDeleteTitle: '删除会话',
    sessionDeleteBody: '将永久删除该会话记录，无法恢复。',
    sessionCancel: '取消',
    sessionConfirmDelete: '永久删除',
    sessionPickTitle: '选择会话',
    sessionFail: '操作失败',
    sessionOk: '好',
    sessionNoId: '无法识别会话',
    'size.13': '小（13px）',
    'size.14': '偏小（14px）',
    'size.16': '标准（16px）',
    'size.18': '大（18px）',
    'size.20': '特大（20px）',
    'family.system': '系统默认',
    'family.sans': '无衬线（Sans）',
    'family.serif': '衬线（Serif）',
    'family.mono': '等宽（Mono）',
    'family.jetbrains-nerd': 'JetBrains Mono Nerd Font',
    'family.pingfang': '苹方（PingFang SC）',
    'family.noto': '思源黑体（Noto Sans SC）',
    'width.640': '窄（640px）',
    'width.748': '标准（748px）',
    'width.900': '宽（900px）',
    'width.1100': '超宽（1100px）',
    'line.1.4': '紧凑（1.4）',
    'line.1.6': '适中（1.6）',
    'line.1.75': '标准（1.75）',
    'line.2': '宽松（2.0）',
    'line.2.4': '很松（2.4）',
    'para.8': '紧凑（8px）',
    'para.12': '偏紧（12px）',
    'para.16': '标准（16px）',
    'para.24': '宽松（24px）',
    'para.32': '很松（32px）',
  },
  en: {
    cardTitle: 'Conversation area',
    enable: 'Enable',
    fontSize: 'Font size',
    fontFamily: 'Font family',
    contentWidth: 'Content width',
    lineHeight: 'Line height',
    paragraphSpacing: 'Paragraph spacing',
    monoFollow: 'Code blocks follow body font',
    fontThicken: 'Thicken strokes',
    fontGlobal: 'Apply font globally',
    composerFollow: 'Composer follows content width',
    composerWidthOnly: 'Resize width at composer edges only',
    settingsGear: 'Settings',
    stickyPrompt: 'Pin this turn\'s user message while scrolling',
    custom: 'Custom',
    copy: 'Copy',
    copied: 'Copied',
    edit: 'Edit',
    edited: 'Filled',
    rewindNotice: 'Editing previous prompt (response rewound)',
    restore: 'Restore',
    dismiss: 'Dismiss',
    fork: 'Branch from here',
    expand: 'Expand all',
    collapse: 'Collapse',
    sessionCopyId: 'Copy session ID',
    sessionCopiedId: 'Session ID copied',
    sessionCopyFail: 'Could not copy',
    sessionExportMd: 'Export Markdown',
    sessionDelete: 'Delete session',
    sessionDeleteTitle: 'Delete session',
    sessionDeleteBody: 'This permanently deletes the session log. This cannot be undone.',
    sessionCancel: 'Cancel',
    sessionConfirmDelete: 'Delete permanently',
    sessionPickTitle: 'Choose a session',
    sessionFail: 'Action failed',
    sessionOk: 'OK',
    sessionNoId: 'Could not identify the session',
    'size.13': 'Small (13px)',
    'size.14': 'Slim (14px)',
    'size.16': 'Standard (16px)',
    'size.18': 'Large (18px)',
    'size.20': 'X-Large (20px)',
    'family.system': 'System default',
    'family.sans': 'Sans',
    'family.serif': 'Serif',
    'family.mono': 'Mono',
    'family.jetbrains-nerd': 'JetBrains Mono Nerd Font',
    'family.pingfang': 'PingFang SC',
    'family.noto': 'Noto Sans SC',
    'width.640': 'Narrow (640px)',
    'width.748': 'Standard (748px)',
    'width.900': 'Wide (900px)',
    'width.1100': 'X-Wide (1100px)',
    'line.1.4': 'Tight (1.4)',
    'line.1.6': 'Snug (1.6)',
    'line.1.75': 'Standard (1.75)',
    'line.2': 'Loose (2.0)',
    'line.2.4': 'Roomy (2.4)',
    'para.8': 'Tight (8px)',
    'para.12': 'Snug (12px)',
    'para.16': 'Standard (16px)',
    'para.24': 'Loose (24px)',
    'para.32': 'Roomy (32px)',
  },
}

export function detectLang(tag) {
  return String(tag || '').toLowerCase().indexOf('zh') === 0 ? 'zh' : 'en'
}

export function interpolate(template, params) {
  if (params == null) return template
  return String(template).replace(/\{(\w+)\}/g, (match, name) => (
    Object.prototype.hasOwnProperty.call(params, name) ? String(params[name]) : match
  ))
}

export function translate(lang, key, params) {
  const table = COPY[lang] || COPY.en
  const value = table[key] ?? COPY.en[key] ?? key
  return typeof value === 'string' ? interpolate(value, params) : String(value)
}

export function createTranslator(ctx) {
  const locale = ctx != null && ctx.locale != null
    ? ctx.locale
    : (ctx != null && typeof ctx.get === 'function' ? ctx.get('locale') : null)
  if (locale != null && typeof locale.register === 'function' && typeof locale.bind === 'function') {
    let dispose = function () {}
    if (ctx != null && typeof ctx.effect === 'function') {
      // Fiber owns the disposer — do not call register dispose again from apply cleanup.
      ctx.effect(function () {
        return locale.register(NS, COPY) || function () {}
      }, 'dsh-chat-tune: locale')
    } else {
      dispose = locale.register(NS, COPY) || function () {}
    }
    const bound = locale.bind(NS)
    return {
      t(key, params) { return bound(key, params) },
      subscribe(fn) {
        return typeof locale.subscribe === 'function' ? locale.subscribe(fn) : function () {}
      },
      dispose() { if (typeof dispose === 'function') dispose() },
    }
  }
  const read = () => {
    const tag = (typeof document !== 'undefined' && document.documentElement && document.documentElement.lang)
      || (typeof navigator !== 'undefined' ? navigator.language : '')
      || 'en'
    return detectLang(tag)
  }
  return {
    t(key, params) { return translate(read(), key, params) },
    subscribe() { return function () {} },
    dispose() {},
  }
}

export function getMessageText(key, params) {
  return translate('zh', key, params) || (key === 'restore' ? '恢复原回答' : '已撤回上一轮提问，正在重新编辑')
}

