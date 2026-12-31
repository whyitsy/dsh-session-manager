# @kakoyo/dsh-session-manager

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
