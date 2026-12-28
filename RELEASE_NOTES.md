# dsh-prompt-inject 1.1.10

**Current official release — host compatibility & native adaptation for DSH 0.4.0-rc.1 (2026-12-28).** This release targets Windows x64 DSH Desktop 0.4.0-rc.1 only.

**当前正式版（2026-12-28）。** 本版仅适配 Windows x64 DSH Desktop 0.4.0-rc.1，定位为宿主兼容性与原生适配更新。

## Host identity / 宿主身份

- **Windows x64 DSH Desktop 0.4.0-rc.1**; `engines.dsh` is the exact `0.4.0-rc.1`.
- Public npm host package: `@deepseek-ai/dsh@0.4.0-rc.1`. The installed desktop `app.asar` host reports `0.4.0-rc.1`.
- `engines.node`: `^24.22.3 || >=26.13.1` (unchanged). Peers follow the 0.4.0-rc.1 manifests: `@deepseek-ai/dsh-settings`, `@deepseek-ai/dsh-system-prompt`, `@deepseek-ai/dsh-client-ui-settings` at `0.4.0-rc.1`; `@deepseek-ai/cordis` `~4.3.0`; `@deepseek-ai/schemastery` `~3.21.0`; `react` `^19.3.1`.
- Declarations for 0.3.0-rc.4 and earlier hosts were removed; 0.1.9 remains the last release for the rc.4 host.

## What changed in 1.1.10 (relative to 0.1.9)

- Host prompt variable: reads the Session from the 0.4.0 `AssembleContext` field `context.session` instead of the legacy `context.agent.session`; workspace cwd comes from `context.session.header.cwd`.
- Client: service dependency changed from `remote.agentPresets` to the 0.4.0 associated-service key `remote:agentPresets`; the `remote.agentPresets.list()` call, Slot, ConfigForms, locale and settings namespaces are unchanged.
- Agent-preset resolution is unchanged: `ctx.get('agentPresets')?.presetForSession(session)` with the same fail-closed error when the service or current preset is unavailable.
- Unchanged: template/workspace/preset selection precedence, the single `user:prompt-inject` section at order 50, volatile settings, revision fences, drafts, migration and UI. No new features, no refactoring.

## Verification

- Node v24.22.3: `node --check` on `lib/index.js`, `lib/client.js`, `lib/selection.js`; `node scripts/sync-client-resolver.mjs --check`; `node --test --test-isolation=none tests/behavior.test.mjs tests/client.test.mjs` → **24/24 pass** (host fixtures migrated to the native `{ session }` context; client test asserts `remote:agentPresets`).
- Real `SystemPrompt` assembly with the installed 0.4.0-rc.1 host packages (Electron-as-Node) → **9/9 checks pass**, including a `{ session }`-only context resolving the active template, `agentPresets.presetForSession(session)` driving preset-scoped selection, section order 50, rendered prompt text, and fail-closed behavior.
- Host 0.4.0-rc.1 source/API check for every used surface: `SystemPrompt.variable/section`, `AssembleContext { session?, scope?, signal? }`, `agentPresets.presetForSession`, `Settings.configure({ auto: false }, ctx.fiber)`, `configForms.get/describe`, `remote.$on('settings/document-updated')`, `connection/reset`, `slots.inject/register('settings.section')`, `locale.register/bind`, `remote:<namespace>` service keys, client module loader format.
- The 1.1.10 tgz was installed with `dsh plugin --profile web add` into a fresh isolated `DSH_HOME` (pnpm v11.28.5; exit 0; `dsh-prompt-inject@1.1.10` present in profile dependencies and `dsh-prompt-inject` in `dsh.profile.bundles`).
- The isolated Web host booted, served the authenticated shell (HTTP 200), and its client bundle list contained `dsh-prompt-inject/client.js`.
- Coexistence acceptance (live model): in a fresh isolated DSH 0.4.0-rc.1 Web host with `dsh-prompt-inject@1.1.10` and `@local/dsh-sekai-simulator@1.1.1` enabled together, one real `roleplay-lab` turn completed. The configured template resolved into the `user:prompt-inject` section at order 50 of the system prompt, the model reply echoed the probe marker, and SEKAI's outbound rule-integrity check passed.
- NOT TESTED this round: Desktop GUI interaction, other platforms, third-party UI styles.

## Install

Download `dsh-prompt-inject-1.1.10.tgz` and its `.sha256` from the v1.1.10 Release, verify the checksum, then install through the official plugin interface: `dsh plugin --profile <profile> add <absolute-tgz-path>`. Restart and verify package `dsh-prompt-inject`, entry ID `prompt-inject`, version `1.1.10`.

Template changes do not retract history, summaries or accepted requests. Complete Persona remains authoritative. Missing explicit references fail closed.
