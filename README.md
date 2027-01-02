# DSH Session Manager

A [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness) plugin (`dsh-plugin`) for reviewing hidden and archived sessions from the sidebar and unarchiving them.

English | [简体中文](README.zh.md)

## Screenshots

### Session manager

![Session manager](docs/screenshots/session-manager-zh.png)

### Archived sessions: unarchive or delete

![Archived sessions](docs/screenshots/session-manager-archived-zh.png)

## Features

- Adds a **Session manager** button to the Workspace header.
- **Sessions** and **Archived sessions** tabs list sessions grouped by Workspace. Group headers show the session count and remain clearly visible when collapsed; workspace groups and parent sessions can be collapsed or expanded, with hidden subagent and side-conversation sessions nested under their parent session.
- Untitled hidden subagent sessions show their delegated task label as the title.
- Archived rows offer **Unarchive**; deletable rows offer **Delete**, which opens DSH's native delete confirmation and runs the native deletion flow.
- Subagent rows that cannot be deleted on their own show the reason instead of a delete button.
- Blank sessions with no started turn are hidden from the list, matching the sidebar.
- Deletion is permanent, stops running work first, and removes the session's subagent and side-conversation descendants. Sessions that cannot be deleted explain why.

## Compatibility with native DSH deletion

DSH `0.4.1-alpha.2` adds native permanent session deletion (session menu → **Delete**, plus side-conversation deletion) with its own confirmation dialog, toast, and execution flow. This plugin previously added a duplicate **Delete session** item to the session menu, a custom confirmation dialog, a Host delete route, and an `api-session/removed` bridge.

Because those plugin-side pieces duplicated the new native behavior and could conflict with it, they were **removed** in this version:

- The plugin no longer registers a session-menu delete item and no longer ships its own delete confirmation dialog or Host delete endpoint.
- Delete buttons in the session manager list delegate to DSH's native delete confirmation and deletion flow. The list refreshes from DSH's native `api-session/removed` notifications.
- The plugin now requires DeepSeek Harness `^0.4.1-alpha.2`.

## Install

From DSH Web: open **Plugins → Add plugin** and enter the npm package name:

```text
@kakoyo/dsh-session-manager
```

Or from the CLI:

```bash
dsh plugin --profile web add @kakoyo/dsh-session-manager
```

Make sure **Session manager** is enabled in **Plugins**, then refresh the browser page. Installing from npm lets DSH check for newer versions in the Plugins page.

The GitHub source is also supported, but its updates are manual:

```text
github:whyitsy/dsh-session-manager
```

Local development:

```bash
git clone https://github.com/whyitsy/dsh-session-manager.git
dsh plugin --profile web add link:./dsh-session-manager
```

## Requirements

- DeepSeek Harness `^0.4.1-alpha.2`

## License

MIT
