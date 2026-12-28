# Compatibility / 兼容与验证

## 当前范围 / Current scope

- Package **1.1.10** declares DSH exact `0.4.0-rc.1`; Node `^24.22.3 || >=26.13.1`.
- Current target: Windows x64 DSH Desktop **0.4.0-rc.1** — public npm host package `@deepseek-ai/dsh@0.4.0-rc.1`; the installed `app.asar` host reports `0.4.0-rc.1`. See [v1.1.10 Release](https://github.com/379385796-sys/dsh-prompt-inject/releases/tag/v1.1.10). The 0.3.0-rc.4 release identity and records below are historical; 0.3.0-rc.4 and earlier hosts are no longer declared or retested this round.
- 声明接受范围不等于每个版本、平台及第三方组合都完成同等验收。下面的 RC2/RC3/RC5 测试数量与安装状态是对应日期的历史记录。
- Declared ranges are not equal validation of every build/platform/combination. Historical RC2/RC3/RC5 records below retain their dates and scope.
- Linux/macOS and arbitrary host builds remain untested.

## 1.1.10 — 0.4.0-rc.1 host compatibility & native adaptation (2026-12-28; current official release)

- Target: Windows x64 DSH Desktop **0.4.0-rc.1**; package `dsh-prompt-inject@1.1.10`. Declarations: `engines.dsh` exact `0.4.0-rc.1`; `engines.node` `^24.22.3 || >=26.13.1`; peers `@deepseek-ai/dsh-settings`, `@deepseek-ai/dsh-system-prompt`, `@deepseek-ai/dsh-client-ui-settings` at `0.4.0-rc.1`, `@deepseek-ai/cordis` `~4.3.0`, `@deepseek-ai/schemastery` `~3.21.0`, `react` `^19.3.1`. Old host declarations removed.
- Native adaptation (minimal): host prompt variable reads `context.session` instead of `context?.agent?.session`; cwd read from `context?.session?.header?.cwd`. Preset resolution remains `ctx.get('agentPresets')?.presetForSession(session)` and still fails closed. Client `inject` uses `remote:agentPresets` (0.4.0 associated-service key; the shipped `dsh-client-ui-agent-preset` client itself injects `remote`, `remote:agentPresets`, `remote:settings` and calls `ctx.remote.agentPresets.list()`).
- Source/API check against installed 0.4.0-rc.1: `dsh-system-prompt` `variable(name, provider)` / `section(section)`; `AssembleContext { session?, scope?, signal? }`; `dsh-agent` `assembleContextFor(agent, signal)` returns `{ agent, session: agent.session, scope: agent, ...signal }`; `agent/inbox/claimed`, `agent/pre-step`, `agent/request` and `agent/request-finish` events exist (the old `agent/request-error` was replaced; not used here); `agentPresets.presetForSession(session): string | null`; `Settings.configure(presentation, owner = ctx.fiber)` and `configForms.get(entryId)` unchanged; `connection/reset` and `settings/document-updated` still emitted; Slot `settings.section` still live; client module loader format unchanged.
- Evidence: `node --check` on `lib/index.js`, `lib/client.js`, `lib/selection.js`; `node scripts/sync-client-resolver.mjs --check`; `node --test --test-isolation=none tests/behavior.test.mjs tests/client.test.mjs` on Node v24.22.3 → **24/24 pass** (host fixtures now use `{ session }`; client test asserts `remote:agentPresets` and absence of `remote.agentPresets`). Real `SystemPrompt` assembly with the installed 0.4.0-rc.1 host packages under Electron-as-Node → **9/9 checks pass**: a `{ session }`-only context resolves the active template into `variables.dsh_prompt_inject_text`; `agentPresets.presetForSession(session)` receives the session and drives preset-scoped template selection; `user:prompt-inject` registers at order 50; `renderPrompt()` contains the template text; missing `agentPresets` with non-default preset selections fails closed. The 1.1.10 tgz was installed with `dsh plugin --profile web add` into a fresh isolated `DSH_HOME` (pnpm v11.28.5; exit 0; `dsh-prompt-inject@1.1.10` in profile deps and `dsh-prompt-inject` in `dsh.profile.bundles`); the isolated Web host started, served the authenticated shell (HTTP 200) and the client bundle list contained `dsh-prompt-inject/client.js`. **Coexistence acceptance (live model):** in a fresh isolated DSH 0.4.0-rc.1 Web host with `dsh-prompt-inject@1.1.10` and `@local/dsh-sekai-simulator@1.1.1` enabled together, one real `roleplay-lab` turn completed; the configured template resolved into the `user:prompt-inject` section at order 50 of the system prompt, the model reply echoed the probe marker, and SEKAI's outbound rule-integrity check passed. Desktop GUI interaction, other platforms and third-party UI styles were NOT TESTED this round.

## 0.1.9 — 0.3.0-rc.4 load range (2026-12-20; historical official release)

- Target: Windows x64 DSH Desktop **0.3.0-rc.4** — upstream release tag `dsh-v0.3.0-rc.4` (commit `22a53e17f6b4c38096bfa655da76c46f2f9887b3`, published 2026-12-17T11:51:53Z); public npm host package `@deepseek-ai/dsh@0.3.0-rc.4` (npm `latest`/`next`); installed desktop runtime package `@deepseek-ai/dsh-desktop-runtime@0.3.0-rc.4` (not separately published on npm). `@deepseek-ai/dsh-desktop` is only the private workspace app name in the official repository (`apps/desktop/package.json`, `"private": true`), not an npm or installed package. Evidence: npm registry returns **404** for `@deepseek-ai/dsh-desktop` and `@deepseek-ai/dsh-desktop-runtime`, **200** for `@deepseek-ai/dsh`; the installed `app.asar` `package.json` is `@deepseek-ai/dsh-desktop-runtime@0.3.0-rc.4`. Host runtime Node **v24.22.3**, pnpm **11.28.5**. `engines.dsh` is now the exact `0.3.0-rc.4`; the old OR list of 0.2.0-rc.2 through 0.2.2-rc.5 was removed because the rc.4 host refuses and rolls back a plugin whose `engines.dsh` does not satisfy the running version. `engines.node` is aligned to the host's `^24.22.3 || >=26.13.1`. No future version is declared.
- Peer hygiene: `@deepseek-ai/dsh-settings`, `@deepseek-ai/dsh-system-prompt` and `@deepseek-ai/dsh-client-ui-settings` moved to `0.3.0-rc.4`; `@deepseek-ai/cordis` `^4.2.1`, `@deepseek-ai/schemastery` `^3.20.1`, `react` `^19.3.1`, matching the rc.4 runtime manifests. The host gate is decided by `engines.dsh`; peer ranges are declaration hygiene.
- Source/API check against host source `0.3.0-rc.4`: `SystemPrompt.section({ name, order, text })` and `SystemPrompt.variable(name, provider)` in `dsh-system-prompt`; `Settings.configure(presentation, owner = ctx.fiber)` in `dsh-settings`; `agentPresets.presetForSession(session): string | null` and `list()` in `dsh-agent-preset-registry`. Client surfaces checked: Slot `ctx.slots.inject/register` and `settings.section`; `configForms.get/describe`; `locale.register/bind`; `remote.$on('settings/document-updated')`; `remote.agentPresets.list()`; forwarded `connection/reset`. The 0.3.0 upgrade guide deprecates the generic session projection state/evaluate reads in favour of `ctx.sessionData`; this release removes the legacy `sessionProjections.stateOf` fallback and resolves directly through `agentPresets.presetForSession`. If that service is absent or returns no current ID, assembly throws "current Agent Preset unavailable" instead of falling back, and a thrown call propagates.
- Evidence: `node --check` on all three entry files; generated browser-resolver sync check; `node --test tests/*.test.mjs` on Node v24.22.3 passed **24/24** (the preset test also asserts that a missing `agentPresets` service fails closed without reading `sessionProjections`); the corrected 0.1.9 tgz installed with `dsh plugin --profile web add` into a fresh isolated `DSH_HOME`; the isolated web profile booted, served the authenticated Web shell with `dsh-prompt-inject/client.js` in its plugin bundle list, and the served bundle contained the plugin's settings strings. No browser GUI interaction or live request capture was performed for this maintenance; other platforms, third-party UI styles and any 0.2.x host are NOT TESTED this round.
- **发行更正记录：** 0.1.9 于 2026-12-20 首次发布；0.1.10、0.1.11 随后作为仅改文档的勘误发布，但两者文档仍含错误的宿主包名（把 `@deepseek-ai/dsh-desktop` 当作 npm/已安装包），均已撤回。三次发布的运行时代码完全一致（`lib/` 字节一致），无代码、依赖、兼容范围、设置或注入行为变化。本次以正确文档恢复唯一正式版本号 v0.1.9；错误文档版本的 Tag、Release 与 tgz 不再保留。已安装 0.1.10/0.1.11 的用户运行不受影响，可继续使用；如需统一版本与文档，可备份模板后卸载并重装 v0.1.9。

## 0.1.8 — 0.2.2-rc.5 load range (2026-11-19)

- Target: Windows x64 DSH Desktop 0.2.2-rc.5. The host refuses a plugin whose `engines.dsh` does not name the running version, so 0.1.7 was skipped at boot; 0.1.8 adds `0.2.2-rc.5` to `engines.dsh` and to the three `@deepseek-ai/dsh-*` peer ranges. Declaration-only: `lib/` is byte-identical to 0.1.7.
- Host gate revisited in the installed 0.2.2-rc.5 `dsh-app-boot`: an own `engines.dsh` range decides alone (`evaluatePluginCompatibility` → `unmetRequirements`, prereleases included); `peerDependencies` are only consulted when that range is absent. The three peer ranges are therefore declaration hygiene, not a load condition.
- Host surfaces re-checked in the installed 0.2.2-rc.5 packages: `SystemPrompt.variable(name, provider)` and `SystemPrompt.section({ name, order, text })` in `dsh-system-prompt`; `Settings.configure(presentation, owner = ctx.fiber)` in `dsh-settings`; `presetForSession(session): string | null` in `dsh-agent-preset-registry`; the deprecated but still working `sessionProjections.stateOf(session, key)` in `dsh-session-projection`.
- Client surfaces re-checked in the installed 0.2.2-rc.5 client bundles: Slot service `ctx.slots.inject/register` (`dsh-client-ui-renderer`) and the live Slot `settings.section` (`dsh-client-ui-settings-general`); `configForms.get(entryId)`/`describe()` (`dsh-client-ui-settings`); `locale.register/bind` (`ctx.provide('locale')` in `dsh-client-locale`); the `remote` service and its `$on` (`dsh-api-gateway`); the dotted `remote.agentPresets` scope used by the shipped `dsh-client-ui-agent-preset` (`ctx.remote.agentPresets.list()`); the forwarded `connection/reset` event emitted on reconnect. The `dsh.client.inject` target `@deepseek-ai/dsh-client-ui-settings` is present at 0.2.2-rc.5.
- rc.3 → rc.5 code diff touches `dsh-llm`, `cordis-plugin-loader`, `cordis-plugin-include` and `cordis-plugin-timer` only; every package this plugin loads (system-prompt, settings, agent-preset-registry, session-projection, client UI packages, cordis 4.1.0) is unchanged apart from its version string.
- Evidence: source-level verification against the installed `app.asar` packages, plus `node --check` on all three entry files, the generated browser-resolver sync check and the full 24-test in-memory suite. No Profile installation or live request capture was performed for this declaration-only maintenance, so a cold-load check on 0.2.2-rc.5 remains NOT TESTED; other platforms and third-party UI styles remain uncertified.

## 0.1.7 — 0.2.2-rc.3 load range (2026-11-13)

- Target: Windows x64 DSH Desktop 0.2.2-rc.3. The host refuses a plugin whose `engines.dsh` does not name the running version, so 0.1.6 was skipped at boot; 0.1.7 adds `0.2.2-rc.3` to `engines.dsh` and to the three `@deepseek-ai/dsh-*` peer ranges. Nothing else changed.
- Host surfaces re-checked in the installed 0.2.2-rc.3 packages: `SystemPrompt.variable(name, provider)` and `section({ name, order, text })` in `dsh-system-prompt`, `Settings.configure({ auto?: boolean }, owner)` in `dsh-settings`, `presetForSession(session)` in `dsh-agent-preset-registry`.
- The rc.3 upgrade notes touch runtime-context reminders, `Session.append` overloads and macOS window drag regions; this plugin reads templates from settings and writes one prompt section, so none of those apply. It never appends session events.
- Evidence: source-level API check plus a load check in the rc.3 Profile after installation. The 0.1.6 thirty-test acceptance was not rerun — `lib/` is byte-identical, and no injection logic changed. This does not certify other platforms or third-party UI styles.

## 0.1.6 — isolated acceptance (2026-11-09)

- Windows x64, shipped Desktop 0.2.2-rc.1 / Electron 44.7.0 / Node 24.21.0; 24 regression tests passed.
- Offline recording provider captured 13 synthetic final requests per acceptance run: global/workspace/off, explicit Preset/none, three parallel sessions, genuine provider retry, native Fork/nested Fork and Complete Persona. Revision conflict rejection remained intact.
- Actual Web settings renderer: Chinese/English, light/dark, 1100/900/640 px, keyboard focus and reduced motion; delayed roster refresh preserved table geometry and disabled stale controls. Preview did not change saved configuration.
- The combined updated Exporter, Chat Comfort and Prompt Inject clients also passed with Claude Style 0.20.0. No host algorithm or compatibility gate was relaxed.
- These are isolated synthetic checks, not private business-session certification or a guarantee for all providers, display hardware or third-party plugins. Preview remains an estimate; final assembled requests determine injection.

## 0.1.5 — 0.2.2-rc.1 compatibility (2026-11-05)

Target: DSH Desktop 0.2.2-rc.1, Windows x64, Electron 44 / Node 24.21.0. Exact host range: `0.2.0-rc.2 || 0.2.1-rc.2 || 0.2.1-rc.3 || 0.2.1-rc.5 || 0.2.2-rc.1`.

0.2.2-rc.1 evaluates `engines.dsh` before importing plugin code and skips a bundle whose range does not satisfy the running host, so 0.1.4-rc.5 could not load at all on that host.

### Reviewed surfaces

| Surface | 0.2.1-rc.5 | 0.2.2-rc.1 | Effect |
| --- | --- | --- | --- |
| `systemPrompt.variable()` / `.section()` | unchanged | unchanged | injection contract intact |
| `system-prompt/assemble` payload | `PromptAssembly` (with `tools`) | `PromptPresentation` (tools provider-owned) | not used by this plugin |
| `sessionProjections.stateOf(session, key)` | public | **deprecated**, still returns the value | prefer the owning service |
| `agentPresets.presetForSession(session)` | present | present | preferred lookup |
| `settings.configure({auto}, fiber)` | `owner` used directly | reads `owner.ctx.fiber` | unchanged for `ctx.fiber` callers |
| cordis | 4.0.5 | 4.1.0 | volatile config, `effect`, `inject` unchanged |

### Behaviour

The preset lookup now tries `agentPresets.presetForSession(session)` first and falls back to the deprecated projection read. Both return the same preset id; the "current Agent Preset unavailable" error still throws rather than injecting the wrong template. Section name, order 50, the single `{{dsh_prompt_inject_text}}` variable and the Complete Persona precedence are unchanged.

### Evidence

- Real 0.2.2-rc.1 host: template text appears exactly once in the assembled system prompt (5738 → 5813 characters).
- Preset `standard` set to `none`: marker count 0, prompt back to 5738 characters.
- Configuration survived a host restart and still injected once.
- No deprecation warning in the host log; no plugin load warnings.
- 22 automated tests pass.

## 历史验证记录 / Historical validation records


- Windows + DSH Desktop 0.2.1-rc.2: previously isolated and formally installed for exporter, comfort, and prompt-inject; bilingual metadata reader and Chinese light/dark GUI verified. Public packaging is verified separately in the private release report.
- Linux/macOS/other DSH builds: NOT TESTED.
- 模板以明文保存，并会传给模型；已接受请求、历史与摘要不会因切换模板撤回。工作区匹配保留路径大小写和分隔符差异，不是权限隔离。complete persona 会按宿主规则排除本插件的段。不能保证任意 Agent 预设均会注入。
- Templates are stored in plaintext and transmitted to the model. Switching templates does not retract accepted requests, history, or summaries. Workspace keys preserve case and separators and are not an access-control boundary. A complete persona can exclude the injected section under host rules.

No live credentials, real conversations, Profile snapshots, recovery backups, or test logs belong in this repository. Functional test counts are reported as historical evidence when not rerun; a successful build is not GUI acceptance.

## Public candidate checks, 2026-10-24

Clean official tgz install and cold Web host startup PASS. Actual English and Chinese plugin cards and loaded icons PASS. No duplicate client stylesheet and no browser page errors. Syntax checks and 3 portable synthetic behavior tests PASS; the earlier 34 host tests remain historical evidence. No real model requests were sent.

## 0.1.1-rc.4 — 2026-10-25

Installed target verified from immutable app.asar metadata: DSH and Shell 0.2.1-rc.3; Shell commit be72761ee1a6736ebcdf4f3739363b083ae53c98; Electron 44.7.0, Node 24.21.0, ABI 149.

Extend the explicit host and peer ranges to RC3. Retain ConfigForms revision fences, volatile configuration, template data format, injection order, H1a3x attribution and MIT license.

Three behavior tests and real ConfigForms saving, workspace overrides, draft refresh, cold restart and exactly-once main-request injection passed. All three maintained plugins coexist with Packer 0.4.2 in an isolated RC3 Profile; the final headless Web-host pass has no page, console or HTTP errors. The human user completed actual Desktop GUI checks. Headless and Desktop results are recorded separately. No compatibility exemption was used. Prior RC2 support remains; full RC2 Desktop retesting this maintenance is NOT TESTED. The legacy 0.2.0-rc.2 declaration is retained, not newly certified.

## 0.1.1-rc.5 — rc.5 maintenance (2026-10-30)

Target: DSH Desktop 0.2.1-rc.5, Windows x64, Electron 44.7.0 / Node 24.21.0 / ABI 149. Exact host range: `0.2.0-rc.2 || 0.2.1-rc.2 || 0.2.1-rc.3 || 0.2.1-rc.5`. Add RC5 to the three actually used host peer ranges. Preserve ConfigForms revision fences, volatile Profile settings, workspace selection, injection order and H1a3x MIT attribution. No functional code changes.

Core behavior is checked on an isolated rc.5 Host/browser with synthetic sessions and deterministic offline model output, followed by three-plugin coexistence and the unchanged Packer 0.4.3 candidate dependency precheck. Earlier RC2/RC3 evidence remains; those full Desktop GUI checks are not repeated here. No formal Profile or DSH core modification.


## 0.1.2-rc.5 — 2026-11-01

Target: Windows x64 / DSH Desktop 0.2.1-rc.5, Electron 44.7.0 / Node 24.21.0. Existing engine and peer ranges are unchanged; earlier hosts/platforms are not newly certified by these UI changes.

The user confirmed real isolated Desktop navigation after Agent presets, absence of the old entry, direct layout, Chinese/English switching and a saved synthetic template after cold restart. Automated native Desktop control was blocked by tool policy; this human acceptance is recorded separately from Headless Edge over the real RC5 Host.

Real ConfigForms CRUD, global/workspace selection, expected preview, revision conflict, failed refresh and actual WebSocket reconnect retained drafts. The real Host cold restart preserved configuration. Actual offline LLM adapter captures verified global injection exactly once, replacement by workspace selection, no injection, live edits in the same session, and exclusion by the official dsh-persona component with complete=true. These are request-boundary observations, not UI preview assertions. Public 13-test regression and resolver repeatability checks remain separate evidence.

Comfort 1.0.3, AI Exporter 0.1.3 and Packer 0.4.3 were loaded together for targeted coexistence only. Broad Packer backup/restore and cross-plugin regression remain deferred to the joint regression. No formal installation is implied by this acceptance record.

## 0.1.3-rc.5 — spacing maintenance (2026-11-01)

Windows x64 / DSH Desktop 0.2.1-rc.5. CSS and two presentational class changes only; functional code byte-identical to 0.1.2-rc.5 after removing those changes. Existing 13 tests passed once, native Desktop accepted by the user, actual RC5 Web renderer passed at 1360/900/640 pixels. Host ranges, dependencies, configuration and injection semantics are unchanged.

## 0.1.4-rc.5 — Per-Agent template selection

Target remains Windows x64 / DSH Desktop 0.2.1-rc.5. This is a local configuration/selection/UI change, not a new host compatibility project. Current identity uses `sessionProjections.stateOf(session, "agentPreset")`. All-default settings preserve workspace/global behavior; explicit mappings need a reliable current ID. No new certification of RC2/RC3 or other platforms. Actual test scope and migration are recorded in [PRESET-EXCLUSION](PRESET-EXCLUSION.md), whose existing filename is retained. Final native UI was accepted by the user. Official CLI upgrade from 0.1.3-rc.5 and formal cold-start verification passed, preserving templates, workspace settings and unrelated plugins. Formal private prompts were checked read-only/in memory; actual request captures used the isolated offline adapter.
