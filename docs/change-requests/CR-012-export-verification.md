# CR-012 — Every Claude Design export or artifact download is hash-verified before use

| Field | Value |
|---|---|
| ID | CR-012 |
| Title | Export verification: archive sha256 + file count + per-file hashes against an independent file list; incomplete exports rejected |
| Date | 2026-12-07 |
| Author (agent) | Claude Code (CR-drafting subagent, AK-PREP PREP-05) |
| Status | IMPLEMENTED (owner decision CP-2, 2026-12-08: approved with recommended options; applied by `tooling/validators/apply-crs.sh --in-place`) |
| Class | spec-text + process |
| Sources | GAP-001 (rule part), GAP-031, GAP-033 (DS-INT-08), GAP-039 (related); CONFLICT-PREP-001; path analysis F-01; PD-009 |
| Impacted IDs | AK-CORE 14.1, 14.1.1, 15.7; FR-123; plan D0.6; BRS AS-06, TRD TR-07, SRS IR-07 (read, unchanged) |

## 1. Reason

- Path analysis F-01 (`docs/handoffs/2026-12-05-cowork/AK-CORE-PATH-ANALYSIS.md` §3): the AK Default ZIP export (sha256 `e3a919b8…9015129`) omitted 11 files (`package.json`, `package-lock.json`, `tsconfig.json` in `qa/`, `platforms/angular/`, `platforms/expo/`, and both `.gitignore` files); `npm ci`, the QA runner and both typechecks could not run. Nothing in the export showed it was incomplete.
- GAP-031 / CONFLICT-PREP-001: the ZIP now on disk (`ai/AK Default.zip`, sha256 `fc4588e38489082c82599cb80e3e0b32464e9da422a71e5575e33c803d3bbf80`, 631 entries) is a re-zip of the folder, not the original export, and lacks 12 files (brief G12 §4). Two hashes for "the export" exist; only a recorded hash and file list per archive would have made this visible.
- `AK-CORE.md:1733` (15.7) already compares per-file checksums with the manifest, but the manifest travels inside or next to the same export; it cannot detect files that were never listed. No rule records the archive hash or file count, and no rule says that a partial import is forbidden.
- GAP-001 is resolved for this owner (PD-009: AK Default moved to Claude; no other standalone projects), but the rule stays for future exports and for artifact downloads.
- Claude Design facts changed since 14.1 was written. Source: <https://support.claude.com/en/articles/17440474>, fetched 2026-12-07, VERIFIED (`ai/prep/research/removed-source-pages.md`, which replaced the saved page text on 2026-12-27): designs, design systems and decks are artifacts in Claude; the standalone site closes 14 December 2026; design systems and projects are moved with "Move to Claude"; the move cannot be undone and the standalone copy becomes read-only; chats and comments do not move; projects can be downloaded as a ZIP file. The fetched text does not mention a redirect after closure or a "Migrate team design systems" action, which `AK-CORE.md:1454` states (new conflict, see §4).

## 2. Changes

Each hunk is a unified diff (2 lines of context), rebased in the CP-2 fix round onto the tree after all earlier CRs in the canonical order (`INDEX.md`); it applies with plain `git apply` through `tooling/validators/apply-crs.sh` (no `--unidiff-zero`). Line numbers in the prose refer to base `c5b76a4`. Current text of each changed line is the `-` line of its hunk (exact). The manifest fields are inserted after line 1467 and the verification rule after the manifest example (line 1474).

| Location | What changes |
|---|---|
| `AK-CORE.md:1452` | 14.1 heading: re-verified date |
| `AK-CORE.md:1454` | 14.1 facts updated to the 2026-12-07 source; points to verification |
| after `AK-CORE.md:1467` | Manifest gains `archiveSha256` and `fileCount` |
| after `AK-CORE.md:1474` | New "Export verification" rule (4 steps) |
| `AK-CORE.md:1733` | 15.7 step 2: archive hash, file count, whole-archive rejection |
| `AK-CORE-SRS.md:182` | FR-123: same rule as a requirement |
| `AK-Core-Master-Implementation-Plan.md:101` | D0.6: verified wording "Move to Claude" (was "migrate design systems"); acceptance: hash + file count per archive |

````diff
diff --git a/AK-CORE-SRS.md b/AK-CORE-SRS.md
--- a/AK-CORE-SRS.md
+++ b/AK-CORE-SRS.md
@@ -180,5 +180,5 @@ Module-specific requirements (class: C = core, G = gated):
 | FR-121 | The page-map builder shall generate a self-contained `PAGE-MAP.html` from `PAGE-CATALOG.yaml` with platform tabs, master prompt, guide prompts, page prompts with copy buttons, status tracking (localStorage in try/catch, plus JSON export/import), search/filters, coverage metrics and print styles. | FEAT-23 | Must@1.0 | T/D |
 | FR-122 | The catalog validator shall fail when a page lacks id/file/route/roles/states/`requirementRefs`, when IDs or files duplicate, when an unknown key or status value appears, or when a PRD journey step or UI-facing FR maps to no page. | FEAT-23 | Must@1.0 | T |
-| FR-123 | When export archives are placed in `design/inbox/`, `ak design:ingest` shall extract them inside the sandbox rejecting absolute paths, `..` segments, symlinks/hard links, disallowed extensions and archives over the configured file-count, size or compression-ratio limits, compute checksums itself, then validate naming, `ak:*` metadata and the export manifest checksums, import statuses into the catalog, and report missing pages/states. | FEAT-24 | Must@1.0 | T |
+| FR-123 | When export archives are placed in `design/inbox/`, `ak design:ingest` shall extract them inside the sandbox rejecting absolute paths, `..` segments, symlinks/hard links, disallowed extensions and archives over the configured file-count, size or compression-ratio limits, compute the archive SHA-256, the file count and per-file checksums itself and reject the whole archive when a file expected by the owner-recorded file list or `PAGE-CATALOG.yaml` is missing or extra or any checksum differs, then validate naming and `ak:*` metadata, record the verified checksums in the export manifest, import statuses into the catalog, and report missing pages/states. | FEAT-24 | Must@1.0 | T |
 | FR-124 | Design QA shall run, per file × state × theme × direction × viewport: Playwright screenshots in a network-isolated sandbox, horizontal-overflow detection, axe scan, token-compliance parse, touch-target check, and compute the 100-point scorecard with blocker detection. | FEAT-24 | Must@1.0 | T |
 | FR-125 | When a page fails Design QA, the tool shall emit a corrective Claude Design prompt for that page into the refreshed PAGE-MAP. | FEAT-24 | Should@1.0 | T |
diff --git a/AK-CORE.md b/AK-CORE.md
--- a/AK-CORE.md
+++ b/AK-CORE.md
@@ -1456,7 +1456,7 @@ Forbidden in a single release: renaming or dropping a column still read by runni
 # Part 14 — Design System and Claude Design Production
 
-## 14.1 Where Claude Design stands (closure date VERIFIED 3 December 2026 at https://support.claude.com/en/articles/17440474; other behavior re-verified at each project)
+## 14.1 Where Claude Design stands (closure date VERIFIED 3 December 2026 and re-verified 7 December 2026 at https://support.claude.com/en/articles/17440474; other behavior re-verified at each project)
 
-- Claude Design lives inside Claude: new designs, design systems and slide decks are created as **artifacts**. The standalone site (claude.ai/design) closes on **14 December 2026**; afterwards it is read-only and redirects to Claude. Design systems are migrated with "Migrate team design systems"; chats and comments are not migrated; projects that are not migrated must be exported as ZIP archives before the closure.
+- Claude Design lives inside Claude: new designs, design systems and slide decks are created as **artifacts**. The standalone site (claude.ai/design) closes on **14 December 2026**. Design systems and projects move with "Move to Claude"; after a move the standalone copy is read-only for everyone and the move cannot be undone; chats and comments do not move; projects that are not moved must be downloaded (ZIP) before the closure. Every download is verified before use (14.1.1).
 - `/design-sync` and the Claude Design MCP were reported to target the closing standalone site; AK-Core does not depend on them (`AK-CORE-CATALOG.md` Part 8). If a successor integration appears, it enters through the tool adoption process.
 - AK-Core does not depend on Figma (CON-08). The design system source of truth is `design/ak-default/` in this repository (AK Default). Every change to it lands by pull request and is released by an owner-signed tag `ak-default-vX.Y.Z` (14.10). The design system artifact in Claude is a downstream copy that Claude Cowork syncs from the signed release tag; it is never edited as a source, and a change made there comes back as a pull request to `design/ak-default/` before the next sync. Product designs flow: brand inputs → brand layer over AK Default tokens (14.4) → pages built from AK Default (Claude artifacts for review, or Claude Design exports as standalone HTML/ZIP; 14.11) → approved snapshot in `design/approved/<date>/` with checksums and an export manifest.
@@ -1472,4 +1472,6 @@ Forbidden in a single release: renaming or dropping a column still read by runni
   "source": "claude-design-artifact",
   "artifactRef": "<artifact link recorded by the owner>",
+  "archiveSha256": "<64 hex: SHA-256 of the ZIP or download as received>",
+  "fileCount": 1,
   "designSystemVersion": "1.0.0",
   "catalogVersion": 3,
@@ -1480,4 +1482,11 @@ Forbidden in a single release: renaming or dropping a column still read by runni
 ```
 
+Export verification (every Claude Design export or artifact download, before any use):
+
+1. Claude Code computes the SHA-256 of the archive as received, counts its files and computes the SHA-256 of every file itself.
+2. It compares the file list and hashes with an independent expected list: the release `SHA256SUMS` for AK Default (14.10); for page exports, the file list (with hashes, when available) that the owner recorded for the export and the files expected from `PAGE-CATALOG.yaml`. The manifest is not an input to this comparison; it records the result (step 4).
+3. An archive with a missing, extra or mismatching file is rejected as a whole: nothing from it is imported or used, and the owner re-exports. Partial imports are not allowed.
+4. The archive hash, file count and check output are kept as evidence with the intake record; `archiveSha256` and `fileCount` are written to the manifest.
+
 ## 14.2 Inputs from the owner (stage D1 — brand intake)
 
@@ -1767,5 +1776,5 @@ Follow all output rules from the Master Prompt.
 
 1. Owner exports the Claude Design project archive per platform and places the **unextracted** ZIP in `design/inbox/<Platform>/`.
-2. Claude Code runs `ak design:ingest`, which extracts inside the network-isolated sandbox with safeguards (reject absolute paths, `..` segments, symlinks and hard links; limits on file count, per-file and total uncompressed size and compression ratio; allowed extensions only), computes SHA-256 checksums itself and compares them with the manifest, writes the result to `design/claude-design/<Platform>/`, then validates names/metadata, imports status into `PAGE-CATALOG.yaml`, runs Design QA (14.9).
+2. Claude Code runs `ak design:ingest`, which extracts inside the network-isolated sandbox with safeguards (reject absolute paths, `..` segments, symlinks and hard links; limits on file count, per-file and total uncompressed size and compression ratio; allowed extensions only), computes the archive SHA-256, the file count and per-file SHA-256 checksums itself and compares them with the owner-recorded file list and `PAGE-CATALOG.yaml` (14.1.1; the manifest records the result and is never the reference); an incomplete or mismatching archive is rejected as a whole; writes the result to `design/claude-design/<Platform>/`, then validates names/metadata, imports status into `PAGE-CATALOG.yaml`, runs Design QA (14.9).
 3. Missing or failing pages are listed with the exact prompt to re-run (and what to fix) in a refreshed `PAGE-MAP.html`.
 
diff --git a/AK-Core-Master-Implementation-Plan.md b/AK-Core-Master-Implementation-Plan.md
--- a/AK-Core-Master-Implementation-Plan.md
+++ b/AK-Core-Master-Implementation-Plan.md
@@ -100,5 +100,5 @@ Estimated owner time: about 4 hours.
 | D0.4b | Identity and mobile accounts (needed by week 7 and week 20): Google Cloud OAuth client (test), Expo account, Firebase project (FCM), Apple Developer Program (Sign in with Apple, APNs, iOS builds; optional: without it the iOS items become `Should@1.0` and are verified after 1.0), Meta WhatsApp Business test number (optional; SMS/email channels cover OTP otherwise) | Test credentials stored in the password manager; the iOS route recorded (EAS Build of the sandbox app only, by ADR under SEC-04, or deferred) |
 | D0.5 | Repository `ak-core` holds the nine canonical files (it exists before AK-PREP; AK-PREP restructures it per `AK-CORE.md` 3.1) | Files present (`readme.md` lowercase) |
-| D0.6 | Before 14 Dec 2026: export any standalone Claude Design projects you need as ZIP and migrate design systems | Archives stored locally |
+| D0.6 | Before 14 Dec 2026: download any standalone Claude Design projects you need as ZIP and move design systems with "Move to Claude" | Archives stored locally; per archive the sha256 and file count recorded and checked against its file list (AK-CORE 14.1.1) |
 | D0.7 | Open VS Code in the folder, start Claude Code and run the owner's AK-PREP prompt (`docs/handoffs/PROMPT-claude-code-AK-PREP.md`); after AK-PREP closes, paste `MP-ORCH` from `AK-Core-Master-Prompt.md` | AK-PREP closed (`ai/prep/HANDOFF.md`), then AK0 begins |
 
````

## 3. Impact

- Requirements: FR-123 (text); ACC for FR-123 should gain a case "archive missing one listed file → rejected, nothing imported" (follow-up in CR-018 traceability work, not diffed here).
- Manifest schema (`schemas/`, Appendix A, if the 14.1.1 manifest gets a schema): two new fields `archiveSha256` (64 hex) and `fileCount` (integer ≥ 1).
- GAP-039 (who produces `manifest.json`) is decided by CR-025 S08 (`ak design:ingest` writes it). CONFLICT-PREP-022: the first draft of this CR compared hashes "against the manifest", which with S08 would be a circular check. The comparison is now only against the owner-recorded file list and `PAGE-CATALOG.yaml` (14.1.1 step 2, 15.7 step 2, FR-123); the manifest records the result.
- AK Default: the release `SHA256SUMS` (CR-011) is the expected list for any download of the design system from Claude.
- Plan D0.6: for this owner already resolved (PD-009); the acceptance text applies to future projects.
- Effort: 15 minutes for text; `ak design:ingest` implements it at T16.3.

## 4. Risk and rollback

- Risk: an export that legitimately adds files (new pages) is rejected until `PAGE-CATALOG.yaml` lists them; intended — the catalog is updated first (15.2).
- CONFLICT-PREP-011 (`ai/prep/CONFLICTS.md`): `AK-CORE.md:1454` states the standalone site "redirects to Claude" after closure and names a "Migrate team design systems" action; the 2026-12-07 source names "Move to Claude" / "Move team design systems" and says nothing about a redirect. This CR rewrites 1454 to the verified wording.
- Rollback: reverse the diff.

## 5. Options

| Option | Consequence |
|---|---|
| **A. Whole-archive rejection against an independent list (this CR) — recommended** | Catches dropped files like F-01; no partial state |
| B. Import what verifies, report the rest | Faster iteration, but a half-imported export can pass Design QA with missing pages hidden |
| C. Manifest-only check (today's text) | Misses files absent from both archive and manifest (the F-01 case); circular once the ingest writes the manifest (CONFLICT-PREP-022) |

## 6. Verification

```bash
tooling/validators/apply-crs.sh   # all CRs in canonical order, plain git apply, temp copy (before applying)
grep -n 'archiveSha256\|Export verification\|rejected as a whole' AK-CORE.md AK-CORE-SRS.md   # after
grep -c 'redirects to Claude' AK-CORE.md                                # after: expect 0
# rule demo on the known case (expected: FAILED lines for the 12 missing files)
# sha256sum -c design/ak-default/governance/history/SHA256SUMS-1.4.0.txt run inside an extraction of "ai/AK Default.zip"
```
