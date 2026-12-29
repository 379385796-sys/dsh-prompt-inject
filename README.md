<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset=".github/brand/brand/logo-dark.svg">
    <img src=".github/brand/brand/logo-light.svg" alt="DSH Prompt Inject" width="240">
  </picture>
</p>

<p align="center">
  <a href="https://github.com/379385796-sys/dsh-prompt-inject/releases/tag/v1.1.10"><img src=".github/brand/badges/version.svg" alt="version 1.1.10" width="114"></a>
  <a href="docs/COMPATIBILITY.md"><img src=".github/brand/badges/host.svg" alt="host DSH 0.4.0-rc.1" width="166"></a>
  <a href="https://github.com/H1a3x/dsh-prompt-inject"><img src=".github/brand/badges/upstream.svg" alt="original author H1a3x" width="130"></a>
  <a href="LICENSE"><img src=".github/brand/badges/license.svg" alt="license MIT" width="106"></a>
</p>

[模板如何生效](#模板如何生效) · [Agent 模式](#agent-模式与提示词) · [真实界面](#真实界面) · [安装](#安装) · [第一次使用](#第一次使用) · [预览与请求边界](#预览与请求边界) · [来源与署名](#来源署名与许可) · [常见问题](#常见问题) · [开发与兼容验证](#开发与兼容验证) · [English](README.en.md) · [下载 v1.1.10](https://github.com/379385796-sys/dsh-prompt-inject/releases/tag/v1.1.10) · [兼容记录](docs/COMPATIBILITY.md)

# 系统提示词注入 · DSH Prompt Inject

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark) and (max-width: 640px)" srcset=".github/brand/brand/hero-zh-mobile-dark.svg">
    <source media="(prefers-color-scheme: dark)" srcset=".github/brand/brand/hero-zh-dark.svg">
    <source media="(max-width: 640px)" srcset=".github/brand/brand/hero-zh-mobile-light.svg">
    <img src=".github/brand/brand/hero-zh-light.svg" alt="DSH Prompt Inject 品牌横幅：全局默认模板与按 Agent 模式选择的路由及 order 50 注入边界" width="100%">
  </picture>
</p>

### 命名模板 · 全局默认 · 按模式精准注入

管理命名 System Prompt 模板，选择一份全局默认模板，并为每种 Agent 模式直接选择跟随默认、不注入或指定模板；支持动态预设识别与自动保存。

> [!NOTE]
> **Original Author:** [H1a3x](https://github.com/H1a3x) · **Copyright (c) 2026 H1a3x** · [MIT License](LICENSE)
> **Current Maintainer:** [379385796-sys](https://github.com/379385796-sys)
> 本仓库是 [H1a3x/dsh-prompt-inject](https://github.com/H1a3x/dsh-prompt-inject) 的**维护适配版**，保留原作者版权与 MIT 许可原文，**不是上游官方发行**。来源与修改见 [UPSTREAM](docs/UPSTREAM.md)。

**当前版本 1.1.10（宿主兼容性与原生适配）：** 本版仅适配 Windows x64 **DSH Desktop 0.4.0-rc.1**，`engines.dsh` 为精确 `0.4.0-rc.1`。相对 0.1.9 只做宿主 0.4.0-rc.1 必需的最小改动：宿主提示词变量改为读取 0.4.0 提供的 `context.session`；客户端把 `remote.agentPresets` 换成 0.4.0 关联服务键 `remote:agentPresets`。模板、全局默认模板、按 Agent 模式选择、预览诊断、配置格式与界面不变。0.1.9 及更早版本的说明与验收历史保留在 [CHANGELOG](CHANGELOG.md) 与[兼容记录](docs/COMPATIBILITY.md)。


<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset=".github/brand/brand/divider-dark.svg">
    <img src=".github/brand/brand/divider-light.svg" alt="" width="100%">
  </picture>
</p>

## 模板如何生效

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark) and (max-width: 640px)" srcset=".github/brand/diagrams/precedence-zh-mobile-dark.svg">
    <source media="(prefers-color-scheme: dark)" srcset=".github/brand/diagrams/precedence-zh-dark.svg">
    <source media="(max-width: 640px)" srcset=".github/brand/diagrams/precedence-zh-mobile-light.svg">
    <img src=".github/brand/diagrams/precedence-zh-light.svg" alt="模板选择与优先级：Agent 模式显式选择优先，跟随默认时继承全局默认模板" width="100%">
  </picture>
</p>

- 添加、编辑、删除和预览命名模板。
- 选择一份全局默认模板，或选择"不注入"。创建模板本身不会自动选中它。
- 每个 Agent 模式可直接分配模板，模式名来自宿主注册信息和官方本地化；新增模式在打开设置或刷新后同步。
- 下拉选择自动保存，明确显示保存中、已保存及冲突错误。
- 使用宿主原生配置表单保存；冲突时保留草稿，刷新后重新检查并保存。

以下继承示例说明全局默认模板与 Agent 模式选择的组合结果；模式选择"指定模板"或"不注入"时优先于全局默认。

| 全局默认模板 | Agent 模式选择 | 结果 |
| --- | --- | --- |
| 通用助手 | 跟随默认 · 通用助手 | 使用"通用助手" |
| 通用助手 | 不注入 | 此模式不追加模板 |
| 通用助手 | 代码审查（指定模板） | 此模式使用"代码审查" |
| 不注入 | 跟随默认 · 不注入 | 不追加模板 |

这些是选择规则示例，不是内置模板。宿主的 **complete persona** 可排除此插件的提示段；不能保证任意 Agent 预设都会注入。


## Agent 模式与提示词

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark) and (max-width: 640px)" srcset=".github/brand/diagrams/settings-map-zh-mobile-dark.svg">
    <source media="(prefers-color-scheme: dark)" srcset=".github/brand/diagrams/settings-map-zh-dark.svg">
    <source media="(max-width: 640px)" srcset=".github/brand/diagrams/settings-map-zh-mobile-light.svg">
    <img src=".github/brand/diagrams/settings-map-zh-light.svg" alt="设置页信息架构：模板管理、全局默认模板、Agent 模式选择与预览诊断" width="100%">
  </picture>
</p>

设置 → 系统提示词注入：保留模板库，选择一份全局默认模板，然后在每种 Agent 模式右侧直接选择：

- **跟随默认 · 模板名称**：继承全局默认模板（显示当前默认模板名称）。
- **不注入**：该模式不追加 Prompt Inject 模板。
- **具体模板**：使用库中指定模板，优先于全局默认模板。

每次下拉选择自动保存，界面明确显示保存中、已保存或错误。配置预览与诊断在折叠区保留。指定模板被删除或失效时显示未解析并停止注入，不回退到其他模板。模板名称是现有不可编辑的唯一引用键，没有新增另一套模板 ID。

模式列表来自当前宿主注册项；使用官方内置本地化名称和第三方注册名，ID 为辅助信息。重新打开设置、重连或刷新会同步列表，并响应宿主预设设置更新通知。没有覆盖所有插件注册变化的可靠统一事件，因此不声称所有变更都会无条件即时推送。新增项默认继承；暂时消失的 ID 不显示为可用项，其映射仍保留，重新注册同 ID 后恢复。

旧候选的排除配置会安全迁移：旧开关开启时已排除项变为"不注入"，关闭时忽略旧名单。迁移是确定性的；下一次正常保存将映射与格式版本原子提交，冲突时不提交。模板正文、全局默认选择及旧字段保留，已保存的新映射优先，不在启动时后台改写配置。

当前模式直接使用宿主的公开预设服务 `agentPresets.presetForSession` 识别，不使用冻结的创建 header，也不保留旧会话投影回退。该服务缺失、未返回当前 ID 或调用失败时停止组装并抛错；全部继承默认时保留原选择逻辑。Complete Persona 仍按宿主规则成为唯一最终提示词。Prompt Inject 不加载 RP 总则、角色卡、世界书或记忆。切换设置不撤回历史、摘要或在途请求。


## 真实界面

以下为 Windows DSH Desktop 0.2.2-rc.1 / RC5 时期的历史 Web 设置页截图（隔离合成模板），本次 0.4.0-rc.1 适配未重新截图。当前正式版以命名模板、全局默认模板与按 Agent 模式选择为准。

| 模板管理与默认模板 | 逐 Agent 模式模板选择 |
| :---: | :---: |
| <img src="assets/settings-zh.png" width="420" alt="模板管理与默认模板（中文）"> | <img src="assets/settings-zh-modes.png" width="420" alt="逐 Agent 模式模板选择（中文）"> |


## 安装

当前版本为 **1.1.10**。Node 要求 `^24.22.3 || >=26.13.1`，声明的 DSH 范围为精确版本 `0.4.0-rc.1`。当前目标为 Windows x64 的 DSH Desktop **0.4.0-rc.1**（公开 npm 宿主包 `@deepseek-ai/dsh@0.4.0-rc.1`；本机 `app.asar` 宿主版本同为 `0.4.0-rc.1`）。0.3.0-rc.4 及更早宿主的声明已移除，其历史验收记录保留在本仓库但本轮未复测；其他平台未验证。

1. 从 [v1.1.10 Release](https://github.com/379385796-sys/dsh-prompt-inject/releases/tag/v1.1.10) 下载 [`dsh-prompt-inject-1.1.10.tgz`](https://github.com/379385796-sys/dsh-prompt-inject/releases/download/v1.1.10/dsh-prompt-inject-1.1.10.tgz) 与同名 [`.sha256`](https://github.com/379385796-sys/dsh-prompt-inject/releases/download/v1.1.10/dsh-prompt-inject-1.1.10.tgz.sha256)。
2. 用 `Get-FileHash -Algorithm SHA256 -LiteralPath '<tgz完整路径>'` 核对校验值。
3. 通过 DSH 插件管理器安装本地 tgz，或使用已配置的 CLI：

   ```text
   dsh plugin --profile <你的Profile> add <tgz完整路径>
   ```

4. 重启后核对包名 `dsh-prompt-inject`、配置入口 ID `prompt-inject`、版本 `1.1.10`。

模板管理依赖宿主的 settings、systemPrompt、客户端设置表单、Cordis、Schemastery 和 React 接口；精确 peer 范围见 [package.json](package.json)。不依赖另外三款 DSH 插件，不应为绕过版本检查而手改宿主依赖。


## 第一次使用

1. 打开 **设置 → 系统提示词注入**，直接进入完整管理页面。
2. 点击"添加模板"，填写唯一名称与正文并保存。例如用"简洁回答"作为名称，正文写"回答时先给结论，再列必要依据。"
3. 在"全局默认模板"选择该模板；需要例外时，直接在对应 Agent 模式行指定其他模板或选择"不注入"。
4. 展开高级区域的"预览与诊断"，选择 Agent Preset（或仅预览默认继承链），检查预计模板、来源和正文。
5. 发起下一次模型请求。是否进入最终提示词，应以最终组装或请求为准，面板预览不等于已经注入。


## 预览与请求边界

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark) and (max-width: 640px)" srcset=".github/brand/diagrams/request-boundary-zh-mobile-dark.svg">
    <source media="(prefers-color-scheme: dark)" srcset=".github/brand/diagrams/request-boundary-zh-dark.svg">
    <source media="(max-width: 640px)" srcset=".github/brand/diagrams/request-boundary-zh-mobile-light.svg">
    <img src=".github/brand/diagrams/request-boundary-zh-light.svg" alt="预览与真实注入边界：页面预览仅本页生效，真实注入发生在下次请求组装的 order 50 段" width="100%">
  </picture>
</p>

面板预览只是预计解析结果：仅在本页生效，不保存选择、不发送模型请求，也不会猜测当前聊天目标；真实注入以最终组装或请求为准。当前模式通过 `agentPresets.presetForSession` 识别，解析到单个 `user:prompt-inject` section（order 50）；服务缺失或引用失效时停止注入，不回退其他模板。宿主的 Complete Persona 仍是唯一最终提示词，可能排除本插件段。

模板以明文保存在 Profile 配置中，会进入模型请求与会话历史，fork 和备份也可能包含。请勿存放 API Key、密码或其他凭据。切换模板不会撤回已接受的请求、已有历史或压缩前缀。


## 来源、署名与许可

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark) and (max-width: 640px)" srcset=".github/brand/diagrams/provenance-zh-mobile-dark.svg">
    <source media="(prefers-color-scheme: dark)" srcset=".github/brand/diagrams/provenance-zh-dark.svg">
    <source media="(max-width: 640px)" srcset=".github/brand/diagrams/provenance-zh-mobile-light.svg">
    <img src=".github/brand/diagrams/provenance-zh-light.svg" alt="来源与署名：H1a3x 原作者与版权、379385796-sys 维护适配、v1.1.10 最小宿主适配" width="100%">
  </picture>
</p>

- **Original Author:** [H1a3x](https://github.com/H1a3x) · 上游仓库 [H1a3x/dsh-prompt-inject](https://github.com/H1a3x/dsh-prompt-inject)
- **Copyright (c) 2026 H1a3x** · [MIT License](LICENSE) 原文逐字保留
- **Current Maintainer:** [379385796-sys](https://github.com/379385796-sys) · `package.json` 保留 `author: "H1a3x"` 并在 `contributors` 记录维护者
- 维护适配关系、导入来源与改动清单见 [UPSTREAM](docs/UPSTREAM.md)；MIT 许可下的维护贡献署名见 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)。本仓库**不是上游官方发行**。


## 常见问题

**创建并保存了模板，为什么没生效？** 检查全局默认模板与对应 Agent 模式的选择，确认没有选"不注入"。保存只影响下一次组装；complete persona 会按宿主规则排除此段。

**新增的 Agent 模式为什么没有立即出现在列表里？** 模式名册来自宿主注册项；重新打开设置、重连或刷新会同步列表，并响应宿主预设设置更新通知。没有覆盖所有插件注册变化的可靠统一事件，因此不声称所有变更都会无条件即时推送；新出现的模式默认继承全局默认模板。

**删除选中的模板会怎样？** 使用它的全局默认选择会清空，引用它的显式模式选择会变为未解析并停止注入，不会意外改为跟随其他模板。

**保存冲突怎么办？** 保留草稿，刷新配置，检查最新状态后再保存；不要用旧页面反复覆盖。

**如何卸载？** 先备份自己需要的模板，再用插件管理器或 `dsh plugin --profile <你的Profile> remove dsh-prompt-inject`。卸载不撤回模型已收到的内容，也不保证删除保留配置或历史。


## 开发与兼容验证

仓库直接分发 `lib/` JavaScript；`build` 检查共享解析器的浏览器副本与语法，不需要编译 UI。修改 `lib/selection.js` 后先运行 `node scripts/sync-client-resolver.mjs`，构建会拒绝不同步的副本。配置临时目录和工具缓存后运行：

```text
npm run check
```

该命令执行语法检查与现有合成回归，不访问个人 Profile。历史宿主验收见[兼容记录](docs/COMPATIBILITY.md)，版本变化见 [CHANGELOG](CHANGELOG.md)。

Windows x64 / DSH Desktop 0.4.0-rc.1 的本轮验证范围（宿主源码 API 核对、24 项自动化测试、隔离 Profile 安装与加载检查、真实 Web 宿主启动与客户端 bundle 注册）见[兼容记录](docs/COMPATIBILITY.md)。此外，在隔离 DSH 0.4.0-rc.1 Web 宿主中与 SEKAI Simulator 1.1.1 同时启用完成了一次真实模型共存验证：已配置的 `user:prompt-inject` 段进入系统提示词（order 50），模型回复带出探针标记，SEKAI 出站规则核验通过。桌面 GUI 与其他平台未验证。

许可见 [MIT](LICENSE)，作者与依赖说明见[第三方声明](THIRD_PARTY_NOTICES.md)及[上游记录](docs/UPSTREAM.md)。
