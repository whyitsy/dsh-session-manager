# DSH 会话管理

一个 [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness) 插件（`dsh-plugin`），用于在侧栏集中查看隐藏会话与已归档会话，并支持取消归档。

[English](README.md) | 简体中文

## 界面截图

### 会话管理

![会话管理](docs/screenshots/session-manager-zh.png)

### 已归档会话：取消归档或删除

![已归档会话](docs/screenshots/session-manager-archived-zh.png)

## 功能

- 在工作区标题栏添加 **会话管理** 按钮。
- **会话** 与 **已归档会话** 页签按工作区分组列出会话；分组标题显示会话数量，折叠后仍清晰可见；工作区分组和父会话均可折叠/展开，隐藏的子代理会话和侧会话嵌套在对应父会话下面。
- 未命名的子代理隐藏会话会以委派任务名称作为标题。
- 已归档会话行提供 **取消归档**；可删除的会话行提供 **删除**，点击后打开 DSH 原生的删除确认框并执行原生删除流程。
- 不可单独删除的子代理会话不再显示删除按钮，只显示原因。
- 未开始任何回合的空白会话不会出现在列表中，与侧栏保持一致。
- 删除为永久操作，会先停止运行中的工作，并一并移除其子代理/侧会话后代；不可删除的会话会说明原因。

## 与 DSH 原生删除的关系

DSH `0.4.1-alpha.2` 新增了原生的会话永久删除功能（会话菜单 → **删除**，以及侧边对话删除），带有自己的确认框、提示和执行流程。本插件此前在会话菜单中额外添加了 **删除会话** 项、自定义删除确认框、Host 删除接口以及 `api-session/removed` 事件桥接。

由于这些插件侧实现与 DSH 0.4.1-alpha.2 新增的原生功能行为重复，并可能产生冲突，本版本已将其**移除**：

- 插件不再注册会话菜单删除项，也不再提供自带的删除确认框和 Host 删除接口。
- 会话管理列表中的“删除”按钮改为调用 DSH 原生的删除确认与删除流程；列表通过 DSH 原生的 `api-session/removed` 通知刷新。
- 插件现在要求 DeepSeek Harness `^0.4.1-alpha.2`。

## 安装

在 DSH Web 中打开 **插件 → 添加插件**，输入 npm 包名：

```text
@kakoyo/dsh-session-manager
```

或使用 CLI：

```bash
dsh plugin --profile web add @kakoyo/dsh-session-manager
```

确认 **插件** 页面中的 **会话管理** 已启用，然后刷新浏览器页面。通过 npm 安装后，DSH 可以在插件页检查新版本。

也支持从 GitHub 源码安装，但更新需要手动进行：

```text
github:whyitsy/dsh-session-manager
```

本地开发：

```bash
git clone https://github.com/whyitsy/dsh-session-manager.git
dsh plugin --profile web add link:./dsh-session-manager
```

## 环境要求

- DeepSeek Harness `^0.4.1-alpha.2`

## 许可证

MIT
