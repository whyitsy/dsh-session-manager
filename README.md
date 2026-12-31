# DSH Session Manager

A [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness) plugin (`dsh-plugin`) for reviewing hidden and archived sessions from the sidebar.

English | [简体中文](README.zh.md)

## Screenshots

### Session manager

![Session manager](docs/screenshots/session-manager-zh.png)

### Archived sessions: unarchive or delete

![Archived sessions](docs/screenshots/session-manager-archived-zh.png)

### Delete session from the session menu

![Delete session menu](docs/screenshots/session-delete-menu-zh.png)

### Delete confirmation

![Delete confirmation](docs/screenshots/session-delete-dialog-zh.png)

## Features

- Adds a **Session manager** button to the Workspace header.
- **Sessions** and **Archived sessions** tabs list sessions grouped by Workspace. Workspace groups and parent sessions can be collapsed or expanded, with hidden subagent and side-conversation sessions nested under their parent session.
- Untitled hidden subagent sessions show their delegated task label as the title.
- Archived rows offer **Unarchive**; deletable rows offer **Delete**.
- Subagent rows that cannot be deleted on their own show the reason instead of a delete button.
- Blank sessions with no started turn are hidden from the list, matching the sidebar.
- Every session action menu gains **Delete session** with a short confirmation dialog.
- Deletion is permanent, stops running work first, and removes the session's subagent and side-conversation descendants. Sessions that cannot be deleted explain why.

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

- DeepSeek Harness `^0.4.1-alpha.1`

## License

MIT
