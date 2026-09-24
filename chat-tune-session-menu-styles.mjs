export const ITEM_ATTR = 'data-dct-session-item'

export const SESSION_MENU_CSS = [
  'body[data-dsh-chat-tune] .dct-menu-sep{height:1px;margin:4px 8px;background:var(--dsw-alias-border-l2,rgba(127,127,127,.25))}',
  'body[data-dsh-chat-tune] .dct-menu-item{display:flex;align-items:center;gap:8px;width:100%;min-height:40px;padding:8px 10px;border:none;border-radius:10px;font-size:14px;line-height:22px;color:var(--dsw-alias-label-primary);cursor:pointer;user-select:none;white-space:nowrap;text-align:left;background:transparent}',
  'body[data-dsh-chat-tune] .dct-menu-item:hover{background:var(--dsw-alias-interactive-bg-hover)}',
  'body[data-dsh-chat-tune] [' + ITEM_ATTR + '].dct-danger,body[data-dsh-chat-tune] [' + ITEM_ATTR + '].dct-danger .dct-menu-icon,body[data-dsh-chat-tune] [' + ITEM_ATTR + '].dct-danger .dct-menu-label{color:var(--dsw-alias-state-error-primary,#ef4444)}',
  'body[data-dsh-chat-tune] [' + ITEM_ATTR + '].dct-danger:hover{background:var(--dsw-alias-interactive-bg-hover-danger,rgba(239,68,68,.12))}',
  'body[data-dsh-chat-tune] .dct-menu-icon{display:inline-flex;flex:none;width:16px;height:16px;align-items:center;justify-content:center;color:var(--dsw-alias-label-tertiary)}',
  'body[data-dsh-chat-tune] .dct-menu-label{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
  'body[data-dsh-chat-tune] .dct-overlay{position:fixed;inset:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,.45)}',
  'body[data-dsh-chat-tune] .dct-dialog{min-width:320px;max-width:420px;border:1px solid var(--dsw-alias-border-l2);border-radius:12px;background:var(--dsw-alias-bg-layer-3,#1b1e24);box-shadow:var(--dsw-shadow-lv3,0 12px 40px rgba(0,0,0,.4));font-size:13px;line-height:1.6}',
  'body[data-dsh-chat-tune] .dct-dialog-head{padding:14px 16px 4px;font-size:15px;font-weight:600;color:var(--dsw-alias-label-primary)}',
  'body[data-dsh-chat-tune] .dct-dialog-body{padding:8px 16px;color:var(--dsw-alias-label-secondary);word-break:break-all}',
  'body[data-dsh-chat-tune] .dct-dialog-actions{display:flex;justify-content:flex-end;gap:8px;padding:10px 16px 14px}',
  'body[data-dsh-chat-tune] .dct-btn{padding:6px 14px;border-radius:8px;border:1px solid var(--dsw-alias-border-l2);background:transparent;color:var(--dsw-alias-label-primary);cursor:pointer;font-size:13px}',
  'body[data-dsh-chat-tune] .dct-btn:hover{background:var(--dsw-alias-interactive-bg-hover)}',
  'body[data-dsh-chat-tune] .dct-btn.dct-primary{background:var(--dsw-alias-brand-primary,#3b82f6);border-color:transparent;color:#fff}',
  'body[data-dsh-chat-tune] .dct-btn.dct-danger{background:var(--dsw-alias-state-error-primary,#ef4444);border-color:transparent;color:#fff}',
  'body[data-dsh-chat-tune] .dct-candidate{padding:8px 12px;border-radius:8px;cursor:pointer;border:1px solid var(--dsw-alias-border-l2);margin-bottom:6px}',
  'body[data-dsh-chat-tune] .dct-candidate:hover{background:var(--dsw-alias-interactive-bg-hover)}',
  'body[data-dsh-chat-tune] .dct-toast{position:fixed;left:50%;bottom:28px;z-index:2147483001;transform:translateX(-50%);padding:8px 14px;border-radius:10px;background:var(--dsw-alias-bg-layer-3,#1b1e24);border:1px solid var(--dsw-alias-border-l2);color:var(--dsw-alias-label-primary);font-size:13px;line-height:20px;box-shadow:var(--dsw-shadow-lv3,0 8px 24px rgba(0,0,0,.28));pointer-events:none}',
  '@media (prefers-reduced-motion:reduce){body[data-dsh-chat-tune] .dct-menu-item,body[data-dsh-chat-tune] .dct-btn{transition:none}}',
].join('\n')

export const ICON_EXPORT = '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M8 2v8M5 5l3-3 3 3M3 10v3h10v-3" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>'
export const ICON_COPY = '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><rect x="5.5" y="5.5" width="7" height="8" rx="1.2" stroke="currentColor" stroke-width="1.4"/><path d="M4 10.5H3.7A1.2 1.2 0 0 1 2.5 9.3V3.7A1.2 1.2 0 0 1 3.7 2.5h5.6A1.2 1.2 0 0 1 10.5 3.7V4" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>'
export const ICON_TRASH = '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M3.5 4.5h9M6 4.5V3h4v1.5M5 6.5v6h6v-6" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>'
