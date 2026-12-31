---
"@kakoyo/dsh-session-manager": minor
---

Fix deleted sessions remaining as stale ungrouped rows by announcing removals to the client. Replace the hidden-session list with unarchived and archived session lists whose hidden subagent and side-conversation sessions are nested under their parent. Use the delegated task label (or first task message) as the title for untitled hidden sessions.
