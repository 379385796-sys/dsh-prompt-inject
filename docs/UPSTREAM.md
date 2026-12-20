# Upstream and local adaptation

Current maintained version: **0.1.11**. Current host/peer scope is documented in [compatibility](COMPATIBILITY.md); the adaptation lineage below is historical.

The 2026-12-20 **0.1.11** release is a documentation-only erratum superseding 0.1.10 and 0.1.9. It corrects the host package identity still misstated in 0.1.10 documentation: the verified host is Windows x64 DSH Desktop **0.3.0-rc.4** — upstream release tag `dsh-v0.3.0-rc.4`; public npm host package `@deepseek-ai/dsh@0.3.0-rc.4` (npm `latest`/`next`); installed desktop runtime package `@deepseek-ai/dsh-desktop-runtime@0.3.0-rc.4` (not separately published on npm). `@deepseek-ai/dsh-desktop` is only the private workspace app name in the official repository (`apps/desktop/package.json`); npm registry has no public `@deepseek-ai/dsh-desktop` or `@deepseek-ai/dsh-desktop-runtime` package (both 404). No code, dependency or compatibility change is included; `lib/` is byte-identical to 0.1.9 and 0.1.10. The 0.1.9 and 0.1.10 tags, Release IDs and assets remain frozen as history; 0.1.10 is marked superseded at the top of its Release notes with its original notes preserved, and 0.1.9 was already marked superseded. The frozen 0.1.9 and 0.1.10 tgz files still contain their old wording. The 0.1.9 adaptation itself — DSH rc.4 declarations and peers, removal of the legacy session-projection fallback, and the host source/API checks — remains recorded in [CHANGELOG](../CHANGELOG.md) and [compatibility](COMPATIBILITY.md).

Upstream: https://github.com/H1a3x/dsh-prompt-inject

Copyright (c) 2026 H1a3x. MIT license retained verbatim. Local history records imported upstream 0.1.0 at 1db45ed7e47e291e7c4bb6889c671faebd4843ea, then adaptation commits b2e5df157b72ee7c383ded467d4aa07fe865faa8 and 17a7307864da184c547b4bf83b09c36dde273e2e. These are local provenance commit IDs, not claimed to be upstream GitHub commits.

The historical 0.1.1-rc.3.0 adaptation introduced native volatile Config/ConfigForms, revision-safe editing, shared client-style lifecycle cleanup, and clearer template timing, complete-persona, privacy, and workspace-key semantics. Display metadata was added separately.

The new repository uses an audited clean import, not a claim that upstream code is original. A native GitHub Fork is preferred if it can be established without importing unreviewed upstream history. Otherwise maintain this clearly attributed derivative and contribute focused fixes upstream after separate authorization. No independent market entry is proposed.

The 0.1.2-rc.5 maintenance changes the settings entry and information layout, adds configuration-based expected preview using the same pure selection rules as the Host, and strengthens failed-refresh acknowledgement without changing template data or injection semantics.

The 0.1.3-rc.5 maintenance changes only settings spacing and presentational classes. Upstream attribution and license remain unchanged.

The 0.1.4-rc.5 maintenance by 379385796-sys carries forward the accepted RC5 adaptation and UI, then adds per-Agent three-state template selection, safe legacy-exclusion migration, localized live-roster row settings and targeted request-boundary validation. Earlier unshipped candidates explored exclusions and cards; only the final 0.1.4-rc.5 is published. H1a3x remains the original author.

## Continuing maintenance and contribution attribution

Original Author: H1a3x. Current Maintainer: 379385796-sys ([public profile](https://github.com/379385796-sys)). package.json keeps H1a3x as author and records the current maintainer in contributors. The original LICENSE is byte-for-byte retained. Maintenance-only contribution attribution is recorded separately in THIRD_PARTY_NOTICES.md under the same MIT license; it does not assert authorship or ownership of upstream work. CHANGELOG distinguishes prior compatibility work, UI maintenance and new selection-model features to support reuse and future handover.
