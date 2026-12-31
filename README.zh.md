# DSH 会话管理

一个 [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness) 插件（`dsh-plugin`），用于在侧栏查看和清理隐藏会话与已归档会话。

[English](README.md) | 简体中文

## 界面截图

### 会话管理

![会话管理](docs/screenshots/session-manager-zh.png)

### 已归档会话：取消归档或删除

![已归档会话](docs/screenshots/session-manager-archived-zh.png)

### 从会话菜单删除会话

![删除会话菜单](docs/screenshots/session-delete-menu-zh.png)

### 删除确认

![删除确认](docs/screenshots/session-delete-dialog-zh.png)

## 功能

- 在工作区标题栏添加 **会话管理** 按钮。
- **会话** 与 **已归档会话** 页签按工作区分组列出会话；工作区分组和父会话均可折叠/展开，隐藏的子代理会话和侧会话嵌套在对应父会话下面。
- 未命名的子代理隐藏会话会以委派任务名称作为标题。
- 已归档会话行提供 **取消归档**；可删除的会话行提供 **删除**。
- 不可单独删除的子代理会话不再显示删除按钮，只显示原因。
- 未开始任何回合的空白会话不会出现在列表中，与侧栏保持一致。
- 每个会话的操作菜单增加 **删除会话**，点击后显示简洁的二次确认框。
- 删除为永久操作，会先停止运行中的工作，并一并移除其子代理/侧会话后代；不可删除的会话会说明原因。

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

- DeepSeek Harness `^0.4.1-alpha.1`

## 许可证

MIT
