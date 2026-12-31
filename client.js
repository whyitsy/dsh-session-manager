window.__ModuleLoader__.load({
  id: '@kakoyo/dsh-session-manager',
  factory(require) {
    const React = require('react');
    const h = React.createElement;
    const { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } = React;

    const NS = 'sessionManager';
    const API = '/api/session-manager';

    const EN = {
      open: 'Manage sessions',
      'menu.deleteSession': 'Delete session',
      title: 'Session manager',
      subtitle: 'Review unarchived and archived sessions, including their hidden subagent and side-conversation descendants. Deletion permanently removes stored history and cannot be undone.',
      tabsLabel: 'Session categories',
      'tab.unarchived': 'Sessions',
      'tab.archived': 'Archived sessions',
      loading: 'Loading sessions…',
      loadError: 'Could not load sessions.',
      loadErrorDetail: 'Could not load sessions: {message}',
      retry: 'Retry',
      'empty.unarchived': 'No sessions.',
      'empty.archived': 'No archived sessions.',
      untitled: 'Untitled session',
      'untitled.subagent': 'Untitled subagent',
      'untitled.side': 'Untitled side conversation',
      'origin.subagent': 'Subagent',
      'origin.side': 'Side conversation',
      'badge.archived': 'Archived',
      'badge.running': 'Running',
      ungrouped: 'Ungrouped',
      parent: 'Creator: {name}',
      parentUnknown: 'Creator: {id}',
      parentMissing: 'Creator missing',
      descendants: '{count} descendant(s) will also be deleted',
      delete: 'Delete',
      unarchive: 'Unarchive',
      'delete.all': 'Delete all deletable ({count})',
      'delete.title': 'Delete session',
      'delete.subtitle': 'Permanently delete this session and its subagent and side-conversation descendants. This cannot be undone.',
      'delete.loading': 'Checking the session…',
      'delete.missing': 'This session no longer exists.',
      'delete.confirmTitle': 'Delete “{title}”?',
      'delete.confirmBody': 'Its stored history will be permanently removed.',
      deleting: 'Deleting…',
      close: 'Close',
      expand: 'Expand',
      collapse: 'Collapse',
      cancel: 'Cancel',
      'confirm.title': 'Delete {count} session(s)?',
      'confirm.body': 'Their stored history will be permanently removed.',
      'confirm.more': '…and {count} more',
      'confirm.descendants': 'This also removes {count} subagent/side-conversation descendant(s).',
      'confirm.running': '{count} of them are running; deletion first stops their work.',
      'confirm.irreversible': 'This cannot be undone.',
      'confirm.delete': 'Delete',
      'blocked.creator': 'Cannot delete alone',
      'blocked.unsupported': 'Unavailable',
      'blocked.creator.hint': 'A subagent session is deleted only together with the session that created it.',
      'blocked.unsupported.hint': 'This session store does not support permanent deletion.',
      deleted: 'Deleted {count} session(s).',
      unarchived: 'Unarchived “{title}”.',
      deleteError: 'Could not delete: {message}',
      unarchiveError: 'Could not unarchive: {message}',
      deleteErrorMany: '{count} session(s) could not be deleted: {message}',
      unsupportedBanner: 'The active session store does not support permanent deletion.',
      'error.creator': 'A subagent session must be deleted with its creator.',
      'error.unsupported': 'Permanent deletion is not supported by the active session store.',
      'error.releaseTimeout': 'The session is still held by another operation; try again shortly.',
      'error.notFound': 'The session no longer exists.',
      'error.owned': 'Another process holds this session; close it there and try again.',
      'error.failed': 'The deletion failed.',
    };

    const ZH = {
      open: '会话管理',
      'menu.deleteSession': '删除会话',
      title: '会话管理',
      subtitle: '查看未归档与已归档会话，以及归属它们的隐藏子代理/侧会话。删除会永久移除历史记录，且无法恢复。',
      tabsLabel: '会话类别',
      'tab.unarchived': '会话',
      'tab.archived': '已归档会话',
      loading: '正在加载会话…',
      loadError: '会话列表加载失败。',
      loadErrorDetail: '会话列表加载失败：{message}',
      retry: '重试',
      'empty.unarchived': '没有会话。',
      'empty.archived': '没有已归档会话。',
      untitled: '未命名会话',
      'untitled.subagent': '未命名子代理',
      'untitled.side': '未命名侧会话',
      'origin.subagent': '子代理',
      'origin.side': '侧会话',
      'badge.archived': '已归档',
      'badge.running': '运行中',
      ungrouped: '未分组',
      parent: '创建者：{name}',
      parentUnknown: '创建者：{id}',
      parentMissing: '创建者已不存在',
      descendants: '还会同时删除 {count} 个后代会话',
      delete: '删除',
      unarchive: '取消归档',
      'delete.all': '删除可删除项（{count}）',
      'delete.title': '删除会话',
      'delete.subtitle': '永久删除这个会话及其子代理/侧会话后代。此操作不可恢复。',
      'delete.loading': '正在检查会话…',
      'delete.missing': '这个会话已不存在。',
      'delete.confirmTitle': '删除“{title}”？',
      'delete.confirmBody': '它的历史记录将被永久移除。',
      deleting: '正在删除…',
      close: '关闭',
      expand: '展开',
      collapse: '收起',
      cancel: '取消',
      'confirm.title': '删除 {count} 个会话？',
      'confirm.body': '它们的历史记录将被永久移除。',
      'confirm.more': '…以及另外 {count} 个',
      'confirm.descendants': '同时会删除 {count} 个子代理/侧会话后代。',
      'confirm.running': '其中 {count} 个正在运行，删除会先停止它们的工作。',
      'confirm.irreversible': '此操作无法恢复。',
      'confirm.delete': '确认删除',
      'blocked.creator': '不可单独删除',
      'blocked.unsupported': '不可用',
      'blocked.creator.hint': '子代理会话只能随创建者会话一起删除。',
      'blocked.unsupported.hint': '当前会话存储不支持永久删除。',
      deleted: '已删除 {count} 个会话。',
      unarchived: '已取消归档“{title}”。',
      deleteError: '删除失败：{message}',
      unarchiveError: '取消归档失败：{message}',
      deleteErrorMany: '{count} 个会话删除失败：{message}',
      unsupportedBanner: '当前会话存储不支持永久删除。',
      'error.creator': '子代理会话必须随创建者一起删除。',
      'error.unsupported': '当前会话存储不支持永久删除。',
      'error.releaseTimeout': '会话仍被其他操作占用，请稍后重试。',
      'error.notFound': '会话已不存在。',
      'error.owned': '另一个进程正在打开该会话，请先在那里关闭后重试。',
      'error.failed': '删除失败。',
    };

    const CSS = `
.dsm-header-action {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  padding: 0;
  border: none;
  border-radius: var(--dsw-radius-sm);
  background: transparent;
  color: var(--dsw-alias-label-secondary);
  cursor: pointer;
}
@media (hover: hover) {
  .dsm-header-action:hover:not(:disabled) {
    background: var(--dsw-alias-interactive-bg-hover);
  }
}
.dsm-header-action:focus-visible {
  outline: var(--dsw-focus-ring-width) solid var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary));
  outline-offset: -2px;
}
.dsm-root {
  pointer-events: auto;
  position: fixed;
  inset: 0;
  z-index: 1200;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: max(24px, var(--dsh-frame-overlay-top, 24px)) 24px;
}
.dsm-mask {
  position: absolute;
  inset: var(--dsh-frame-chrome-top, 0px) 0 0;
  backdrop-filter: var(--dsw-mask-blur);
}
.dsm-mask::after {
  content: '';
  position: absolute;
  inset: 0;
  background: var(--dsw-alias-bg-mask-1);
}
.dsm-dialog {
  position: relative;
  z-index: 1;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  width: min(620px, 100%);
  max-height: 100%;
  overflow: hidden;
  border-radius: var(--dsw-radius-panel);
  background: var(--dsw-alias-bg-layer-2);
  box-shadow: var(--dsw-elevation-prominent);
  color: var(--dsw-alias-label-primary);
}
.dsm-dialog-narrow { width: min(460px, 100%); }
.dsm-dialog:focus { outline: none; }
.dsm-header {
  flex: none;
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  padding: 22px 24px 12px;
}
.dsm-title {
  margin: 0;
  font-size: 16px;
  line-height: 24px;
  font-weight: 500;
  color: var(--dsw-alias-label-primary);
}
.dsm-subtitle {
  margin: 6px 0 0;
  font-size: 13px;
  line-height: 20px;
  color: var(--dsw-alias-label-secondary);
}
.dsm-close {
  flex: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  padding: 0;
  border: none;
  border-radius: var(--dsw-radius-sm);
  background: transparent;
  color: var(--dsw-alias-label-secondary);
  cursor: pointer;
  font-size: 20px;
  line-height: 1;
}
@media (hover: hover) {
  .dsm-close:hover:not(:disabled) {
    background: var(--dsw-alias-interactive-bg-hover);
  }
}
.dsm-close:disabled { opacity: 0.4; cursor: default; }
.dsm-tabs {
  flex: none;
  display: flex;
  gap: 4px;
  padding: 0 24px 12px;
}
.dsm-tab {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 28px;
  padding: 0 10px;
  border: none;
  border-radius: var(--dsw-radius-sm);
  background: transparent;
  color: var(--dsw-alias-label-secondary);
  font: inherit;
  font-size: 13px;
  cursor: pointer;
}
.dsm-tab:hover { background: var(--dsw-alias-interactive-bg-hover); }
.dsm-tab[aria-pressed='true'] {
  background: var(--dsw-alias-bg-layer-1);
  color: var(--dsw-alias-label-primary);
  font-weight: 500;
}
.dsm-tab:focus-visible {
  outline: var(--dsw-focus-ring-width) solid var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary));
  outline-offset: -2px;
}
.dsm-tab-count {
  min-width: 18px;
  padding: 0 5px;
  border-radius: 999px;
  background: var(--dsw-alias-bg-layer-2);
  color: var(--dsw-alias-label-secondary);
  font-size: 11px;
  line-height: 18px;
  text-align: center;
}
.dsm-body {
  flex: 1 1 auto;
  min-height: 0;
  overflow: auto;
  padding: 0 24px 14px;
}
.dsm-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.dsm-group {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.dsm-group + .dsm-group {
  margin-top: 14px;
}
.dsm-group-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  width: 100%;
  padding: 4px 6px;
  border: none;
  border-radius: var(--dsw-radius-sm);
  background: transparent;
  color: var(--dsw-alias-label-tertiary);
  font: inherit;
  font-size: 11px;
  line-height: 16px;
  font-weight: 500;
  text-align: left;
  cursor: pointer;
}
@media (hover: hover) {
  .dsm-group-header:hover { background: var(--dsw-alias-interactive-bg-hover); }
}
.dsm-group-header:focus-visible {
  outline: var(--dsw-focus-ring-width) solid var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary));
  outline-offset: -2px;
}
.dsm-group-title {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  min-width: 0;
}
.dsm-group-name {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.dsm-group-count {
  font-size: 11px;
  line-height: 16px;
  color: var(--dsw-alias-label-tertiary);
}
.dsm-caret {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
  width: 12px;
  height: 12px;
  color: inherit;
  transition: transform 150ms var(--ds-ease-in-out, ease);
}
.dsm-caret-collapsed { transform: rotate(-90deg); }
.dsm-row {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 12px;
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: var(--dsw-radius-md);
  background: var(--dsw-alias-bg-layer-1);
}
.dsm-row-child {
  background: var(--dsw-alias-bg-base);
}
.dsm-row-main {
  flex: 1 1 auto;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.dsm-row-buttons {
  flex: none;
  display: flex;
  align-items: center;
  gap: 6px;
}
.dsm-row-title-row {
  display: flex;
  align-items: center;
  gap: 4px;
  min-width: 0;
}
.dsm-row-toggle {
  flex: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 16px;
  height: 20px;
  padding: 0;
  border: none;
  border-radius: var(--dsw-radius-xs);
  background: transparent;
  color: var(--dsw-alias-label-secondary);
  cursor: pointer;
}
@media (hover: hover) {
  .dsm-row-toggle:hover { background: var(--dsw-alias-interactive-bg-hover); }
}
.dsm-row-toggle:focus-visible {
  outline: var(--dsw-focus-ring-width) solid var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary));
  outline-offset: -2px;
}
.dsm-row-title {
  flex: 1 1 auto;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 13px;
  line-height: 20px;
  color: var(--dsw-alias-label-primary);
}
.dsm-row-meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  line-height: 18px;
  color: var(--dsw-alias-label-secondary);
}
.dsm-badge {
  display: inline-flex;
  align-items: center;
  height: 18px;
  padding: 0 6px;
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: 999px;
  background: var(--dsw-alias-bg-layer-2);
  color: var(--dsw-alias-label-secondary);
  font-size: 11px;
  line-height: 18px;
  white-space: nowrap;
}
.dsm-badge-origin {
  border-color: var(--dsw-alias-state-business-primary);
  color: var(--dsw-alias-state-business-primary);
}
.dsm-badge-running {
  border-color: var(--dsw-alias-state-success-primary);
  color: var(--dsw-alias-state-success-primary);
}
.dsm-row-note {
  font-size: 12px;
  line-height: 18px;
  color: var(--dsw-alias-label-tertiary);
}
.dsm-empty {
  padding: 32px 0 24px;
  text-align: center;
  color: var(--dsw-alias-label-secondary);
  font-size: 13px;
  line-height: 20px;
}
.dsm-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  height: 28px;
  padding: 0 10px;
  border: 1px solid var(--dsw-alias-border-l2);
  border-radius: var(--dsw-radius-sm);
  background: transparent;
  color: var(--dsw-alias-label-primary);
  font: inherit;
  font-size: 12px;
  line-height: 18px;
  white-space: nowrap;
  cursor: pointer;
}
@media (hover: hover) {
  .dsm-button:hover:not(:disabled) { background: var(--dsw-alias-interactive-bg-hover); }
}
.dsm-button:disabled { opacity: 0.4; cursor: not-allowed; }
.dsm-button:focus-visible {
  outline: var(--dsw-focus-ring-width) solid var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary));
  outline-offset: -2px;
}
.dsm-button-danger {
  border-color: var(--dsw-alias-state-error-primary);
  color: var(--dsw-alias-state-error-primary);
}
@media (hover: hover) {
  .dsm-button-danger:hover:not(:disabled) { background: var(--dsw-alias-interactive-bg-hover-danger); }
}
.dsm-footer {
  flex: none;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 24px 20px;
  border-top: 1px solid var(--dsw-alias-border-l1);
}
.dsm-footer-spacer { flex: 1 1 auto; }
.dsm-notice {
  margin: 0 0 10px;
  padding: 8px 10px;
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: var(--dsw-radius-md);
  font-size: 12px;
  line-height: 18px;
  color: var(--dsw-alias-label-secondary);
  background: var(--dsw-alias-bg-layer-1);
}
.dsm-notice-error {
  border-color: var(--dsw-alias-state-error-primary);
  color: var(--dsw-alias-state-error-primary);
}
.dsm-notice-success {
  border-color: var(--dsw-alias-state-success-primary);
  color: var(--dsw-alias-state-success-primary);
}
.dsm-notice-warning {
  border-color: var(--dsw-alias-state-warn-primary, var(--dsw-alias-border-l2));
  color: var(--dsw-alias-label-secondary);
}
.dsm-confirm {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 4px 24px 18px;
}
.dsm-confirm-text {
  margin: 0;
  font-size: 14px;
  line-height: 22px;
  font-weight: 500;
  color: var(--dsw-alias-label-primary);
}
.dsm-confirm-list {
  margin: 2px 0 0;
  padding: 0 0 0 18px;
  max-height: 132px;
  overflow: auto;
  font-size: 12px;
  line-height: 20px;
  color: var(--dsw-alias-label-secondary);
}
.dsm-confirm-list li {
  margin: 0;
  overflow-wrap: anywhere;
}
.dsm-confirm-note {
  margin: 0;
  font-size: 12px;
  line-height: 18px;
  color: var(--dsw-alias-label-secondary);
}
.dsm-warning { color: var(--dsw-alias-state-warn-primary, var(--dsw-alias-state-error-primary)); }
`;

    function createPanelStore() {
      let open = false;
      const listeners = new Set();
      const emit = () => {
        for (const listener of [...listeners]) {
          try { listener(); } catch (_error) { /* keep other subscribers alive */ }
        }
      };
      return {
        isOpen: () => open,
        open() {
          if (open) return;
          open = true;
          emit();
        },
        close() {
          if (!open) return;
          open = false;
          emit();
        },
        subscribe(listener) {
          listeners.add(listener);
          return () => listeners.delete(listener);
        },
      };
    }

    function usePanelOpen(store) {
      const [open, setOpen] = useState(store.isOpen);
      useEffect(() => store.subscribe(() => setOpen(store.isOpen())), [store]);
      return open;
    }

    async function apiRequest(path, options) {
      const request = Object.assign({ credentials: 'same-origin' }, options || {});
      const headers = Object.assign({}, request.headers || {});
      if (request.body !== undefined) headers['content-type'] = headers['content-type'] || 'application/json';
      request.headers = headers;
      const response = await window.fetch(API + path, request);
      const text = await response.text();
      let payload = null;
      if (text !== '') {
        try { payload = JSON.parse(text); } catch (_error) { payload = null; }
      }
      if (!response.ok) {
        const error = new Error((payload && payload.error) || ('HTTP ' + response.status));
        error.code = payload && payload.code ? payload.code : 'failed';
        error.status = response.status;
        throw error;
      }
      return payload || {};
    }

    function shortId(id) {
      const value = String(id || '');
      return value.length > 10 ? value.slice(0, 10) + '…' : value;
    }

    function localizedError(t, error) {
      const code = error && error.code;
      if (code === 'creator') return t('error.creator');
      if (code === 'unsupported') return t('error.unsupported');
      if (code === 'release-timeout') return t('error.releaseTimeout');
      if (code === 'not-found') return t('error.notFound');
      if (code === 'owned') return t('error.owned');
      if (code === 'failed') return t('error.failed');
      return (error && error.message) || t('error.failed');
    }

    function rowTitle(row, t) {
      if (row.title) return row.title;
      if (row.origin === 'subagent') return t('untitled.subagent');
      if (row.origin === 'side') return t('untitled.side');
      return t('untitled');
    }

    function Caret(props) {
      return h('svg', {
        className: 'dsm-caret' + (props.collapsed ? ' dsm-caret-collapsed' : ''),
        width: 12,
        height: 12,
        viewBox: '0 0 12 12',
        fill: 'none',
        'aria-hidden': true,
      }, h('path', {
        d: 'M2.5 4.5 6 8l3.5-3.5',
        stroke: 'currentColor',
        strokeWidth: 1.4,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
      }));
    }

    function ManagerIcon(props) {
      const size = typeof props.size === 'number' ? props.size : 16;
      return h('svg', {
        width: size,
        height: size,
        viewBox: '0 0 24 24',
        fill: 'none',
        'aria-hidden': true,
        style: { display: 'block' },
      },
        h('rect', { x: 3.5, y: 5, width: 12.5, height: 9.5, rx: 2, stroke: 'currentColor', strokeWidth: 1.7 }),
        h('path', { d: 'M8.5 18.5h9.2a2.3 2.3 0 0 0 2.3-2.3V9', stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round' }),
        h('path', { d: 'M7 8.6h6M7 11.6h4', stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round' }));
    }

    function HeaderAction(props) {
      const t = typeof props.t === 'function' ? props.t : (key) => key;
      return h('button', {
        type: 'button',
        className: 'dsm-header-action',
        'aria-label': t('open'),
        title: t('open'),
        'aria-haspopup': 'dialog',
        disabled: props.busy === true,
        onClick: () => props.store.open(),
      }, h(ManagerIcon, { size: 16 }));
    }

    function ManagerDialog(props) {
      const t = typeof props.t === 'function' ? props.t : (key) => key;
      const store = props.store;
      const open = usePanelOpen(store);
      const dialogRef = useRef(null);
      const bodyRef = useRef(null);
      const previousFocus = useRef(null);
      const restoreScroll = useRef(null);
      const [rows, setRows] = useState([]);
      const [loading, setLoading] = useState(false);
      const [loadError, setLoadError] = useState(null);
      const [deleteSupported, setDeleteSupported] = useState(true);
      const [view, setView] = useState('unarchived');
      const [busy, setBusy] = useState(false);
      const [notice, setNotice] = useState(null);
      const [collapsedGroups, setCollapsedGroups] = useState(() => new Set());
      const [collapsedSessions, setCollapsedSessions] = useState(() => new Set());

      const load = useCallback(async () => {
        const body = bodyRef.current;
        if (body !== null) restoreScroll.current = body.scrollTop;
        setLoading(true);
        setLoadError(null);
        setRows([]);
        try {
          const payload = await apiRequest('/sessions?all=1');
          setRows(Array.isArray(payload.sessions) ? payload.sessions.filter((row) => !row.blank) : []);
          setDeleteSupported(payload.deleteSupported !== false);
        } catch (error) {
          setLoadError(error && error.message ? error.message : EN.loadError);
        } finally {
          setLoading(false);
        }
      }, []);

      useEffect(() => {
        if (!open) return;
        setNotice(null);
        setView('unarchived');
        restoreScroll.current = null;
        void load();
      }, [open, load]);

      useLayoutEffect(() => {
        if (!open || loading) return;
        const target = restoreScroll.current;
        if (target === null) return;
        restoreScroll.current = null;
        const body = bodyRef.current;
        if (body !== null) body.scrollTop = target;
      }, [open, loading, rows, loadError]);

      useEffect(() => {
        if (!open) return undefined;
        previousFocus.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
        const timer = window.setTimeout(() => {
          const dialog = dialogRef.current;
          if (!dialog) return;
          const initial = dialog.querySelector('[data-dsm-autofocus]')
            || dialog.querySelector('button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex="0"]')
            || dialog;
          if (initial && typeof initial.focus === 'function') initial.focus();
        }, 0);
        return () => {
          window.clearTimeout(timer);
          const target = previousFocus.current;
          previousFocus.current = null;
          if (target && target.isConnected && typeof target.focus === 'function') {
            try { target.focus({ preventScroll: true }); } catch (_error) { /* ignore */ }
          }
        };
      }, [open]);

      useEffect(() => {
        if (!open) return undefined;
        const onKeyDown = (event) => {
          if (event.isComposing) return;
          if (event.key === 'Escape' && !event.defaultPrevented) {
            event.preventDefault();
            if (!busy) store.close();
            return;
          }
          if (event.key !== 'Tab') return;
          const dialog = dialogRef.current;
          if (!dialog) return;
          const foreground = [...document.querySelectorAll('[role="dialog"][aria-modal="true"]')].at(-1);
          if (foreground !== undefined && foreground !== dialog) return;
          const items = [...dialog.querySelectorAll('button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), a[href], [tabindex="0"]')]
            .filter((element) => !element.closest('[hidden], [inert]'));
          if (items.length === 0) {
            event.preventDefault();
            dialog.focus();
            return;
          }
          const first = items[0];
          const last = items[items.length - 1];
          if (!dialog.contains(document.activeElement)) {
            event.preventDefault();
            first.focus();
          } else if (event.shiftKey && document.activeElement === first) {
            event.preventDefault();
            last.focus();
          } else if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault();
            first.focus();
          }
        };
        document.addEventListener('keydown', onKeyDown, true);
        return () => document.removeEventListener('keydown', onKeyDown, true);
      }, [open, busy, store]);

      const tree = useMemo(() => {
        const byId = new Map(rows.map((row) => [row.sessionId, row]));
        const children = new Map();
        const roots = [];
        for (const row of rows) {
          const parent = row.hidden && row.parentSessionId ? byId.get(row.parentSessionId) : undefined;
          if (parent !== undefined) {
            const list = children.get(parent.sessionId);
            if (list === undefined) children.set(parent.sessionId, [row]);
            else list.push(row);
          } else {
            roots.push(row);
          }
        }
        const newestFirst = (left, right) => (right.createdAt || 0) - (left.createdAt || 0);
        roots.sort(newestFirst);
        for (const list of children.values()) list.sort(newestFirst);
        return { roots, children };
      }, [rows]);
      const unarchivedCount = useMemo(() => tree.roots.filter((row) => !row.archived).length, [tree]);
      const archivedCount = useMemo(() => tree.roots.filter((row) => row.archived).length, [tree]);
      const visibleGroups = useMemo(() => {
        const newestFirst = (left, right) => (right.createdAt || 0) - (left.createdAt || 0);
        const groups = new Map();
        for (const root of tree.roots) {
          if (view === 'archived' ? !root.archived : root.archived) continue;
          const key = root.workspaceId || '__ungrouped__';
          let group = groups.get(key);
          if (group === undefined) {
            group = {
              key,
              title: root.workspaceTitle || t('ungrouped'),
              order: typeof root.workspaceOrder === 'number' ? root.workspaceOrder : Number.MAX_SAFE_INTEGER,
              roots: [],
            };
            groups.set(key, group);
          }
          group.roots.push(root);
        }
        const list = [...groups.values()];
        list.sort((left, right) => left.order - right.order || left.title.localeCompare(right.title));
        for (const group of list) {
          group.roots.sort(newestFirst);
          const visible = [];
          let total = 0;
          const seen = new Set();
          const visit = (row, depth, hidden) => {
            if (seen.has(row.sessionId)) return;
            seen.add(row.sessionId);
            total += 1;
            if (!hidden) visible.push({ row, depth });
            const collapsed = hidden || collapsedSessions.has(row.sessionId);
            for (const child of tree.children.get(row.sessionId) ?? []) visit(child, depth + 1, collapsed);
          };
          for (const root of group.roots) visit(root, 0, false);
          group.rows = visible;
          group.total = total;
        }
        return list;
      }, [tree, view, t, collapsedSessions]);
      const listReady = !loading && loadError === null;

      const unarchiveRow = useCallback(async (row) => {
        if (busy || loading || loadError !== null) return;
        setBusy(true);
        setNotice(null);
        try {
          await props.unarchiveSession(row.sessionId);
          await load();
          setNotice({ tone: 'success', key: 'unarchived', params: { title: rowTitle(row, t) } });
        } catch (error) {
          setNotice({ tone: 'error', key: 'unarchiveError', params: { message: localizedError(t, error) } });
        } finally {
          setBusy(false);
        }
      }, [busy, load, loadError, loading, props, t]);

      const openDelete = useCallback((row) => {
        if (busy || loading || loadError !== null) return;
        if (typeof props.requestDeleteSession !== 'function') return;
        setNotice(null);
        props.requestDeleteSession({
          sessionId: row.sessionId,
          title: rowTitle(row, t),
          onDone: (count) => {
            void load();
            setNotice({ tone: 'success', key: 'deleted', params: { count: typeof count === 'number' ? count : 1 } });
          },
        });
      }, [busy, load, loadError, loading, props, t]);

      const toggleGroup = useCallback((key) => {
        setCollapsedGroups((current) => {
          const next = new Set(current);
          if (next.has(key)) next.delete(key);
          else next.add(key);
          return next;
        });
      }, []);

      const toggleSession = useCallback((sessionId) => {
        setCollapsedSessions((current) => {
          const next = new Set(current);
          if (next.has(sessionId)) next.delete(sessionId);
          else next.add(sessionId);
          return next;
        });
      }, []);

      if (!open) return null;

      const noticeNode = notice === null ? null : h('div', {
        className: 'dsm-notice ' + (notice.tone === 'error' ? 'dsm-notice-error' : notice.tone === 'success' ? 'dsm-notice-success' : 'dsm-notice-warning'),
        role: notice.tone === 'error' ? 'alert' : 'status',
      }, t(notice.key, notice.params || {}));

      const headerNode = h('div', { className: 'dsm-header' },
        h('h2', { id: 'dsm-dialog-title', className: 'dsm-title' }, t('title')),
        h('button', {
          type: 'button',
          className: 'dsm-close',
          'aria-label': t('close'),
          disabled: busy,
          'data-dsm-autofocus': '',
          onClick: () => { if (!busy) store.close(); },
        }, '×'));

      const renderRow = (row, depth) => {
        const originLabel = row.origin === 'subagent' ? t('origin.subagent') : row.origin === 'side' ? t('origin.side') : null;
        const blockedHint = row.blockedReason === 'creator'
          ? t('blocked.creator.hint')
          : row.blockedReason === 'unsupported' ? t('blocked.unsupported.hint') : undefined;
        const parentLabel = depth > 0 || row.parentSessionId === null || row.parentSessionId === undefined
          ? null
          : row.parentTitle
            ? t('parent', { name: row.parentTitle })
            : row.parentExists
              ? t('parentUnknown', { id: shortId(row.parentSessionId) })
              : t('parentMissing');
        const title = rowTitle(row, t);
        const hasMeta = originLabel !== null || row.archived || row.running || parentLabel !== null;
        const childRows = tree.children.get(row.sessionId) ?? [];
        const collapsible = childRows.length > 0;
        const collapsed = collapsedSessions.has(row.sessionId);
        const hasActions = row.archived || row.deletable;
        return h('div', {
          className: 'dsm-row' + (depth > 0 ? ' dsm-row-child' : ''),
          key: row.sessionId,
          'data-session-id': row.sessionId,
          'data-depth': depth,
          style: depth > 0 ? { marginLeft: (depth * 20) + 'px' } : undefined,
        },
          h('div', { className: 'dsm-row-main' },
            h('div', { className: 'dsm-row-title-row' },
              collapsible && h('button', {
                type: 'button',
                className: 'dsm-row-toggle',
                'aria-expanded': !collapsed,
                'aria-label': collapsed ? t('expand') : t('collapse'),
                onClick: (event) => { event.stopPropagation(); toggleSession(row.sessionId); },
              }, h(Caret, { collapsed })),
              h('div', { className: 'dsm-row-title', title: row.title || title }, title)),
            hasMeta && h('div', { className: 'dsm-row-meta' },
              originLabel && h('span', { className: 'dsm-badge dsm-badge-origin' }, originLabel),
              row.archived && h('span', { className: 'dsm-badge' }, t('badge.archived')),
              row.running && h('span', { className: 'dsm-badge dsm-badge-running' }, t('badge.running')),
              parentLabel && h('span', null, parentLabel)),
            row.descendantCount > 0 && h('div', { className: 'dsm-row-note' }, t('descendants', { count: row.descendantCount })),
            !row.deletable && h('div', { className: 'dsm-row-note' }, blockedHint)),
          hasActions && h('div', { className: 'dsm-row-buttons' },
            row.archived && h('button', {
              type: 'button',
              className: 'dsm-button',
              disabled: busy || !listReady,
              onClick: () => { void unarchiveRow(row); },
            }, t('unarchive')),
            row.deletable && h('button', {
              type: 'button',
              className: 'dsm-button dsm-button-danger',
              disabled: busy || !listReady,
              onClick: () => openDelete(row),
            }, t('delete'))));
      };

      const listBody = h(React.Fragment, null,
        h('div', { className: 'dsm-tabs', role: 'group', 'aria-label': t('tabsLabel') },
          h('button', {
            type: 'button',
            'aria-pressed': view === 'unarchived',
            className: 'dsm-tab',
            onClick: () => { setView('unarchived'); setNotice(null); },
          }, t('tab.unarchived'), h('span', { className: 'dsm-tab-count' }, unarchivedCount)),
          h('button', {
            type: 'button',
            'aria-pressed': view === 'archived',
            className: 'dsm-tab',
            onClick: () => { setView('archived'); setNotice(null); },
          }, t('tab.archived'), h('span', { className: 'dsm-tab-count' }, archivedCount))),
        h('div', {
          className: 'dsm-body',
          ref: bodyRef,
          role: 'region',
          'aria-label': view === 'unarchived' ? t('tab.unarchived') : t('tab.archived'),
        },
          noticeNode,
          !deleteSupported && h('div', { className: 'dsm-notice dsm-notice-warning' }, t('unsupportedBanner')),
          loading
            ? h('div', { className: 'dsm-empty', role: 'status' }, t('loading'))
            : loadError
              ? h('div', { className: 'dsm-empty', role: 'alert' },
                  h('div', null, t('loadErrorDetail', { message: loadError })),
                  h('div', { style: { marginTop: '10px' } },
                    h('button', { type: 'button', className: 'dsm-button', onClick: () => { void load(); } }, t('retry'))))
              : visibleGroups.length === 0
                ? h('div', { className: 'dsm-empty' }, view === 'unarchived' ? t('empty.unarchived') : t('empty.archived'))
                : visibleGroups.map((group) => h('div', { className: 'dsm-group', key: group.key },
                    h('button', {
                      type: 'button',
                      className: 'dsm-group-header',
                      'aria-expanded': !collapsedGroups.has(group.key),
                      onClick: () => toggleGroup(group.key),
                    },
                      h('span', { className: 'dsm-group-title' },
                        h(Caret, { collapsed: collapsedGroups.has(group.key) }),
                        h('span', { className: 'dsm-group-name' }, group.title)),
                      h('span', { className: 'dsm-group-count' }, group.total)),
                    !collapsedGroups.has(group.key) && h('div', { className: 'dsm-list' }, group.rows.map(({ row, depth }) => renderRow(row, depth)))))),
        h('div', { className: 'dsm-footer' },
          h('div', { className: 'dsm-footer-spacer' }),
          h('button', {
            type: 'button',
            className: 'dsm-button',
            disabled: busy,
            onClick: () => { if (!busy) store.close(); },
          }, t('close'))));

      return h('div', { className: 'dsm-root', role: 'presentation' },
        h('div', {
          className: 'dsm-mask',
          'aria-hidden': true,
          onClick: () => { if (!busy) store.close(); },
        }),
        h('div', {
          ref: dialogRef,
          className: 'dsm-dialog',
          role: 'dialog',
          'aria-modal': 'true',
          'aria-labelledby': 'dsm-dialog-title',
          tabIndex: -1,
        }, headerNode, listBody));
    }

    function createDeleteStore() {
      let pending = null;
      const listeners = new Set();
      const emit = () => {
        for (const listener of [...listeners]) {
          try { listener(); } catch (_error) { /* keep other subscribers alive */ }
        }
      };
      return {
        getSnapshot: () => pending,
        request(payload) {
          pending = payload;
          emit();
        },
        close() {
          if (pending === null) return;
          pending = null;
          emit();
        },
        subscribe(listener) {
          listeners.add(listener);
          return () => listeners.delete(listener);
        },
      };
    }

    function useDeletePending(store) {
      const [pending, setPending] = useState(store.getSnapshot);
      useEffect(() => store.subscribe(() => setPending(store.getSnapshot())), [store]);
      return pending;
    }

    function DeleteIcon() {
      return h('svg', {
        width: 14,
        height: 14,
        viewBox: '0 0 24 24',
        fill: 'none',
        'aria-hidden': true,
        style: { display: 'block' },
      },
        h('path', { d: 'M4.5 7h15M9.5 7V5.2a1.2 1.2 0 0 1 1.2-1.2h2.6a1.2 1.2 0 0 1 1.2 1.2V7', stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round', strokeLinejoin: 'round' }),
        h('path', { d: 'M6.7 7l.8 11.2a1.6 1.6 0 0 0 1.6 1.5h6a1.6 1.6 0 0 0 1.6-1.5L17.3 7', stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round', strokeLinejoin: 'round' }),
        h('path', { d: 'M10.2 10.8v5M13.8 10.8v5', stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round' }));
    }

    function DeleteSessionDialog(props) {
      const t = typeof props.t === 'function' ? props.t : (key) => key;
      const pending = useDeletePending(props.store);
      const isOpen = pending !== null;
      const dialogRef = useRef(null);
      const previousFocus = useRef(null);
      const [detail, setDetail] = useState(null);
      const [loading, setLoading] = useState(false);
      const [error, setError] = useState(null);
      const [busy, setBusy] = useState(false);
      const [notice, setNotice] = useState(null);

      const load = useCallback(async (sessionId) => {
        setLoading(true);
        setError(null);
        setDetail(null);
        try {
          const payload = await apiRequest('/sessions?sessionId=' + encodeURIComponent(sessionId));
          const row = Array.isArray(payload.sessions) ? payload.sessions[0] : null;
          if (!row) {
            setError('missing');
            return;
          }
          setDetail(row);
        } catch (loadError) {
          setError(loadError && loadError.message ? loadError.message : EN.loadError);
        } finally {
          setLoading(false);
        }
      }, []);

      useEffect(() => {
        if (pending === null) {
          setDetail(null);
          setError(null);
          setNotice(null);
          setBusy(false);
          return;
        }
        setNotice(null);
        void load(pending.sessionId);
      }, [pending, load]);

      useEffect(() => {
        if (!isOpen) return undefined;
        previousFocus.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
        const timer = window.setTimeout(() => {
          const dialog = dialogRef.current;
          if (!dialog) return;
          const initial = dialog.querySelector('[data-dsm-delete-autofocus]') || dialog;
          if (initial && typeof initial.focus === 'function') initial.focus();
        }, 0);
        return () => {
          window.clearTimeout(timer);
          const target = previousFocus.current;
          previousFocus.current = null;
          if (target && target.isConnected && typeof target.focus === 'function') {
            try { target.focus({ preventScroll: true }); } catch (_error) { /* ignore */ }
          }
        };
      }, [isOpen]);

      useEffect(() => {
        if (!isOpen) return undefined;
        const onKeyDown = (event) => {
          if (event.isComposing) return;
          if (event.key === 'Escape' && !event.defaultPrevented) {
            event.preventDefault();
            if (!busy) props.store.close();
            return;
          }
          if (event.key !== 'Tab') return;
          const dialog = dialogRef.current;
          if (!dialog) return;
          const foreground = [...document.querySelectorAll('[role="dialog"][aria-modal="true"]')].at(-1);
          if (foreground !== undefined && foreground !== dialog) return;
          const items = [...dialog.querySelectorAll('button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), a[href], [tabindex="0"]')]
            .filter((element) => !element.closest('[hidden], [inert]'));
          if (items.length === 0) {
            event.preventDefault();
            dialog.focus();
            return;
          }
          const first = items[0];
          const last = items[items.length - 1];
          if (!dialog.contains(document.activeElement)) {
            event.preventDefault();
            first.focus();
          } else if (event.shiftKey && document.activeElement === first) {
            event.preventDefault();
            last.focus();
          } else if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault();
            first.focus();
          }
        };
        document.addEventListener('keydown', onKeyDown, true);
        return () => document.removeEventListener('keydown', onKeyDown, true);
      }, [busy, isOpen, props.store]);

      const executeDelete = useCallback(async () => {
        if (!pending || busy || loading || error !== null || !detail || !detail.deletable) return;
        setBusy(true);
        setNotice(null);
        try {
          const payload = await apiRequest('/delete', {
            method: 'POST',
            body: JSON.stringify({ sessionIds: [pending.sessionId] }),
          });
          const result = Array.isArray(payload.results) ? payload.results[0] : null;
          if (result && result.error) {
            setNotice({ tone: 'error', key: 'deleteError', params: { message: localizedError(t, result.error) } });
            return;
          }
          const deletedCount = result && Array.isArray(result.deleted) ? result.deleted.length : 1;
          if (typeof props.onDeleted === 'function') props.onDeleted(deletedCount);
          if (typeof pending.onDone === 'function') pending.onDone(deletedCount);
          props.store.close();
        } catch (deleteError) {
          setNotice({ tone: 'error', key: 'deleteError', params: { message: localizedError(t, deleteError) } });
        } finally {
          setBusy(false);
        }
      }, [busy, detail, error, loading, pending, props, t]);

      if (!isOpen) return null;

      const row = detail;
      const blockedHint = row && !row.deletable
        ? row.blockedReason === 'creator' ? t('blocked.creator.hint') : t('blocked.unsupported.hint')
        : null;
      const title = (row && row.title) || pending.title || t('untitled');
      const canDelete = !busy && !loading && error === null && row !== null && row.deletable;
      const noticeNode = notice === null ? null : h('div', {
        className: 'dsm-notice dsm-notice-error',
        role: 'alert',
      }, t(notice.key, notice.params || {}));

      const headerNode = h('div', { className: 'dsm-header' },
        h('h2', { id: 'dsm-delete-title', className: 'dsm-title' }, t('delete.title')),
        h('button', {
          type: 'button',
          className: 'dsm-close',
          'aria-label': t('close'),
          disabled: busy,
          onClick: () => { if (!busy) props.store.close(); },
        }, '×'));

      const bodyNode = h('div', { className: 'dsm-confirm' },
        noticeNode,
        loading
          ? h('div', { className: 'dsm-empty', role: 'status' }, t('delete.loading'))
          : error !== null
            ? h('div', { className: 'dsm-empty', role: 'alert' }, error === 'missing' ? t('delete.missing') : t('loadErrorDetail', { message: error }))
            : row === null
              ? h('div', { className: 'dsm-empty' }, t('delete.missing'))
              : h(React.Fragment, null,
                  h('h3', { className: 'dsm-confirm-text' }, t('delete.confirmTitle', { title })),
                  h('div', { className: 'dsm-row-meta' },
                    row.origin && h('span', { className: 'dsm-badge dsm-badge-origin' },
                      row.origin === 'subagent' ? t('origin.subagent') : row.origin === 'side' ? t('origin.side') : row.origin),
                    row.archived && h('span', { className: 'dsm-badge' }, t('badge.archived')),
                    row.running && h('span', { className: 'dsm-badge dsm-badge-running' }, t('badge.running')),
                    h('span', null, row.workspaceTitle || t('ungrouped')),
                    row.parentSessionId && h('span', null, row.parentTitle ? t('parent', { name: row.parentTitle }) : t('parentMissing'))),
                  row.descendantCount > 0 && h('p', { className: 'dsm-confirm-note' }, t('confirm.descendants', { count: row.descendantCount })),
                  row.running && h('p', { className: 'dsm-confirm-note dsm-warning' }, t('confirm.running', { count: 1 })),
                  blockedHint && h('p', { className: 'dsm-confirm-note dsm-warning' }, blockedHint),
                  h('p', { className: 'dsm-confirm-note' }, t('confirm.irreversible'))));

      const footerNode = h('div', { className: 'dsm-footer' },
        h('button', {
          type: 'button',
          className: 'dsm-button',
          disabled: busy,
          'data-dsm-delete-autofocus': '',
          onClick: () => { if (!busy) props.store.close(); },
        }, t('cancel')),
        h('div', { className: 'dsm-footer-spacer' }),
        h('button', {
          type: 'button',
          className: 'dsm-button dsm-button-danger',
          disabled: !canDelete,
          onClick: () => { void executeDelete(); },
        }, busy ? t('deleting') : t('confirm.delete')));

      return h('div', { className: 'dsm-root', role: 'presentation' },
        h('div', {
          className: 'dsm-mask',
          'aria-hidden': true,
          onClick: () => { if (!busy) props.store.close(); },
        }),
        h('div', {
          ref: dialogRef,
          className: 'dsm-dialog dsm-dialog-narrow',
          role: 'dialog',
          'aria-modal': 'true',
          'aria-labelledby': 'dsm-delete-title',
          tabIndex: -1,
        }, headerNode, bodyNode, footerNode));
    }

    return {
      inject: ['slots', 'locale', 'contextMenus', 'workspaces'],
      apply(ctx) {
        ctx.effect(() => ctx.locale.register(NS, { en: EN, zh: ZH }), 'session-manager: dictionaries');
        const style = document.createElement('style');
        style.setAttribute('data-session-manager', '');
        style.textContent = CSS;
        document.head.appendChild(style);
        ctx.effect(() => () => style.remove(), 'session-manager: styles');
        const t = ctx.locale.bind(NS);
        const store = createPanelStore();
        const deleteStore = createDeleteStore();
        ctx.effect(() => () => store.close(), 'session-manager: close panel');
        ctx.effect(() => () => deleteStore.close(), 'session-manager: close delete dialog');
        ctx.slots.inject('sidebar.workspaces.header.action', () => ctx.slots.register({
          name: 'sidebar.workspaces.header.action',
          id: 'session-manager.open',
          order: 120,
          locale: NS,
          inject: () => ({ store }),
        }, HeaderAction));
        ctx.slots.inject('shell.overlay', () => ctx.slots.register({
          name: 'shell.overlay',
          id: 'session-manager.dialog',
          order: 60,
          locale: NS,
          inject: () => ({
            store,
            unarchiveSession: (sessionId) => ctx.workspaces.unarchiveSession(sessionId),
            requestDeleteSession: (payload) => deleteStore.request(payload),
          }),
        }, ManagerDialog));
        ctx.slots.inject('contextMenu.icon', () => ctx.slots.register({
          name: 'contextMenu.icon',
          key: 'session-manager.delete',
        }, DeleteIcon));
        ctx.slots.inject('shell.overlay', () => ctx.slots.register({
          name: 'shell.overlay',
          id: 'session-manager.delete-dialog',
          order: 61,
          locale: NS,
          inject: () => ({
            store: deleteStore,
            onDeleted: (count) => {
              try { ctx.contextMenus.notify(t('deleted', { count }), true); } catch (_error) { /* toast is optional */ }
            },
          }),
        }, DeleteSessionDialog));
        ctx.effect(() => ctx.contextMenus.register({
          id: 'session-manager.delete',
          target: 'session',
          order: 700,
          observe: () => [ctx.locale],
          resolve: (target) => [{
            id: 'delete',
            label: t('menu.deleteSession'),
            icon: { key: 'session-manager.delete' },
            danger: true,
            separatorBefore: true,
            afterContent: true,
            run: () => { deleteStore.request({ sessionId: target.sessionId, title: target.displayTitle }) },
          }],
        }), 'session-manager: delete menu');
      },
    };
  },
});
