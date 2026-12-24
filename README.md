# DSH Context Studio

**为不同 Agent 模式赋予不同的提示词。**

**Original Author:** [H1a3x](https://github.com/H1a3x)  
**Current Maintainer:** [379385796-sys](https://github.com/379385796-sys)

[![版本 0.2.0](https://img.shields.io/badge/version-0.2.0-4D6BFE)](https://github.com/379385796-sys/dsh-prompt-inject/releases/tag/v0.2.0)
![Windows x64](https://img.shields.io/badge/platform-Windows_x64-697586)
![DSH Desktop 0.3.0-rc.4](https://img.shields.io/badge/DSH_Desktop-0.3.0--rc.4-697586)
[![MIT License](https://img.shields.io/badge/license-MIT-697586)](LICENSE)

[下载与安装](#下载与安装) · [快速上手](#快速上手) · [文档与支持](#文档与支持) · [English](README.en.md)

DSH Context Studio 是面向 DSH（DeepSeek Harness）Desktop 的上下文管理插件，包含 Prompt Inject 与 Cognitive State Transfer（CST）两项核心能力。

Prompt Inject 让你维护一个命名的模板库，设置全局默认模板，按工作区覆盖，并为每个 Agent 模式直接选择跟随默认、不注入或指定模板。下拉选择自动保存，Agent 模式列表随宿主注册信息动态同步，并提供预览与诊断。

本项目是 [H1a3x/dsh-prompt-inject](https://github.com/H1a3x/dsh-prompt-inject) 的独立维护适配版，保留原作者版权与 MIT 许可，**不是上游官方发行**。来源、署名与本地修改记录见[上游与适配记录](docs/UPSTREAM.md)。

## 0.2.0 新增：CST 会话状态迁移

CST 在同一个插件内新增，不替代原有 Prompt Inject 功能：Prompt Inject 主动设定当前思考条件，CST 从源 Session 当前有效消息面确定性提取原生消息模板，并在新 Session 初始化时一次性恢复。

- **统一设置入口**：设置中只有一个 **DSH Context Studio** 入口，内含「Prompt Inject」与「CST」两个标签页；产品入口使用原创单星芒图标，CST 标签与会话右键提取使用原创双星芒图标。
- **会话标签右键菜单「提取 CST」**：与「复制 Session ID」相邻，一键提取并保存到 CST 模板库；默认以源 Session 名称命名，冲突时自动追加序号；不修改源 Session。
- **确定性提取**：纯代码保留 User、Assistant Text、Reasoning 及原生压缩摘要（`compact-checkpoint`）与顺序；剥离 Tool Call、Tool Result、System、Developer、Runtime Context、执行/审批/调度状态及 provider 重放元数据；不调用模型、不依赖第三方上下文管理插件。
- **CST 设置区**：同一设置入口中的 CST 标签页，提供模板管理（预览、重命名、删除、导入导出）、默认模板（默认不恢复）与 Agent Preset 绑定；CST 不使用工作区覆盖。
- **原生一次性恢复**：新会话创建时先由目标装配自身系统提示、Prompt Inject、工具与运行环境，再按原生角色与顺序恢复模板消息；不每轮重复注入。详见[工程报告](0.2.0-Coding-Report.md)。

## 核心功能

- **命名提示词模板库**：添加、编辑、删除和预览模板；模板名称唯一，创建后作为引用键不可修改。
- **全局默认模板**：选择一份全局默认模板，或选择「不注入」作为默认；新建模板不会自动选中。
- **按工作区覆盖（Prompt Inject）**：每个工作区可跟随全局、不注入或指定模板，设置保留在折叠的高级区域中。
- **逐 Agent 模式分配**：每个 Agent 模式可直接选择跟随默认、不注入或某个指定模板；模式列表来自宿主当前注册信息，默认继承关系清晰可见。
- **自动保存与冲突保护**：模式下拉选择后自动保存，界面显示保存中、已保存或错误；保存冲突时保留草稿，刷新并重新检查后再保存。
- **动态预设识别**：打开设置、重连、刷新以及收到宿主预设设置更新通知时同步 Agent 模式列表；暂时不可用的模式不显示为可选模式，但已保存的映射会保留。
- **预览与诊断**：在高级区域选择工作区与 Agent Preset，查看预计模板、命中来源、解析状态和正文；预览仅用于当前页面，不保存配置、不发送模型请求。

## 模板如何生效

优先级从高到低：

1. **Agent 模式显式选择**：指定模板或「不注入」优先于工作区和全局默认。
2. **工作区覆盖**：模式选择「跟随默认」时，先使用工作区覆盖（指定模板或不注入）。
3. **全局默认**：没有工作区覆盖时，使用全局默认模板或「不注入」。

以下为示例配置，模板名称与正文均为举例，**不是插件内置模板**：

| 配置位置 | 示例选择 | 效果 |
| --- | --- | --- |
| 模板库 | 「简洁回答」「代码审查」 | 用户自行创建的命名模板 |
| 全局默认模板 | 简洁回答 | 未覆盖的工作区、跟随默认的模式使用它 |
| 工作区 `D:\work\review` | 代码审查 | 该工作区覆盖全局默认 |
| Agent 模式「标准模式」 | 跟随默认 · 简洁回答 | 继承工作区设置；没有覆盖时使用全局默认 |
| Agent 模式「PTC 模式」 | 代码审查 | 显式指定，优先于工作区与全局默认 |
| Agent 模式「角色推演」 | 不注入 | 该模式不追加模板，优先于工作区与全局默认 |

删除模板时，全局选择会被清空；指向它的工作区覆盖会变为「不注入」；显式引用它的 Agent 模式会保留为未解析状态并停止注入，不会回退到其他模板。

模板与选择规则在**下一次模型请求组装时**生效；面板预览只表示预计结果，是否实际注入应以最终组装的提示词或实际请求为准。宿主的 **complete persona** 可排除本插件的提示段，不能保证任意 Agent 预设都会被注入。

## 界面截图

<img src="assets/preview-light.png" width="680" alt="DSH Prompt Inject 设置页：默认模板与 Agent 模式模板分配（真实界面）">

真实界面截图来自 DSH Desktop **0.2.2-rc.1** 时期的历史 Web 设置页（隔离合成模板）；本次 0.3.0-rc.4 适配未重新截图。图中「global」等名称仅用于演示，不是内置模板。更多截图：[模板管理与默认模板（历史 RC5）](assets/settings-zh.png) · [逐 Agent 模式选择（历史 RC5）](assets/settings-zh-modes.png) · [插件管理器卡片](assets/manager-zh.png)

## 下载与安装

当前版本 **0.2.0**，面向 **Windows x64** 的 DSH Desktop，目标宿主为 **DSH Desktop 0.3.0-rc.4**（上游 tag `dsh-v0.3.0-rc.4`；公开 npm 宿主包 `@deepseek-ai/dsh@0.3.0-rc.4`；完整宿主包身份见[兼容记录](docs/COMPATIBILITY.md)）。`engines.dsh` 仅声明精确版本 `0.3.0-rc.4`，需要 Node.js `^24.22.3 || >=26.13.1`。旧 0.2.x 宿主声明已移除，其历史记录保留在兼容文档中但本轮未复测；其他平台未验证。

从 [v0.2.0 Release](https://github.com/379385796-sys/dsh-prompt-inject/releases/tag/v0.2.0) 下载：

| 下载 | 用途 |
| --- | --- |
| [dsh-prompt-inject-0.2.0.tgz](https://github.com/379385796-sys/dsh-prompt-inject/releases/download/v0.2.0/dsh-prompt-inject-0.2.0.tgz) | 插件安装包 |
| [dsh-prompt-inject-0.2.0.tgz.sha256](https://github.com/379385796-sys/dsh-prompt-inject/releases/download/v0.2.0/dsh-prompt-inject-0.2.0.tgz.sha256) | 校验安装包 |

1. 用 PowerShell 计算安装包的 SHA-256，并与 `.sha256` 文件中的值比对：

   ```powershell
   Get-FileHash -Algorithm SHA256 -LiteralPath '<tgz完整路径>'
   ```

2. 在 DSH 的插件管理器中安装本地 tgz；若已配置 DSH CLI，也可以执行：

   ```text
   dsh plugin --profile <你的Profile> add <tgz完整路径>
   ```

3. 重启 DSH，确认包名为 `dsh-prompt-inject`、配置入口 ID 为 `prompt-inject`、版本为 `0.2.0`。

请从本仓库 Release 下载并核对校验值，不要把 Source code ZIP 当作安装包；不要为绕过版本检查而手动修改宿主依赖。升级前请先备份模板；模板管理所需的宿主接口由宿主提供，不依赖其他 DSH 插件。

**版本说明（v0.2.0）：** 产品显示名改为 **DSH Context Studio**，保留包名、插件 ID、配置命名空间及原有模板。新增的 CST 将源会话当前有效消息面中的原生 User、Assistant Text/Reasoning 与压缩摘要做成模板，在符合条件的新会话中一次性恢复；工具调用、工具结果、运行时上下文与执行状态不随模板迁移。该版本验证的是确定性提取与原生恢复，不保证思考连续性或认知状态迁移。理论研究报告指出的历史污染边界仍然适用：大量原文不等于成熟方法论。完整变更见 [CHANGELOG](CHANGELOG.md) 与 [v0.2.0 发行说明](RELEASE_NOTES.md)。

## 快速上手

1. 打开 **设置 → DSH Context Studio**，在「Prompt Inject」标签页中配置提示词模板；CST 模板与恢复规则在「CST」标签页中配置。
2. 在「模板管理」点击「添加模板」，填写模板名称与提示词正文并点击「保存」。例如创建名为「简洁回答」的模板，正文写「回答时先给结论，再列必要依据。」
3. 在「默认模板」中选择刚创建的模板，或选择「不注入」。
4. 在「Agent 模式与提示词」中为每个 Agent 模式选择跟随默认、指定模板或「不注入」；下拉选择会自动保存。需要工作区例外时，在页面下方高级区域的「按工作区覆盖」中设置。
5. 展开「预览与诊断」，选择工作区与 Agent Preset，检查预计模板、命中来源、状态与正文。预览不会保存配置，也不会发送请求。
6. 发送下一次模型请求；最终是否注入以最终组装的提示词或实际请求为准。

## 使用边界与隐私

- **模板明文保存**：模板与选择保存在 Profile 配置中，会随系统提示进入模型请求与会话历史，fork 和备份也可能包含。请勿存放 API Key、密码或其他凭据。
- **不撤回既有内容**：切换模板或选择「不注入」只影响后续模型请求组装，不会撤回已接受的请求、已有历史、摘要或压缩前缀。
- **模板失效不回退**：显式指定的模板不存在、名称为空、重复或配置无效时，停止注入并显示未解析状态与诊断，不会回退到其他模板。
- **保存冲突**：配置已被其他窗口或操作更新时，保存会被拒绝并保留草稿；请刷新配置、检查最新状态后再保存，不要用旧页面反复覆盖。
- **工作区匹配不是权限隔离**：匹配会去掉末尾分隔符，但保留路径大小写与内部分隔符差异，请以面板列出的工作区路径为准。
- **不保证所有预设都会注入**：宿主的 complete persona 可排除本插件的提示段；预览只是预计结果，最终提示词由宿主组装决定。历史 Agent Preset 解析、旧配置迁移等实现细节见[兼容记录](docs/COMPATIBILITY.md)、[逐 Agent 模板选择与迁移](docs/PRESET-EXCLUSION.md)与[上游与适配记录](docs/UPSTREAM.md)。

## 常见问题

**创建并保存了模板，为什么没有生效？** 检查「默认模板」、工作区覆盖与 Agent 模式选择，确认没有选择「不注入」或引用了失效模板；同时确认宿主没有通过 complete persona 排除本插件的提示段。保存只影响下一次模型请求组装。

**为什么相似的工作区路径没有共用覆盖？** 工作区匹配会去掉末尾分隔符并保留根路径语义，但不会统一路径大小写或内部分隔符形式；请使用面板列出的工作区路径。这不是权限隔离机制。

**删除选中的模板会怎样？** 全局默认选择会被清空；指向它的工作区覆盖会变为「不注入」；显式指定该模板的 Agent 模式会保留未解析引用并停止注入，不会静默改用其他模板。需要时请重新创建同名模板或改选其他模板。

**保存冲突怎么办？** 保留当前草稿，刷新配置并检查最新状态后再保存；不要用旧页面反复覆盖。

**如何卸载？** 先备份需要的模板，再使用插件管理器或 `dsh plugin --profile <你的Profile> remove dsh-prompt-inject`。卸载不会撤回模型已收到的内容，也不保证删除保留的配置或历史。

## 文档与支持

- **使用与技术文档**：[兼容性与验证记录](docs/COMPATIBILITY.md) · [上游来源与本地适配](docs/UPSTREAM.md) · [逐 Agent 模板选择与迁移](docs/PRESET-EXCLUSION.md) · [更新记录](CHANGELOG.md) · [v0.2.0 发行说明](RELEASE_NOTES.md)
- **开发**：仓库直接分发 `lib/` JavaScript，无需构建 UI。修改 `lib/selection.js` 后请运行 `node scripts/sync-client-resolver.mjs` 同步浏览器副本，再执行 `npm run check` 检查语法并运行现有合成回归（不访问个人 Profile）。开发需要 Node.js `^24.22.3 || >=26.13.1`，精确 peer 声明见 [package.json](package.json)。
- **问题与反馈**：[提交 Issue](https://github.com/379385796-sys/dsh-prompt-inject/issues)

采用 [MIT License](LICENSE)。Original Author: [H1a3x](https://github.com/H1a3x)；Current Maintainer: [379385796-sys](https://github.com/379385796-sys)。本项目是基于 [H1a3x/dsh-prompt-inject](https://github.com/H1a3x/dsh-prompt-inject) 的独立维护适配版，不是上游官方发行；维护贡献与依赖署名见[第三方声明](THIRD_PARTY_NOTICES.md)。
