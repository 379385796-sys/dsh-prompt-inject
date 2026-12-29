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

[Template selection](#template-selection) · [Agent modes](#agent-modes-and-prompts) · [Screenshots](#real-interface) · [Installation](#installation) · [First use](#first-use) · [Request boundary](#preview-and-request-boundary) · [Attribution](#attribution-and-license) · [FAQ](#faq) · [Development](#development-and-compatibility) · [简体中文](README.md) · [Download v1.1.10](https://github.com/379385796-sys/dsh-prompt-inject/releases/tag/v1.1.10) · [Compatibility](docs/COMPATIBILITY.md)

# System Prompt Injection · DSH Prompt Inject

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark) and (max-width: 640px)" srcset=".github/brand/brand/hero-en-mobile-dark.svg">
    <source media="(prefers-color-scheme: dark)" srcset=".github/brand/brand/hero-en-dark.svg">
    <source media="(max-width: 640px)" srcset=".github/brand/brand/hero-en-mobile-light.svg">
    <img src=".github/brand/brand/hero-en-light.svg" alt="DSH Prompt Inject banner: global default template and per-Agent mode routing with the order 50 injection boundary" width="100%">
  </picture>
</p>

### Named templates · global default · precise per-mode injection

Manage named System Prompt templates, choose one global default template, and assign Follow default, No injection or a named template directly to each Agent mode. Dynamic preset discovery and automatic saves keep assignments clear.

> [!NOTE]
> **Original Author:** [H1a3x](https://github.com/H1a3x) · **Copyright (c) 2026 H1a3x** · [MIT License](LICENSE)
> **Current Maintainer:** [379385796-sys](https://github.com/379385796-sys)
> A maintained adaptation of [H1a3x/dsh-prompt-inject](https://github.com/H1a3x/dsh-prompt-inject), retaining the original copyright and MIT license. **This is not an official upstream release.** See [upstream and changes](docs/UPSTREAM.md).

**Current version 1.1.10 (host compatibility and native adaptation):** This release targets only Windows x64 **DSH Desktop 0.4.0-rc.1**, with `engines.dsh` exact `0.4.0-rc.1`. Relative to 0.1.9 it makes only the minimal host-adaptation changes required by DSH 0.4.0-rc.1: the host prompt variable now reads the `context.session` supplied by 0.4.0, and the client uses the 0.4.0 associated-service key `remote:agentPresets` instead of `remote.agentPresets`. Templates, global default selection, per-Agent-mode selection, preview diagnostics, configuration format and UI are unchanged. Notes and validation history for 0.1.9 and earlier remain in the [changelog](CHANGELOG.md) and [compatibility record](docs/COMPATIBILITY.md).


<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset=".github/brand/brand/divider-dark.svg">
    <img src=".github/brand/brand/divider-light.svg" alt="" width="100%">
  </picture>
</p>

## Template selection

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark) and (max-width: 640px)" srcset=".github/brand/diagrams/precedence-en-mobile-dark.svg">
    <source media="(prefers-color-scheme: dark)" srcset=".github/brand/diagrams/precedence-en-dark.svg">
    <source media="(max-width: 640px)" srcset=".github/brand/diagrams/precedence-en-mobile-light.svg">
    <img src=".github/brand/diagrams/precedence-en-light.svg" alt="Template selection precedence: explicit Agent mode choice first, otherwise inherit the global default template" width="100%">
  </picture>
</p>

- Add, edit, delete, and preview named templates.
- Select one global default template or No injection. Creating a template does not select it automatically.
- Assign Follow default, No injection or a named template directly to each dynamically discovered Agent mode.
- Dropdowns save automatically with saving, saved and conflict feedback.
- Save through native host configuration forms. Conflicts retain your draft so you can refresh, review, and retry.

The table below shows how the global default and per-mode choices combine; an explicit mode template or No injection takes priority over the global default.

| Global default | Agent mode choice | Result |
| --- | --- | --- |
| General assistant | Follow default · General assistant | General assistant |
| General assistant | No injection | No appended template for this mode |
| General assistant | Code review (named template) | Code review for this mode |
| No injection | Follow default · No injection | No appended template |

These names illustrate selection rules; they are not built-in templates. A host **complete persona** can exclude the plugin's section. Injection is not guaranteed for every Agent preset.


## Agent modes and prompts

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark) and (max-width: 640px)" srcset=".github/brand/diagrams/settings-map-en-mobile-dark.svg">
    <source media="(prefers-color-scheme: dark)" srcset=".github/brand/diagrams/settings-map-en-dark.svg">
    <source media="(max-width: 640px)" srcset=".github/brand/diagrams/settings-map-en-mobile-light.svg">
    <img src=".github/brand/diagrams/settings-map-en-light.svg" alt="Settings page anatomy: template library, global default, mode roster and diagnostics" width="100%">
  </picture>
</p>

Open Settings → System Prompt Injection. Keep your template library, choose a global default template, then select directly beside each registered Agent mode:

- **Follow default · template name** inherits the global default template.
- **No injection** appends no Prompt Inject template for this mode.
- **A named template** takes priority over the global default.

Dropdowns save automatically with saving, saved and error feedback. Configuration preview and diagnostics remain in a disclosure. Deleted or invalid template references stay unresolved and inject nothing; they never silently inherit another template. Template names are existing immutable unique reference keys; no second template ID scheme was introduced.

Rows come from the host roster, using official built-in localized names or published third-party names, with secondary IDs. Reopen, reconnect and explicit refresh synchronize rows, with additional refresh on the host preset-settings event. RC5 has no universal event for every plugin registration change, so instant updates are not claimed. New rows inherit defaults. Removed rows disappear while their ID mappings remain, ready for re-registration or display-name changes.

Legacy enabled exclusions migrate to No injection; a disabled legacy switch ignores the old list. Migration is deterministic and commits the version and mapping atomically with the next normal revision-fenced save. Existing new mappings win. Templates, the global default selection and legacy fields are preserved; startup performs no background configuration write.

The current mode is resolved directly through the host's public `agentPresets.presetForSession` service, not through the immutable creation header, and the old session-projection fallback has been removed. If that service is missing, does not return a current ID, or the call fails, assembly stops and throws; all-default configurations retain prior selection behavior. Host Complete Persona still owns the sole final prompt. Prompt Inject does not load RP rules, cards, world books or memory. Switching settings does not retract history, summaries or accepted requests.


## Real interface

Historical Windows DSH Desktop 0.2.2-rc.1 / RC5 Web settings renderer screenshots with isolated synthetic templates; they were not re-captured for 0.4.0-rc.1. Current official support is limited to named templates, a global default and per-Agent mode choices.

| Template management and default | Per-Agent mode template choices |
| :---: | :---: |
| <img src="assets/settings-en.png" width="420" alt="Template management and default"> | <img src="assets/settings-en-modes.png" width="420" alt="Per-Agent mode template choices"> |


## Installation

Current version: **1.1.10**. Requires Node `^24.22.3 || >=26.13.1` and declares DSH exact `0.4.0-rc.1`. The current target is Windows x64 DSH Desktop **0.4.0-rc.1** (public npm host package `@deepseek-ai/dsh@0.4.0-rc.1`; the local `app.asar` host reports the same `0.4.0-rc.1` version). Declarations for 0.3.0-rc.4 and older hosts were removed; their historical validation records remain in this repository but were not retested in this round. Other platforms are untested.

1. Download [`dsh-prompt-inject-1.1.10.tgz`](https://github.com/379385796-sys/dsh-prompt-inject/releases/download/v1.1.10/dsh-prompt-inject-1.1.10.tgz) and its [`.sha256`](https://github.com/379385796-sys/dsh-prompt-inject/releases/download/v1.1.10/dsh-prompt-inject-1.1.10.tgz.sha256) from the [v1.1.10 Release](https://github.com/379385796-sys/dsh-prompt-inject/releases/tag/v1.1.10).
2. Compare the checksum using `Get-FileHash -Algorithm SHA256 -LiteralPath '<absolute-tgz-path>'`.
3. Install the local tgz through DSH's plugin manager or a configured CLI:

   ```text
   dsh plugin --profile <profile> add <absolute-tgz-path>
   ```

4. Restart and verify package `dsh-prompt-inject`, configuration entry ID `prompt-inject`, and version `1.1.10`.

Template management requires host settings, systemPrompt, client configuration forms, Cordis, Schemastery, and React interfaces. Exact peer ranges are in [package.json](package.json). The other three DSH plugins are not required. Do not edit host dependencies to bypass compatibility checks.


## First use

1. Open **Settings → System Prompt Injection** to enter the full page directly.
2. Add a unique name and prompt text, then save. For example, name it "Concise answers" with text "Start with the conclusion, then give the necessary supporting details."
3. Select it under Default template. For exceptions, pick another template or No injection directly on the relevant Agent mode row.
4. Open Preview and diagnostics in the advanced section. Choose an Agent Preset (or preview inherited defaults only) to inspect the expected template, source and text.
5. Send the next model request. Check the final assembled prompt or request to confirm injection; panel preview alone does not prove it.


## Preview and request boundary

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark) and (max-width: 640px)" srcset=".github/brand/diagrams/request-boundary-en-mobile-dark.svg">
    <source media="(prefers-color-scheme: dark)" srcset=".github/brand/diagrams/request-boundary-en-dark.svg">
    <source media="(max-width: 640px)" srcset=".github/brand/diagrams/request-boundary-en-mobile-light.svg">
    <img src=".github/brand/diagrams/request-boundary-en-light.svg" alt="Preview versus real injection: page-local preview and the order 50 section at next assembly" width="100%">
  </picture>
</p>

The panel preview estimates expected selection: it is page-local, saves nothing, sends no request and does not infer your current chat target. Actual injection is determined by final assembly or the request. The current mode is resolved through `agentPresets.presetForSession` into a single `user:prompt-inject` section at order 50; a missing service or unresolved reference stops injection instead of falling back. Host Complete Persona still owns the sole final prompt and can exclude this section.

Templates are plaintext in the Profile configuration and enter model requests and session history; forks and backups may include them. Do not store credentials. Switching templates does not retract accepted requests, existing history, or compaction prefixes.


## Attribution and license

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark) and (max-width: 640px)" srcset=".github/brand/diagrams/provenance-en-mobile-dark.svg">
    <source media="(prefers-color-scheme: dark)" srcset=".github/brand/diagrams/provenance-en-dark.svg">
    <source media="(max-width: 640px)" srcset=".github/brand/diagrams/provenance-en-mobile-light.svg">
    <img src=".github/brand/diagrams/provenance-en-light.svg" alt="Attribution lineage: H1a3x original copyright, 379385796-sys maintained adaptation, v1.1.10 minimal host adaptation" width="100%">
  </picture>
</p>

- **Original Author:** [H1a3x](https://github.com/H1a3x) · upstream [H1a3x/dsh-prompt-inject](https://github.com/H1a3x/dsh-prompt-inject)
- **Copyright (c) 2026 H1a3x** · [MIT License](LICENSE) retained verbatim
- **Current Maintainer:** [379385796-sys](https://github.com/379385796-sys) · `package.json` keeps `author: "H1a3x"` and records the maintainer in `contributors`
- Adaptation lineage and change list: [UPSTREAM](docs/UPSTREAM.md); maintenance contribution attribution under the same MIT license: [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md). This repository **is not an official upstream release**.


## FAQ

**I saved a template but it is not applied.** Check the global default and the relevant Agent mode choice, including No injection. Saving affects the next assembly only. A complete persona can exclude this section under host rules.

**Why doesn't a new Agent mode appear immediately?** Modes come from the host roster; reopening settings, reconnecting or refreshing synchronizes them, with additional refresh on host preset-settings events. No universal event covers every plugin registration change, so instant updates are not claimed. New rows inherit the global default.

**What happens when I delete a selected template?** Its global default selection is cleared, and mode choices referencing it become unresolved and stop injection instead of silently inheriting another template.

**How do I resolve a save conflict?** Keep the draft, refresh configuration, review the latest state, and save again rather than repeatedly overwriting from a stale page.

**How do I uninstall?** Preserve any templates you need, then use the manager or `dsh plugin --profile <profile> remove dsh-prompt-inject`. Uninstalling does not retract transmitted content or guarantee removal of retained configuration or history.


## Development and compatibility

The repository ships `lib/` JavaScript directly; `build` checks the shared browser resolver and syntax without UI compilation. After changing `lib/selection.js`, run `node scripts/sync-client-resolver.mjs`; build rejects a stale browser copy. Configure temporary directories and tool caches, then run:

```text
npm run check
```

This checks syntax and existing synthetic regressions without accessing your personal Profile. See [historical host validation](docs/COMPATIBILITY.md) and [changelog](CHANGELOG.md).

See [compatibility](docs/COMPATIBILITY.md) for this round's Windows x64 / DSH Desktop 0.4.0-rc.1 validation scope (host source API check, 24 automated tests, isolated profile install and load check, real Web host start and client bundle registration). In addition, one live-model coexistence run in an isolated DSH 0.4.0-rc.1 Web host with SEKAI Simulator 1.1.1 enabled confirmed that the configured `user:prompt-inject` section reached the system prompt at order 50, the model reply echoed the probe marker, and SEKAI's outbound rule check accepted the request. Desktop GUI and other platforms were not tested.

See [MIT license](LICENSE), [third-party notices](THIRD_PARTY_NOTICES.md), and [upstream record](docs/UPSTREAM.md).
