# CR-012 — Every Claude Design export or artifact download is hash-verified before use

| Field | Value |
|---|---|
| ID | CR-012 |
| Title | Export verification: archive sha256 + file count + per-file hashes against an independent file list; incomplete exports rejected |
| Date | 2026-12-07 |
| Author (agent) | Claude Code (CR-drafting subagent, AK-PREP PREP-05) |
| Status | PROPOSED |
| Class | spec-text + process |
| Sources | GAP-001 (rule part), GAP-031, GAP-033 (DS-INT-08), GAP-039 (related); CONFLICT-PREP-001; path analysis F-01; PD-009 |
| Impacted IDs | AK-CORE 14.1, 14.1.1, 15.7; FR-123; plan D0.6; BRS AS-06, TRD TR-07, SRS IR-07 (read, unchanged) |

## 1. Reason

- Path analysis F-01 (`docs/handoffs/2026-12-05-cowork/AK-CORE-PATH-ANALYSIS.md` §3): the AK Default ZIP export (sha256 `e3a919b8…9015129`) omitted 11 files (`package.json`, `package-lock.json`, `tsconfig.json` in `qa/`, `platforms/angular/`, `platforms/expo/`, and both `.gitignore` files); `npm ci`, the QA runner and both typechecks could not run. Nothing in the export showed it was incomplete.
- GAP-031 / CONFLICT-PREP-001: the ZIP now on disk (`ai/AK Default.zip`, sha256 `fc4588e38489082c82599cb80e3e0b32464e9da422a71e5575e33c803d3bbf80`, 631 entries) is a re-zip of the folder, not the original export, and lacks 12 files (brief G12 §4). Two hashes for "the export" exist; only a recorded hash and file list per archive would have made this visible.
- `AK-CORE.md:1733` (15.7) already compares per-file checksums with the manifest, but the manifest travels inside or next to the same export; it cannot detect files that were never listed. No rule records the archive hash or file count, and no rule says that a partial import is forbidden.
- GAP-001 is resolved for this owner (PD-009: AK Default moved to Claude; no other standalone projects), but the rule stays for future exports and for artifact downloads.
- Claude Design facts changed since 14.1 was written. Source: https://support.claude.com/en/articles/17440474, fetched 2026-12-07, VERIFIED (`ai/prep/research/source-claude-design-move-2026-12-07.txt`): designs, design systems and decks are artifacts in Claude; the standalone site closes 14 December 2026; design systems and projects are moved with "Move to Claude"; the move cannot be undone and the standalone copy becomes read-only; chats and comments do not move; projects can be downloaded as a ZIP file. The fetched text does not mention a redirect after closure or a "Migrate team design systems" action, which `AK-CORE.md:1454` states (new conflict, see §4).

## 2. Changes

Zero-context hunks against branch `agent/claude/ak-prep`; apply with `git apply --unidiff-zero`. Current text of each changed line is the `-` line of its hunk (exact). Lines 1467 and 1472–1474 are unchanged anchors (the anchor is three lines because a lone ```` ``` ```` is not unique).

| Location | What changes |
|---|---|
| `AK-CORE.md:1452` | 14.1 heading: re-verified date |
| `AK-CORE.md:1454` | 14.1 facts updated to the 2026-12-07 source; points to verification |
| after `AK-CORE.md:1467` | Manifest gains `archiveSha256` and `fileCount` |
| after `AK-CORE.md:1474` | New "Export verification" rule (4 steps) |
| `AK-CORE.md:1733` | 15.7 step 2: archive hash, file count, whole-archive rejection |
| `AK-CORE-SRS.md:182` | FR-123: same rule as a requirement |
| `AK-Core-Master-Implementation-Plan.md:101` | D0.6 acceptance: hash + file count per archive |

````diff
--- a/AK-CORE.md
+++ b/AK-CORE.md
@@ -1452,1 +1452,1 @@
-## 14.1 Where Claude Design stands (closure date VERIFIED 3 December 2026 at https://support.claude.com/en/articles/17440474; other behavior re-verified at each project)
+## 14.1 Where Claude Design stands (closure date VERIFIED 3 December 2026 and re-verified 7 December 2026 at https://support.claude.com/en/articles/17440474; other behavior re-verified at each project)
@@ -1454,1 +1454,1 @@
-- Claude Design lives inside Claude: new designs, design systems and slide decks are created as **artifacts**. The standalone site (claude.ai/design) closes on **14 December 2026**; afterwards it is read-only and redirects to Claude. Design systems are migrated with "Migrate team design systems"; chats and comments are not migrated; projects that are not migrated must be exported as ZIP archives before the closure.
+- Claude Design lives inside Claude: new designs, design systems and slide decks are created as **artifacts**. The standalone site (claude.ai/design) closes on **14 December 2026**. Design systems and projects move with "Move to Claude"; after a move the standalone copy is read-only for everyone and the move cannot be undone; chats and comments do not move; projects that are not moved must be downloaded (ZIP) before the closure. Every download is verified before use (14.1.1).
@@ -1467,1 +1467,3 @@
-  "artifactRef": "<artifact link recorded by the owner>",
+  "artifactRef": "<artifact link recorded by the owner>",
+  "archiveSha256": "<64 hex: SHA-256 of the ZIP or download as received>",
+  "fileCount": 1,
@@ -1472,3 +1474,10 @@
-  ]
-}
-```
+  ]
+}
+```
+
+Export verification (every Claude Design export or artifact download, before any use):
+
+1. Claude Code computes the SHA-256 of the archive as received, counts its files and computes the SHA-256 of every file itself.
+2. It compares the file list and hashes with an independent expected list: the release `SHA256SUMS` for AK Default (14.10); for page exports, the files expected from `PAGE-CATALOG.yaml` and the manifest.
+3. An archive with a missing, extra or mismatching file is rejected as a whole: nothing from it is imported or used, and the owner re-exports. Partial imports are not allowed.
+4. The archive hash, file count and check output are kept as evidence with the intake record; `archiveSha256` and `fileCount` are written to the manifest.
@@ -1733,1 +1742,1 @@
-2. Claude Code runs `ak design:ingest`, which extracts inside the network-isolated sandbox with safeguards (reject absolute paths, `..` segments, symlinks and hard links; limits on file count, per-file and total uncompressed size and compression ratio; allowed extensions only), computes SHA-256 checksums itself and compares them with the manifest, writes the result to `design/claude-design/<Platform>/`, then validates names/metadata, imports status into `PAGE-CATALOG.yaml`, runs Design QA (14.9).
+2. Claude Code runs `ak design:ingest`, which extracts inside the network-isolated sandbox with safeguards (reject absolute paths, `..` segments, symlinks and hard links; limits on file count, per-file and total uncompressed size and compression ratio; allowed extensions only), computes the archive SHA-256, the file count and per-file SHA-256 checksums itself and compares them with the manifest and the expected file list (14.1.1); an incomplete or mismatching archive is rejected as a whole; writes the result to `design/claude-design/<Platform>/`, then validates names/metadata, imports status into `PAGE-CATALOG.yaml`, runs Design QA (14.9).
--- a/AK-CORE-SRS.md
+++ b/AK-CORE-SRS.md
@@ -182,1 +182,1 @@
-| FR-123 | When export archives are placed in `design/inbox/`, `ak design:ingest` shall extract them inside the sandbox rejecting absolute paths, `..` segments, symlinks/hard links, disallowed extensions and archives over the configured file-count, size or compression-ratio limits, compute checksums itself, then validate naming, `ak:*` metadata and the export manifest checksums, import statuses into the catalog, and report missing pages/states. | FEAT-24 | Must@1.0 | T |
+| FR-123 | When export archives are placed in `design/inbox/`, `ak design:ingest` shall extract them inside the sandbox rejecting absolute paths, `..` segments, symlinks/hard links, disallowed extensions and archives over the configured file-count, size or compression-ratio limits, compute the archive SHA-256, the file count and per-file checksums itself and reject the whole archive when an expected file is missing or extra or any checksum differs, then validate naming, `ak:*` metadata and the export manifest checksums, import statuses into the catalog, and report missing pages/states. | FEAT-24 | Must@1.0 | T |
--- a/AK-Core-Master-Implementation-Plan.md
+++ b/AK-Core-Master-Implementation-Plan.md
@@ -101,1 +101,1 @@
-| D0.6 | Before 14 Dec 2026: export any standalone Claude Design projects you need as ZIP and migrate design systems | Archives stored locally |
+| D0.6 | Before 14 Dec 2026: export any standalone Claude Design projects you need as ZIP and migrate design systems | Archives stored locally; per archive the sha256 and file count recorded and checked against its file list (AK-CORE 14.1.1) |
````

## 3. Impact

- Requirements: FR-123 (text); ACC for FR-123 should gain a case "archive missing one listed file → rejected, nothing imported" (follow-up in CR-018 traceability work, not diffed here).
- Manifest schema (`schemas/`, Appendix A, if the 14.1.1 manifest gets a schema): two new fields `archiveSha256` (64 hex) and `fileCount` (integer ≥ 1).
- GAP-039 (who produces `manifest.json`) stays open; this CR does not decide it. Step 2 deliberately uses `PAGE-CATALOG.yaml` as the independent list for page exports so the check does not depend only on a manifest from the same archive.
- AK Default: the release `SHA256SUMS` (CR-011) is the expected list for any download of the design system from Claude.
- Plan D0.6: for this owner already resolved (PD-009); the acceptance text applies to future projects.
- Effort: 15 minutes for text; `ak design:ingest` implements it at T16.3.

## 4. Risk and rollback

- Risk: an export that legitimately adds files (new pages) is rejected until `PAGE-CATALOG.yaml` lists them; intended — the catalog is updated first (15.2).
- New conflict (not in `ai/prep/CONFLICTS.md`): `AK-CORE.md:1454` states the standalone site "redirects to Claude" after closure and names a "Migrate team design systems" action; the 2026-12-07 source names "Move to Claude" / "Move team design systems" and says nothing about a redirect. This CR rewrites 1454 to the verified wording.
- Rollback: reverse the diff.

## 5. Options

| Option | Consequence |
|---|---|
| **A. Whole-archive rejection against an independent list (this CR) — recommended** | Catches dropped files like F-01; no partial state |
| B. Import what verifies, report the rest | Faster iteration, but a half-imported export can pass Design QA with missing pages hidden |
| C. Manifest-only check (today's text) | Misses files absent from both archive and manifest (the F-01 case) |

## 6. Verification

```bash
f=$(mktemp); awk '/^````diff$/{f=1;next}/^````$/{f=0}f' docs/change-requests/CR-012-export-verification.md > "$f"
git apply --unidiff-zero --check "$f"                                   # before applying
grep -n 'archiveSha256\|Export verification\|rejected as a whole' AK-CORE.md AK-CORE-SRS.md   # after
grep -c 'redirects to Claude' AK-CORE.md                                # after: expect 0
# rule demo on the known case (expected: FAILED lines for the 12 missing files)
# sha256sum -c design/ak-default/governance/history/SHA256SUMS-1.4.0.txt run inside an extraction of "ai/AK Default.zip"
```
