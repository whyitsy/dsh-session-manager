---
"@kakoyo/dsh-session-manager": major
---

Require DSH 0.4.1-alpha.2 or later. DSH 0.4.1-alpha.2 added native permanent session deletion with its own session-menu entry, confirmation dialog, toast, and execution flow; the plugin's own "Delete session" context-menu item, custom delete confirmation dialog, Host delete endpoint, and duplicate `api-session/removed` bridge duplicated and could conflict with that native behavior, so they were removed. Delete buttons in the session manager list now open DSH's native delete confirmation and deletion flow, and the list refreshes from native `api-session/removed` notifications. Workspace group headers, session counts, and the grouping hierarchy were also made more prominent when groups are collapsed or expanded.
