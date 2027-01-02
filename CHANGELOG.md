# @kakoyo/dsh-session-manager

## 2.0.0

### Major Changes

- 8a825f3: Require DSH 0.4.1-alpha.2 or later. DSH 0.4.1-alpha.2 added native permanent session deletion with its own session-menu entry, confirmation dialog, toast, and execution flow; the plugin's own "Delete session" context-menu item, custom delete confirmation dialog, Host delete endpoint, and duplicate `api-session/removed` bridge duplicated and could conflict with that native behavior, so they were removed. Delete buttons in the session manager list now open DSH's native delete confirmation and deletion flow, and the list refreshes from native `api-session/removed` notifications. Workspace group headers, session counts, and the grouping hierarchy were also made more prominent when groups are collapsed or expanded.

## 1.3.0

### Minor Changes

- 33f974c: Make workspace groups and parent sessions collapsible, hide blank sessions that never started a turn, remove delete buttons from sessions that cannot be deleted on their own, and keep the list scroll position across delete reloads.

## 1.2.0

### Minor Changes

- aade49a: Group sessions by Workspace in the session manager, rename the tabs to Sessions and Archived sessions, and replace the full delete confirmation view with a concise confirmation modal.

## 1.1.1

### Patch Changes

- f76db71: Remove the explanatory subtitle from the session manager dialog header and refresh the screenshots.

## 1.1.0

### Minor Changes

- c89736c: Fix deleted sessions remaining as stale ungrouped rows by announcing removals to the client. Replace the hidden-session list with unarchived and archived session lists whose hidden subagent and side-conversation sessions are nested under their parent. Use the delegated task label (or first task message) as the title for untitled hidden sessions.

## 1.0.0

- Initial release: Workspace session manager, archived session unarchive, and per-session delete action.
