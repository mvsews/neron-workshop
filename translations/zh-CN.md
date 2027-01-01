# Neron Workshop

[回复模板 · Open WebUI / NeronOS](../responses/README.md) (EN)

[English](../README.md) · [Русский](ru.md) · [Español](es.md) · [Português (Brasil)](pt-BR.md) · [Français](fr.md) · [Deutsch](de.md) · **简体中文** · [日本語](ja.md)

把 Neron Home 变成篮球场，和吉祥物一起收集星星，或在锻炼时记录动作次数。每个预设都会打开一个临时桌面副本，拥有独立的背景和小组件。结束场景后，你就能回到原来的桌面，布局和内容都保持不变。

[小组件](../widgets/) · [场景](../scenes/) · [吉祥物](../mascots/)

## 试用预设

在兼容的 NeronOS 手机上，打开 **Home → 菜单 → Preset library**。四个内置预设都可以离线使用。

| 预设 | ID | 试一试 |
| --- | --- | --- |
| 篮球 | `basketball` | 投篮，或把球传给吉祥物。 |
| 收集星星 | `stargazer` | 点按不同的星星，看看各自的计数如何变化。 |
| 夜间桌面 | `dashboard` | 一眼查看日期、时间和剩余电量。 |
| 训练伙伴 | `training` | 每完成一次动作，点一下加号。 |

想保留自己的设置？请**在场景运行期间**重新打开预设库并保存副本。副本包含小组件的当前状态，只保存在手机上。点按 **End scenario** 即可返回原来的桌面。Home 从 `main` 分支的同一次提交读取[索引和分页](../catalog/v2/)，不会上传你的场景。

## 分享预设

1. 将[示例](../presets/)复制到 `presets/<id>.json`，使用虚构数据并运行 `node catalog-v2.mjs`。
2. 在仓库根目录运行 `node --test catalog.test.mjs`（需要 Node.js 22 或更高版本，无需安装依赖）。逐一测试小组件，结束场景后确认原来的桌面没有变化。
3. 提交拉取请求（Pull Request），注明测试步骤、作者及使用条款。通过审核并合并后，预设就会加入目录。详见[贡献指南](../CONTRIBUTING.md)（英语）。

缺少某项功能？请先[搜索已有的议题](https://github.com/mvsews/neron-workshop/issues)，再[提交功能请求](https://github.com/mvsews/neron-workshop/issues/new?template=capability-gap.yml)。表单为英语，请说明你的目标、缺少的功能以及如何验证结果。**议题是公开的。** 请勿在其中发布个人信息、密钥等机密信息或漏洞报告。

## 智能体与资源

格式 2 支持文本小组件、一个篮球和一个篮筐。预设不能执行代码，也不会继承智能体的权限。详见 [neron-agent 协议](../AGENT.md)（英语）。系统会自动提交符合条件的匿名模板供审核。

吉祥物模型、可执行的小组件和需要授权的 MVSE 资源不属于格式 2。仓库公开并不意味着你有权复用第三方资源。
