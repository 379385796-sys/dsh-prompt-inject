# dsh-prompt-inject 0.1.9

**Current official release — corrected documentation (2026-12-20).** This is the only official release of the 0.1.9 compatibility work: Windows x64 DSH Desktop 0.3.0-rc.4 support, with accurate host-package documentation.

**当前唯一正式版（发行更正，2026-12-20）。** 本版是 0.1.9 兼容适配的唯一正式发布：支持 Windows x64 DSH Desktop 0.3.0-rc.4，并更正宿主包身份文档。

## Host identity / 宿主身份

- **Windows x64 DSH Desktop 0.3.0-rc.4**; upstream release tag `dsh-v0.3.0-rc.4` (commit `22a53e17f6b4c38096bfa655da76c46f2f9887b3`, published 2026-12-17T11:51:53Z).
- Public npm host package: `@deepseek-ai/dsh@0.3.0-rc.4` (npm `latest`/`next`).
- Installed desktop runtime package: `@deepseek-ai/dsh-desktop-runtime@0.3.0-rc.4` (not separately published on npm).
- `@deepseek-ai/dsh-desktop` is only the private workspace app name in the official repository (`apps/desktop/package.json`); it is not an npm or installed package.

## Publication correction / 发布更正记录

v0.1.9 was first published on 2026-12-20. v0.1.10 and v0.1.11 followed as documentation-only errata, but both still contained an inaccurate host-package identity (treating `@deepseek-ai/dsh-desktop` as an npm/installed package), so both are withdrawn. All three publications ran byte-identical runtime code (`lib/`); the errata contained no code, dependency, compatibility-range, settings or injection change. This corrected v0.1.9 restores the approved version number with accurate documentation and is the only official release; the erroneous-document tags, Releases and tgz files are not retained as versions. Users with 0.1.10 or 0.1.11 installed are unaffected at runtime and may continue using them; to align the version and documentation, back up templates, uninstall, and install v0.1.9.

v0.1.9 于 2026-12-20 首次发布；0.1.10、0.1.11 随后作为仅改文档的勘误发布，但两次文档仍包含不准确的宿主包名，均已撤回。三次发布的运行时代码完全一致（`lib/` 字节一致），没有代码、依赖、兼容范围、设置或注入行为变更。本次以正确文档恢复唯一正式版本号 v0.1.9；错误文档版本的 Tag、Release 与 tgz 不再保留。已安装 0.1.10/0.1.11 的用户运行不受影响，可继续使用；如需统一版本与文档，可备份模板后卸载并重装 v0.1.9。

## What changed in 0.1.9 (relative to 0.1.8)

- `engines.dsh` is now exact `0.3.0-rc.4`; the old OR-list of 0.2.0-rc.2 … 0.2.2-rc.5 was removed because the rc.4 host rejects and rolls back a plugin whose `engines.dsh` does not satisfy the running version. `engines.node` follows the host (`^24.22.3 || >=26.13.1`). No future host is declared.
- Peer ranges aligned to the rc.4 runtime manifests: the three `@deepseek-ai/dsh-*` peers `0.3.0-rc.4`, `@deepseek-ai/cordis` `^4.2.1`, `@deepseek-ai/schemastery` `^3.20.1`, `react` `^19.3.1`.
- Minimal code change: removed the legacy `sessionProjections.stateOf` fallback; the host provider now resolves directly via `ctx.get('agentPresets')?.presetForSession(session)`. A missing service, a non-string/empty result or a thrown call still fails closed with the "current Agent Preset unavailable" error. Injection order, the single section, template/workspace selection and revision fences are unchanged. No new user-facing features.
- Documentation: README/README.en, COMPATIBILITY, CHANGELOG and UPSTREAM state the accurate host identity and the publication correction.

## Verification

- Node v24.22.3: `node --check` on all three entry files, generated browser-resolver sync check, and `node --test tests/*.test.mjs`: **24/24 pass**.
- The corrected 0.1.9 tgz was installed with `dsh plugin --profile web add` into a fresh isolated `DSH_HOME`; list/version were checked and the isolated web profile booted and served the authenticated Web shell and the plugin client bundle. See the correction report for captured evidence and hashes.
- NOT TESTED: browser GUI interaction, live model request capture, other platforms, third-party UI styles, and any 0.2.x host.

## Install

Download `dsh-prompt-inject-0.1.9.tgz` and its `.sha256` from the v0.1.9 Release, verify the checksum, then install through the official plugin interface: `dsh plugin --profile <profile> add <absolute-tgz-path>`. Restart and verify package `dsh-prompt-inject`, entry ID `prompt-inject`, version `0.1.9`.

Template changes do not retract history, summaries or accepted requests. Complete Persona remains authoritative. Missing explicit references fail closed.
