# dsh-prompt-inject 0.1.9

DSH Desktop **0.3.0-rc.4** compatibility release. The rc.4 host refuses and rolls back a plugin whose `engines.dsh` does not satisfy the running version, so the old 0.2.x OR-list could not load. `engines.dsh` is now the exact `0.3.0-rc.4`. The legacy `sessionProjections.stateOf` fallback was removed; the plugin now resolves the current preset directly through `agentPresets.presetForSession`. Injection behaviour, the three-state per-Preset model, settings UI and stored configuration are unchanged.

DSH Desktop **0.3.0-rc.4** 兼容性发布。该宿主会拒绝并回滚 `engines.dsh` 不满足当前版本的插件，旧的 0.2.x 并列范围因此无法加载。`engines.dsh` 现为精确的 `0.3.0-rc.4`。旧 `sessionProjections.stateOf` 回退已移除，插件直接通过 `agentPresets.presetForSession` 解析当前预设；注入行为、每个 Agent Preset 的三态选择、设置界面与已保存配置均未改动。

Original Author: H1a3x. Current Maintainer: 379385796-sys. Original MIT license/copyright retained; maintenance contributions separately attributed.

## What changed

- `engines.dsh`: exact `0.3.0-rc.4`; `engines.node`: `^24.22.3 || >=26.13.1` (host runtime Node v24.22.3).
- Peer ranges: `@deepseek-ai/dsh-settings`, `@deepseek-ai/dsh-system-prompt`, `@deepseek-ai/dsh-client-ui-settings` at `0.3.0-rc.4`; `@deepseek-ai/cordis` `^4.2.1`, `@deepseek-ai/schemastery` `^3.20.1`, `react` `^19.3.1`.
- Removed the legacy `sessionProjections.stateOf` fallback from `lib/index.js`; the host provider now calls `ctx.get('agentPresets')?.presetForSession(session)` directly. A missing service or missing current preset still throws "current Agent Preset unavailable"; no 0.2.x compatibility layer is kept.
- No change to templates, workspace overrides, migration, ordering (section order 50), or the single `{{dsh_prompt_inject_text}}` section contract.

## Verification

- Host source/API check against `0.3.0-rc.4`: `SystemPrompt.section`/`variable`, `Settings.configure(presentation, owner = ctx.fiber)`, `agentPresets.presetForSession`/`list`, and the client Slot, ConfigForms, locale, remote and `connection/reset` surfaces remain available.
- Upstream tag `dsh-v0.3.0-rc.4` confirmed at commit `22a53e17f6b4c38096bfa655da76c46f2f9887b3`, published 2026-12-17T11:51:53Z.
- `node --check` on all three `lib/` entry files, generated browser-resolver sync check, and `node --test tests/*.test.mjs`: **24/24 pass** on Node v24.22.3. The preset test additionally asserts that a missing `agentPresets` service throws and never reads `sessionProjections`.
- Final tgz installed via `dsh plugin --profile web add` into an isolated `DSH_HOME`; isolated web profile booted, served the authenticated Web shell with `dsh-prompt-inject/client.js` in its plugin bundle list, and the served bundle contained the plugin's settings strings. See the release report for captured evidence and exact boundaries.
- NOT TESTED this round: browser GUI interaction, live model request capture, other platforms, third-party UI styles, and any 0.2.x host.

## Install

Download `dsh-prompt-inject-0.1.9.tgz`, verify it against `dsh-prompt-inject-0.1.9.tgz.sha256`, then install through the official plugin interface: `dsh plugin --profile <profile> add <absolute-tgz-path>`. Restart and verify package `dsh-prompt-inject`, entry ID `prompt-inject`, version `0.1.9`.

Template changes do not retract history, summaries or accepted requests. Complete Persona remains authoritative. Missing explicit references fail closed.
