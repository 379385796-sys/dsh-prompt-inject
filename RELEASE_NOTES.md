# dsh-prompt-inject 0.1.11

**Documentation-only erratum release; supersedes 0.1.10 and 0.1.9 (published 2026-12-20).** 0.1.10 and 0.1.9 remain frozen as published history: their tags, Release IDs and assets were not moved or replaced. 0.1.11 is the corrected replacement and the current Latest release.

文档勘误发布，取代 0.1.10 与 0.1.9（2026-12-20 发布）。0.1.10 与 0.1.9 的 Tag、Release ID 与资产保持冻结作为历史；0.1.11 是修订后的替代版本与当前 Latest。

## Why 0.1.11 exists

0.1.10 corrected 0.1.9's unofficial host-identifier shorthand, but itself still contained a factual error: it described `@deepseek-ai/dsh-desktop@0.3.0-rc.4` as an npm package / installed host package. The npm registry has no public `@deepseek-ai/dsh-desktop` or `@deepseek-ai/dsh-desktop-runtime` package (both 404); the public npm host package is `@deepseek-ai/dsh@0.3.0-rc.4` (npm `latest` and `next` both resolve to `0.3.0-rc.4`). In the official repository, `@deepseek-ai/dsh-desktop` is only the private workspace app name in `apps/desktop/package.json` (`"private": true`). The package installed inside the desktop app (`app.asar` `package.json`) is `@deepseek-ai/dsh-desktop-runtime@0.3.0-rc.4`, which is not separately published on npm.

The accurate identity is therefore: **Windows x64 DSH Desktop 0.3.0-rc.4**; upstream release tag `dsh-v0.3.0-rc.4`; public npm host package `@deepseek-ai/dsh@0.3.0-rc.4`; installed desktop runtime package `@deepseek-ai/dsh-desktop-runtime@0.3.0-rc.4`. README, COMPATIBILITY, CHANGELOG and UPSTREAM are shipped inside the tgz, so correcting them requires a new package. Rather than mutating the published 0.1.10 or 0.1.9 tags/assets, this documentation-only patch supersedes them; the v0.1.10 Release notes carry a superseded/erratum notice at the top while their original text is preserved. v0.1.9 was already marked superseded, and its frozen assets are unchanged.

## What changed

- `package.json`: version `0.1.10` → `0.1.11`; **nothing else** in code, dependencies, `engines` or peers changed. `engines.dsh` remains exact `0.3.0-rc.4`; `engines.node` remains `^24.22.3 || >=26.13.1`; peer ranges are unchanged. `lib/` is byte-identical to 0.1.9 and 0.1.10 — no functional, settings, selection or injection change.
- Documentation: README/README.en, COMPATIBILITY, CHANGELOG, UPSTREAM and these notes now state the accurate host identity and distinguish the public npm host package, the installed desktop runtime package and the upstream private workspace app name. Download links and install instructions point at v0.1.11.
- History: the 0.1.9 and 0.1.10 records remain, explicitly marked superseded by 0.1.11; the frozen 0.1.9 and 0.1.10 tgz files retain their old wording. Use 0.1.11.

## Verification

- `node --check` on all three `lib/` entry files, generated browser-resolver sync check, and `node --test tests/*.test.mjs`: **24/24 pass** on Node v24.22.3.
- Final 0.1.11 tgz installed with `dsh plugin --profile web add` into a fresh isolated `DSH_HOME`; the isolated web profile booted, served the authenticated Web shell with `dsh-prompt-inject/client.js` in its bundle list, and the served bundle contained the plugin's settings strings. See the release report for captured evidence and hashes.
- NOT TESTED this round: browser GUI interaction, live model request capture, other platforms, third-party UI styles, and any 0.2.x host.

## Install

Download `dsh-prompt-inject-0.1.11.tgz`, verify it against `dsh-prompt-inject-0.1.11.tgz.sha256`, then install through the official plugin interface: `dsh plugin --profile <profile> add <absolute-tgz-path>`. Restart and verify package `dsh-prompt-inject`, entry ID `prompt-inject`, version `0.1.11`.

Template changes do not retract history, summaries or accepted requests. Complete Persona remains authoritative. Missing explicit references fail closed.
