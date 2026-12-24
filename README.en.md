# DSH Context Studio

**Give each Agent mode its own prompt.**

**Original Author:** [H1a3x](https://github.com/H1a3x)  
**Current Maintainer:** [379385796-sys](https://github.com/379385796-sys)

[![Version 0.2.0](https://img.shields.io/badge/version-0.2.0-4D6BFE)](https://github.com/379385796-sys/dsh-prompt-inject/releases/tag/v0.2.0)
![Windows x64](https://img.shields.io/badge/platform-Windows_x64-697586)
![DSH Desktop 0.3.0-rc.4](https://img.shields.io/badge/DSH_Desktop-0.3.0--rc.4-697586)
[![MIT License](https://img.shields.io/badge/license-MIT-697586)](LICENSE)

[Download and install](#download-and-install) · [Quick start](#quick-start) · [Documentation](#documentation) · [简体中文](README.md)

DSH Context Studio is a context-management plugin for DSH (DeepSeek Harness) Desktop with two core capabilities: Prompt Inject and Cognitive State Transfer (CST).

Prompt Inject provides a named template library, a global default, per-workspace overrides, and a direct choice of Follow default, No injection, or a specific template for each Agent mode. Dropdown choices save automatically, Agent modes sync from the host's registrations, and a preview and diagnostics panel helps you verify the expected result.

This is an independently maintained adaptation of [H1a3x/dsh-prompt-inject](https://github.com/H1a3x/dsh-prompt-inject), retaining the original author's copyright and MIT license. **It is not an official upstream release.** See the [upstream and adaptation record](docs/UPSTREAM.md) for provenance, attribution, and local changes.

## New in 0.2.0: CST Session State Transfer

CST is an additional feature inside the same plugin; Prompt Inject behavior is unchanged. Prompt Inject sets current thinking conditions, while CST deterministically extracts a native message template from a source Session's effective surface and restores it once when a new Session is initialized.

- **One settings entry**: Settings contains a single **DSH Context Studio** entry with "Prompt Inject" and "CST" tabs. The product entry uses an original single-star icon; the CST tab and Session extraction action use an original double-star icon.
- **"Extract CST" context-menu action** next to "Copy Session ID": one click extracts and saves into the CST template library using the source Session name, auto-numbering duplicates; the source Session is never modified.
- **Deterministic extraction**: pure code preserves `user`, `assistant` text/reasoning and native `compact-checkpoint` messages in order; strips tool calls/results, system/developer messages, runtime context, execution/approval/scheduling state and provider replay metadata; no model calls and no third-party context manager.
- **CST settings tab**: template management (preview, rename, delete, import/export), a default template (no restore by default), and Agent Preset binding. CST has no workspace overrides.
- **One-shot native restore**: the target Session first assembles its own system prompt, Prompt Inject, tools and runtime context, then restores the native messages once; no per-turn re-injection. See the [engineering report](0.2.0-Coding-Report.md).

## Core features

- **Named template library** — Add, edit, delete, and preview templates. Template names are unique and become immutable reference keys once created.
- **Global default** — Choose a global default template or No injection; creating a template does not select it automatically.
- **Workspace overrides (Prompt Inject)** — Each workspace can inherit the global choice, skip injection, or use a specific template, kept in a collapsed advanced area.
- **Per-Agent mode assignment** — Assign Follow default, No injection, or a named template to each Agent mode; modes come from the host's current registrations, with the inheritance visible in the dropdown.
- **Automatic saves and conflict protection** — Mode dropdowns save immediately with saving, saved, and error feedback. On a save conflict, your draft is retained so you can refresh, review, and retry.
- **Dynamic preset discovery** — The Agent mode list syncs when settings open, on reconnect, on refresh, and on host preset-settings notifications. Temporarily unavailable modes are not offered as choices, while their saved mappings are retained.
- **Preview and diagnostics** — Pick a workspace and Agent Preset in the advanced area to inspect the expected template, selection source, status, and text. Preview is page-local: it saves no configuration and sends no model request.

## How templates take effect

Priority, highest first:

1. **Explicit per-Agent mode choice** — a named template or No injection takes precedence over workspace and global defaults.
2. **Workspace override** — when a mode follows the default, its workspace override (a template or No injection) applies first.
3. **Global default** — without a workspace override, the global default template or No injection applies.

The following example configuration is for illustration only; template names and text are **not built-in templates**:

| Setting | Example choice | Result |
| --- | --- | --- |
| Template library | "Concise answers", "Code review" | Named templates you created |
| Global default | Concise answers | Used by uncovered workspaces and modes that follow the default |
| Workspace `D:\work\review` | Code review | Overrides the global default for that workspace |
| Agent mode "Standard" | Follow default · Concise answers | Inherits workspace settings, then the global default |
| Agent mode "PTC" | Code review | Explicit choice; beats workspace and global defaults |
| Agent mode "Character roleplay" | No injection | Appends no template for that mode; beats workspace and global defaults |

Deleting a template clears the global selection, turns workspace overrides that referenced it into No injection, and leaves Agent modes that explicitly referenced it unresolved so they inject nothing instead of falling back to another template.

Template and selection changes apply when the **next model request is assembled**. The panel preview is only an expectation; whether injection actually happens is determined by the final assembled prompt or the actual request. The host's **complete persona** can exclude this plugin's section, so injection is not guaranteed for every Agent preset.

## Screenshots

<img src="assets/preview-en.png" width="680" alt="DSH Prompt Inject settings: default template and per-Agent template choices (real interface)">

Real interface screenshot from the historical Web settings page of the DSH Desktop **0.2.2-rc.1** period (isolated synthetic templates); it was not re-captured for the 0.3.0-rc.4 adaptation. Names such as "global" are demo data, not built-in templates. More: [template management and default (historical RC5)](assets/settings-en.png) · [per-Agent choices (historical RC5)](assets/settings-en-modes.png) · [plugin manager card](assets/manager-en.png)

## Download and install

Current version **0.2.0**, for **Windows x64** DSH Desktop, targeting **DSH Desktop 0.3.0-rc.4** (upstream tag `dsh-v0.3.0-rc.4`; public npm host package `@deepseek-ai/dsh@0.3.0-rc.4`; see [compatibility](docs/COMPATIBILITY.md) for the full host package identity). `engines.dsh` declares exact version `0.3.0-rc.4` only and requires Node.js `^24.22.3 || >=26.13.1`. Older 0.2.x host declarations were removed; their historical records remain in the compatibility document but were not retested this round. Other platforms are untested.

Download from the [v0.2.0 release](https://github.com/379385796-sys/dsh-prompt-inject/releases/tag/v0.2.0):

| Download | Purpose |
| --- | --- |
| [dsh-prompt-inject-0.2.0.tgz](https://github.com/379385796-sys/dsh-prompt-inject/releases/download/v0.2.0/dsh-prompt-inject-0.2.0.tgz) | Plugin package |
| [dsh-prompt-inject-0.2.0.tgz.sha256](https://github.com/379385796-sys/dsh-prompt-inject/releases/download/v0.2.0/dsh-prompt-inject-0.2.0.tgz.sha256) | Package checksum |

1. Compute the package's SHA-256 in PowerShell and compare it with the value in the `.sha256` file:

   ```powershell
   Get-FileHash -Algorithm SHA256 -LiteralPath '<absolute-tgz-path>'
   ```

2. Install the local tgz through DSH's plugin manager, or with a configured DSH CLI:

   ```text
   dsh plugin --profile <your-profile> add <absolute-tgz-path>
   ```

3. Restart DSH and confirm package `dsh-prompt-inject`, configuration entry ID `prompt-inject`, and version `0.2.0`.

Download only from this repository's release page and verify the checksum. Do not treat the Source code ZIP as an installable package, and do not edit host dependencies to bypass compatibility checks. Back up your templates before upgrading. Template management uses host interfaces provided by DSH Desktop 0.3.0-rc.4 and does not require other DSH plugins.

**Version note (v0.2.0):** The display name changes to **DSH Context Studio** while the package name, plugin ID, configuration namespace, and existing templates stay compatible. The new CST feature turns the source Session's current effective native User, Assistant Text/Reasoning, and compaction-checkpoint messages into a template and restores them once in an eligible new Session; tool calls, tool results, runtime context, and execution state do not travel with the template. This release verifies deterministic extraction and native restore, not thought continuity or cognitive-state transfer. The limits identified by the theory research still apply: a large body of original text is not the same as an evolved methodology. See [CHANGELOG](CHANGELOG.md) and the [v0.2.0 release notes](RELEASE_NOTES.md) for the complete change.

## Quick start

1. Open **Settings → DSH Context Studio** and use the **Prompt Inject** tab for prompt templates; configure CST templates and restore rules in the **CST** tab.
2. Under **Templates**, click **Add template**, enter a template name and prompt text, then click **Save**. For example, create "Concise answers" with the text "Start with the conclusion, then give the necessary supporting details."
3. Under **Default template**, select the template you created, or choose **No injection**.
4. Under **Agent modes and prompts**, choose Follow default, a named template, or **No injection** for each Agent mode; dropdown choices save automatically. For workspace exceptions, use **Per-workspace overrides** in the advanced area at the bottom of the page.
5. Expand **Preview and diagnostics**, choose a workspace and Agent Preset, and review the expected template, selection source, status, and text. Preview saves no configuration and sends no request.
6. Send the next model request; whether injection happens is determined by the final assembled prompt or the actual request.

## Scope and privacy

- **Templates are stored in plaintext** — Templates and selections live in the Profile configuration and travel with the system prompt into model requests and session history; forks and backups may also include them. Do not store API keys, passwords, or other credentials.
- **Existing content is not retracted** — Switching templates or choosing No injection affects only subsequent prompt assembly. Already-accepted requests, existing history, summaries, and compaction prefixes are not retracted.
- **Invalid templates fail closed** — When an explicit template is missing, empty, duplicated, or the configuration is invalid, injection stops with an unresolved state and diagnostics instead of falling back to another template.
- **Save conflicts** — When configuration has been updated by another window or operation, the save is rejected and your draft is retained. Refresh, review the latest state, and save again; do not repeatedly overwrite from a stale page.
- **Workspace matching is not access control** — Matching removes trailing separators but preserves path case and internal separator style differences. Use the workspace paths shown in the panel.
- **Injection is not guaranteed for every preset** — The host's complete persona can exclude this plugin's section; preview is only an expectation and the host owns final prompt assembly. For historical Agent Preset resolution and legacy configuration migration details, see the [compatibility record](docs/COMPATIBILITY.md), [per-Agent template selection and migration](docs/PRESET-EXCLUSION.md), and [upstream and adaptation record](docs/UPSTREAM.md).

## FAQ

**I created and saved a template, but it is not applied.** Check the Default template, workspace override, and Agent mode choice, and make sure nothing selects No injection or references an invalid template. Also confirm the host is not excluding this plugin's section through complete persona. Saving affects only the next model request assembly.

**Why do similar workspace paths not share an override?** Workspace matching removes trailing separators and preserves root semantics, but does not unify path case or internal separator forms. Use the workspace paths shown in the panel. This is not an access-control mechanism.

**What happens when I delete a selected template?** The global default selection is cleared, workspace overrides pointing to it become No injection, and Agent modes that explicitly reference it keep an unresolved reference and inject nothing rather than silently switching to another template. Recreate a template with the same name or choose another one as needed.

**How do I resolve a save conflict?** Keep the draft, refresh configuration, review the latest state, and save again rather than repeatedly overwriting from a stale page.

**How do I uninstall?** Back up any templates you need, then use the plugin manager or run `dsh plugin --profile <your-profile> remove dsh-prompt-inject`. Uninstalling does not retract content already received by the model or guarantee removal of retained configuration or history.

## Documentation

- **Usage and technical docs** — [Compatibility and validation record](docs/COMPATIBILITY.md) · [Upstream provenance and local adaptation](docs/UPSTREAM.md) · [Per-Agent template selection and migration](docs/PRESET-EXCLUSION.md) · [Changelog](CHANGELOG.md) · [v0.2.0 release notes](RELEASE_NOTES.md)
- **Development** — The repository ships `lib/` JavaScript directly; no UI build is needed. After changing `lib/selection.js`, run `node scripts/sync-client-resolver.mjs` to sync the browser copy, then run `npm run check` to check syntax and run the existing synthetic regressions (which do not access your personal Profile). Development requires Node.js `^24.22.3 || >=26.13.1`; exact peer declarations are in [package.json](package.json).
- **Issues** — [Open an issue](https://github.com/379385796-sys/dsh-prompt-inject/issues)

[MIT License](LICENSE). Original Author: [H1a3x](https://github.com/H1a3x); Current Maintainer: [379385796-sys](https://github.com/379385796-sys). This project is an independently maintained adaptation of [H1a3x/dsh-prompt-inject](https://github.com/H1a3x/dsh-prompt-inject) and is not an official upstream release; maintenance and dependency attribution are in [third-party notices](THIRD_PARTY_NOTICES.md).
