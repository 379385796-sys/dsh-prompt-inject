## 1.1.10 — 2026-12-28 (current official release; host compatibility & native adaptation for DSH 0.4.0-rc.1)

- Add DSH Desktop **0.4.0-rc.1** (Windows x64) as the only declared host: `engines.dsh` exact `0.4.0-rc.1`; `engines.node` unchanged `^24.22.3 || >=26.13.1`. Peers aligned to the 0.4.0-rc.1 runtime manifests: the three `@deepseek-ai/dsh-*` peers at `0.4.0-rc.1`, `@deepseek-ai/cordis` `~4.3.0`, `@deepseek-ai/schemastery` `~3.21.0`, `react` `^19.3.1`. Declarations for 0.3.0-rc.4 and earlier hosts were removed; no future host is claimed.
- Native host adaptation: the prompt-variable provider now reads the Session from the 0.4.0 `AssembleContext` field `context.session` (`context.agent` augmentation is no longer required) and takes the workspace cwd from `context.session.header.cwd`. Agent-preset resolution is unchanged: `ctx.get('agentPresets')?.presetForSession(session)` with the same fail-closed behavior. The client service dependency is now the 0.4.0 associated-service key `remote:agentPresets` instead of the dotted `remote.agentPresets`; the `remote.agentPresets.list()` call itself, Slot registration, ConfigForms, locale and settings namespaces are unchanged.
- Host surfaces re-checked against the installed 0.4.0-rc.1 packages: `SystemPrompt.variable(name, provider)` / `SystemPrompt.section(...)`, `AssembleContext { session?, scope?, signal? }`, `agentPresets.presetForSession(session): string | null`, `Settings.configure({ auto: false }, ctx.fiber)`, client `configForms.get/describe`, `remote.$on('settings/document-updated')`, `connection/reset`, `slots.inject/register('settings.section')`, `locale.register/bind`, and the gateway `remote:<namespace>` service keys (the `dsh-client-ui-agent-preset` client itself injects `remote:agentPresets` and calls `ctx.remote.agentPresets.list()`). The client bundle format (`window.__ModuleLoader__.load`) and `dsh.client` manifest are unchanged in 0.4.0-rc.1.
- Unchanged: template/workspace/preset selection precedence, the single `user:prompt-inject` section at order 50, volatile settings, revision fences, drafts, migration and all UI behavior. No new features or refactoring.
- Validation: `node --check` on all three entry files, generated browser-resolver sync check, and all **24** tests pass on Node v24.22.3 (`node --test --test-isolation=none`; host fixtures migrated to the native `{ session }` context and the client test asserts the `remote:agentPresets` key). Real `SystemPrompt` assembly against the installed 0.4.0-rc.1 host packages (Electron-as-Node) passed **9/9** checks: with a `{ session }`-only assembly context the variable `dsh_prompt_inject_text` resolves from the active template, the preset-scoped template is chosen via `agentPresets.presetForSession(session)`, `user:prompt-inject` is registered at order 50, `renderPrompt()` output contains the template text, and assembly fails closed when `agentPresets` is absent with non-default preset selections. The 1.1.10 tgz was installed with `dsh plugin --profile web add` into a fresh isolated `DSH_HOME` (pnpm v11.28.5, exit 0, profile bundles include `dsh-prompt-inject`); the isolated Web host booted and served the authenticated shell with `dsh-prompt-inject/client.js` in its client bundle list.
- Coexistence acceptance (live model): in a fresh isolated DSH 0.4.0-rc.1 Web host with `dsh-prompt-inject@1.1.10` and `@local/dsh-sekai-simulator@1.1.1` enabled together, one real `roleplay-lab` turn completed. The configured template resolved into the `user:prompt-inject` section at order 50 of the system prompt, the model reply echoed the probe marker, and SEKAI's outbound rule-integrity check passed. Real Desktop GUI interaction, other platforms and third-party UI styles were not tested.

## 0.1.9 — 2026-12-20 (historical official release; corrected documentation)

- Add DSH Desktop **0.3.0-rc.4** (Windows x64; upstream tag `dsh-v0.3.0-rc.4`; public npm host package `@deepseek-ai/dsh@0.3.0-rc.4`; installed desktop runtime package `@deepseek-ai/dsh-desktop-runtime@0.3.0-rc.4`, not separately published on npm; `@deepseek-ai/dsh-desktop` is only the private workspace app name in the official repository, not an npm or installed package) as the only declared host: `engines.dsh` is the exact `0.3.0-rc.4`. The previous 0.2.0-rc.2 … 0.2.2-rc.5 OR-list was removed because the rc.4 host rejects and rolls back a plugin whose `engines.dsh` does not satisfy the running version. `engines.node` follows the host (`^24.22.3 || >=26.13.1`). No future host is claimed.
- Peer ranges aligned to the rc.4 runtime manifests: the three `@deepseek-ai/dsh-*` peers are `0.3.0-rc.4`, `@deepseek-ai/cordis` `^4.2.1`, `@deepseek-ai/schemastery` `^3.20.1`, `react` `^19.3.1`.
- Minimal code change: removed the legacy `sessionProjections.stateOf` fallback; the host provider now resolves directly via `ctx.get('agentPresets')?.presetForSession(session)`. A missing service, a non-string/empty result or a thrown call still stops assembly with the "current Agent Preset unavailable" error; there is no compatibility layer for 0.2.x hosts. Injection order, the single section, template/workspace selection, revision fences and settings are unchanged.
- Host APIs used by the plugin were re-checked in the rc.4 source: `SystemPrompt.section`/`variable`, `Settings.configure(presentation, owner = ctx.fiber)`, `agentPresets.presetForSession`, plus the client Slot/ConfigForms/locale/remote surfaces. Upstream tag `dsh-v0.3.0-rc.4` was confirmed at commit `22a53e17f6b4c38096bfa655da76c46f2f9887b3` (published 2026-12-17T11:51:53Z).
- Validation: `node --check` on all three entry files, generated browser-resolver sync check, and all **24** tests pass on Node v24.22.3 (the preset test also asserts the removed fallback fails closed). The corrected 0.1.9 tgz was installed into a fresh isolated `DSH_HOME` with `dsh plugin --profile web add`; the isolated web profile booted and served the authenticated shell and the plugin client bundle. Browser GUI interaction and live request capture were not performed; other platforms and 0.2.x hosts were not retested. Earlier 0.1.8/0.1.7 records below remain historical.
- **发行更正记录：** 0.1.9 于 2026-12-20 首次发布；随后 0.1.10、0.1.11 作为仅改文档的勘误发布，但两次文档仍包含不准确的宿主包名，均已撤回。三次发布的运行时代码完全一致（`lib/` 字节一致，无代码、依赖、兼容范围、设置或注入行为变更）。本次更正以 v0.1.11 的正确文档内容为基础恢复唯一正式版本号 v0.1.9；错误文档版本的 Tag、Release 与 tgz 不再保留。已安装 0.1.10/0.1.11 的用户运行不受影响，可继续使用；如需统一版本与文档，可备份模板后卸载并重装 v0.1.9。

## 0.1.8 — 2026-11-19

- Add DSH Desktop **0.2.2-rc.5** to the verified host range; every earlier declaration is retained.
- 0.2.2-rc.5 refuses to load a plugin whose `engines.dsh` does not name the running host, so 0.1.7 was skipped at boot on that host. `engines.dsh` and the three `@deepseek-ai/dsh-*` peer ranges now name 0.2.2-rc.5.
- Declaration-only release: `lib/` is byte-identical to 0.1.7 — no functional code change. `systemPrompt.variable`/`section`, `settings.configure({ auto: false }, ctx.fiber)`, `agentPresets.presetForSession` and the `sessionProjections.stateOf` fallback keep their rc.3 signatures in rc.5. Injection order, the single section, revision fences, drafts and identity rejection are untouched.
- Validation: source-level check of the installed 0.2.2-rc.5 host and client packages for every host service/method, client service, Slot and Event the plugin uses; `node --check` on all three entry files, the generated browser-resolver sync check and all 24 tests pass. The suite was rerun because it is in-memory and needs no host or network; `lib/` stays byte-identical.

## 0.1.7 — 2026-11-13

- Add DSH Desktop **0.2.2-rc.3** to the verified host range; every earlier declaration is retained.
- 0.2.2-rc.3 refuses to load a plugin whose `engines.dsh` does not name the running host, so 0.1.6 was skipped at boot on that host. `engines.dsh` and the three `@deepseek-ai/dsh-*` peer ranges now name 0.2.2-rc.3.
- No behavioural change: `systemPrompt.variable`/`section`, `settings.configure({ auto: false }, ctx.fiber)`, `agentPresets.presetForSession` and the `sessionProjections.stateOf` fallback all keep their 0.2.2-rc.1 signatures in rc.3. Injection order, the single section, revision fences, drafts and identity rejection are untouched.
- Validation: source-level check of the installed 0.2.2-rc.3 host packages for the four APIs above, plus a load check in the rc.3 Profile after installation. Unit tests were not rerun because `lib/` is byte-identical to 0.1.6.

## 0.1.6 — 2026-11-09

- Add an explicit Agent Preset target to the existing workspace diagnostics. Use the shared selection resolver and show the expected source, no-injection state and unavailable preset without saving configuration or sending requests.
- Distinguish expected selection from actual request injection. Preserve default-inheritance labels independently of the diagnostic target.
- Keep roster rows visible during refresh and failure; disable stale choices until discovery succeeds. Refine native focus, hover, press and save feedback, with short opacity transitions and reduced-motion support.
- Preserve the host injection algorithm, single section, revision fences, drafts and identity rejection. No keyword or regular-expression rule engine.
- Validation: 24 Node 24 tests; isolated Desktop 0.2.2-rc.1 captured 13 synthetic provider requests covering workspace/global, explicit preset/none, parallel sessions, real retry, native Fork/nested Fork and Complete Persona. Native and Claude Style 0.20.0 UI checks passed. This does not certify private sessions or every provider.

## 0.1.5 — 2026-11-05

- Add DSH Desktop **0.2.2-rc.1** to the verified host range; earlier declarations retained.
- 0.2.2-rc.1 refuses to load a plugin whose `engines.dsh` does not name the running host, so 0.1.4-rc.5 was skipped at boot on that host. The `engines.dsh` and `@deepseek-ai/dsh-*` peer ranges now name 0.2.2-rc.1.
- Prefer the owning preset service (`agentPresets.presetForSession`) when present and fall back to the still-working `sessionProjections.stateOf(session, 'agentPreset')` on older hosts. 0.2.2 deprecates the generic projection read; behaviour, failure semantics and the "preset unavailable" error are unchanged.
- Verified on the real 0.2.2-rc.1 host: template text injected exactly once into the assembled system prompt, preset exclusion suppressing it, configuration surviving a restart, and no deprecation warning emitted.
- Validation: 22 tests (1 new for the preferred service path, 1 adjusted to cover the legacy fallback).

## 0.1.4-rc.5 — 2026-11-02

- Current Maintainer: 379385796-sys. Original Author: H1a3x. Original MIT license/copyright retained; maintenance contributions separately attributed.
- Carry forward the accepted Windows RC5 compatibility and 0.1.3-rc.5 settings improvements without reopening host compatibility engineering.
- Add a real per-Preset three-state model: inherit workspace/default, no injection, or explicit template. Current session projection controls request assembly; missing/ambiguous template references fail closed. Complete Persona remains authoritative.
- Safely migrate previous candidate exclusions during the next revision-fenced save, preserving templates, workspaces, legacy fields and unknown-ID mappings.
- Retain localized row-based settings, explicit save feedback, advanced workspace overrides and collapsed diagnostics. Synchronize the live roster on reopening, reconnect, refresh and host preset-settings notifications.
- Final visual polish: compact ~48 px rows, narrower native selects, follow-default labels and full-name hover text; no functional changes.
- Validation: 21 tests; actual RC5 offline request captures, atomic migration/conflicts, registry add/remove/re-registration/renaming, deletion/recreation, preset switching, cold persistence, Chinese/English and responsive layout. Final native UI was user-approved; official installation and formal cold-start verification passed.

## 0.1.3-rc.5 — 2026-11-01

- Place the preview target label above a full-width selector and its help below. Normalize field, form and section spacing using the existing native settings style.
- Presentation only: preserve template, workspace, injection, preview and ConfigForms behavior; no new dependencies. Retain H1a3x copyright and MIT license.
- Validation: 13 existing tests passed; RC5 Desktop spacing accepted by the user; actual RC5 Web renderer checked at 1360, 900 and 640 pixels without horizontal overflow. No remote publication.

## 0.1.2-rc.5 — 2026-11-01

- Move template management to Settings → System Prompt Injection, directly after Agent presets on Desktop RC5; remove the former nested entry and outer collapse.
- Organize overview, template management, global/workspace scope and expected injection preview. Keep saved configuration separate from verified request evidence.
- Share the pure resolver between Host and generated browser code; preserve all configuration fields, exact workspace matching, deletion safety and user:prompt-inject / order 50. Preserve revision, concurrent-write and reconnect draft guards; reject failed refresh acknowledgements.
- Validation: 13 targeted tests, real RC5 ConfigForms conflict/reconnect/failed-refresh and cold persistence, offline request captures, official Complete Persona behavior, and user-confirmed Desktop navigation/layout/localization/cold persistence. No new dependencies or host/peer plugin changes.
- Retain H1a3x MIT copyright and maintenance attribution. Local candidate only; no remote publication.

## 0.1.1-rc.5 — 2026-10-30

- Add DSH Desktop 0.2.1-rc.5 explicitly to the verified host range; retain previous supported versions.
- Add RC5 to the three actually used host peer ranges. Preserve ConfigForms revision fences, volatile Profile settings, workspace selection, injection order and H1a3x MIT attribution. No functional code changes.
- Validation scope: isolated Windows rc.5 Host and browser, core plugin behavior and three-plugin coexistence; no formal installation or publication in this stage.

## 0.1.1-rc.4 — 2026-10-25

- Extend the explicit host and peer ranges to RC3. Retain ConfigForms revision fences, volatile configuration, template data format, injection order, H1a3x attribution and MIT license.
- Retain prior host declarations and data formats; no new features.
- Real RC3 host and human Desktop acceptance passed; retain RC2 automated regression, with full RC2 Desktop retest NOT TESTED.

# Changelog

## 0.1.1-rc.3.0

- Preserve the existing runtime and package identity.
- Add bilingual publication documentation, original display icons and localized metadata.
- Retain tested Windows / DSH 0.2.1-rc.2 limits; do not claim wider support.
- Local adaptation: volatile Config/ConfigForms transport, revision-safe drafts, client style lifecycle cleanup, and explicit complete-persona/plaintext/history boundaries. Upstream remains credited to H1a3x.

This same-version public package is a publication candidate, separate from earlier personal installation artifacts. It has its own SHA-256.
