# dsh-prompt-inject 0.1.10

**Documentation-only erratum release; supersedes 0.1.9 (published 2026-12-20).** 0.1.9 remains frozen as published history: its tag, Release and assets were not moved or replaced. 0.1.10 is the corrected replacement and the current Latest release.

文档勘误发布，取代 0.1.9（2026-12-20 发布）。0.1.9 的 Tag、Release 与资产保持冻结作为历史；0.1.10 是修订后的替代版本与当前 Latest。

## Why 0.1.10 exists

The 0.1.9 documentation presented an unscoped package shorthand as an official host identifier. That was not an official host identifier: no such field exists in the host source/docs, and the installed desktop package identifies itself by package name `@deepseek-ai/dsh-desktop` and version `0.3.0-rc.4`. The verified host is **Windows x64 DSH Desktop 0.3.0-rc.4** (package `@deepseek-ai/dsh-desktop@0.3.0-rc.4`; upstream release tag `dsh-v0.3.0-rc.4`). README, COMPATIBILITY and CHANGELOG are shipped inside the tgz, so correcting them requires a new package. Rather than mutating the published 0.1.9 tag/assets, this documentation-only patch supersedes it; 0.1.9's Release is marked with an erratum notice.

## What changed

- `package.json`: version `0.1.9` → `0.1.10`; **nothing else** in code, dependencies, `engines` or peers changed. `engines.dsh` remains exact `0.3.0-rc.4`; `engines.node` remains `^24.22.3 || >=26.13.1`; peer ranges are unchanged. `lib/` is byte-identical to 0.1.9 — no functional, settings, selection or injection change.
- Documentation: removed the unofficial host-identifier wording from README/README.en, COMPATIBILITY, CHANGELOG and upstream notes; the verified host is stated as Windows x64 DSH Desktop 0.3.0-rc.4 (package `@deepseek-ai/dsh-desktop@0.3.0-rc.4`). Download links and install instructions point at v0.1.10.
- History: the 0.1.9 CHANGELOG/COMPATIBILITY records are retained, with their identifier wording corrected and explicitly marked superseded by 0.1.10. 0.1.9's original Release notes are preserved under the erratum notice. The frozen 0.1.9 tgz still contains the old wording; use 0.1.10 instead.

## Verification

- `node --check` on all three `lib/` entry files, generated browser-resolver sync check, and `node --test tests/*.test.mjs`: **24/24 pass** on Node v24.22.3.
- Final 0.1.10 tgz installed with `dsh plugin --profile web add` into an isolated `DSH_HOME`; the isolated web profile booted, served the authenticated Web shell with `dsh-prompt-inject/client.js` in its bundle list, and the served bundle contained the plugin's settings strings. See the release report for captured evidence and hashes.
- NOT TESTED this round: browser GUI interaction, live model request capture, other platforms, third-party UI styles, and any 0.2.x host.

## Install

Download `dsh-prompt-inject-0.1.10.tgz`, verify it against `dsh-prompt-inject-0.1.10.tgz.sha256`, then install through the official plugin interface: `dsh plugin --profile <profile> add <absolute-tgz-path>`. Restart and verify package `dsh-prompt-inject`, entry ID `prompt-inject`, version `0.1.10`.

Template changes do not retract history, summaries or accepted requests. Complete Persona remains authoritative. Missing explicit references fail closed.
