# G12 — `ai/` folder (Cowork outputs, handoffs, ZIP)

| Field | Value |
|---|---|
| Date | 2026-12-07 |
| Author | spec-reader subagent (read-only; only this file written) |
| Scope | `ai/Claude outputs/` (15 files), `ai/handoffs/` (9 files incl. `ai/handoffs/ai/`), `ai/AK Default.zip` |
| Out of scope | `ai/AK_Default_Design_System/` (used only as hash reference), `ai/prep/` |
| Method | `sha256sum` on every scoped file; DS tree hashed (631 files) and joined with `SHA256SUMS-ak-default-1.4.0.txt` (526 lines) under `LC_ALL=C`; ZIP listed with `unzip -l` / `unzip -Z1` and its CRC32s compared in-memory against the DS tree (no extraction) |

Abbreviations: **DS** = `ai/AK_Default_Design_System/`, **CO** = `ai/Claude outputs/`, **HO** = `ai/handoffs/`, **LIST** = `CO/SHA256SUMS-ak-default-1.4.0.txt`.

## 1. File table

Hashes are full sha256 (first 16 hex shown; full values reproducible with `sha256sum`). "Dup-of" proven by identical sha256.

| # | Path | Size | sha256 (16) | Purpose | Author / date stated | Dup-of (sha256 proof) | Proposed action | Reason |
|---|---|---:|---|---|---|---|---|---|
| 1 | CO/AK-CORE-PATH-ANALYSIS.md | 9233 | a6765df1ad458827 | Integration analysis: F-01…F-04, CF-DS-01…06, placement, ADR-DS proposal, sequence, owner decisions | Claude (Cowork), 2026-12-05, PROPOSED | unique | keep → `docs/handoffs/` (or `HO/` per its own references) | Only source of CF-DS-01…06 and F-01…F-04; referenced by AK-PREP prompt L89/L224 |
| 2 | CO/codex-findings.schema.json | 2541 | b949c6d4293cbef3 | JSON Schema for Codex audit output (P21 specialised) | none | unique | keep → `schemas/` or `tooling/agents/schemas/` next to A.2; reconcile (finding G12-06) | Needed by audit run (AK-PREP L266-268) |
| 3 | CO/codex-prompt-ak-default-1.4.0-audit.txt | 5315 | 48c79754ec6fafbf | Codex audit prompt, 10 scope areas | none (date 2026-12-05 in text) | unique | keep → `docs/handoffs/` (update paths/version per AK-PREP L266) | Source of the 10 scope areas |
| 4 | CO/design-system.json | 620 | 387434a66fd18598 | Claude Design project metadata (v3, namespace AKDefault, lastChange 2026-12-05) | lastChange.by owner, 2026-12-05, via Cowork | = LIST `design-system.json` | restore-to-DS `design-system.json`, then delete | Missing from DS (§2) |
| 5 | CO/gitignore | 14 | 4d56952b0fb13bf8 | `node_modules/` | — | = LIST `platforms/expo/.gitignore`; = HO/.gitignore | restore-to-DS `platforms/expo/.gitignore` (rename with dot), then delete | Missing from DS; dot lost in export |
| 6 | CO/governance.md | 31528 | e62e8993dd5f025f | DS governance doc | — | = DS `governance/governance.md` (and LIST) | delete-after-copy (copy already in DS) | Exact duplicate |
| 7 | CO/gov.md.tpl | 31534 | c648aede2a5a70fa | DS governance template | — | = DS `source/templates/gov.md.tpl` (and LIST) | delete-after-copy | Exact duplicate |
| 8 | CO/HANDOFF-claude-code-ak-default-integration.md | 8787 | fa11e43f31007af3 | Prompt + DS-INT-01…08 for Claude Code | Claude (Cowork), 2026-12-05, PLANNED | unique | keep (archive) → `docs/handoffs/` marked SUPERSEDED by AK-PREP prompt L89 | Superseded but holds unique items (§3.5) |
| 9 | CO/HANDOFF-codex-ak-default-1.4.0-audit.md | 5068 | 2bb38fbd5923167a | How to run the Codex audit (profile, flags, output path) | 2026-12-05 | unique | keep → `docs/handoffs/` (merge run recipe into `tooling/codex/` docs when adapter exists) | Run recipe + triage split |
| 10 | CO/package.json | 827 | eb70a8aba1d077e5 | QA runner manifest (engines node >=22.18) | — | = LIST `qa/package.json` | restore-to-DS `qa/package.json`, then delete | Missing from DS |
| 11 | CO/package-lock.json | 2794 | 5c2904792a36f31f | QA runner lockfile | — | = LIST `qa/package-lock.json` | restore-to-DS `qa/package-lock.json`, then delete | Missing from DS |
| 12 | CO/qa-report.md | 53979 | 09fd842d1f87da28 | DS QA report | — | = DS `governance/qa-report.md` (and LIST) | delete-after-copy | Exact duplicate |
| 13 | CO/README.md | 14544 | 04d734d8455087ce | DS README | — | = DS `README.md` (and LIST) | delete-after-copy | Exact duplicate |
| 14 | CO/SHA256SUMS-ak-default-1.4.0.txt | 50943 | f9c299cded985813 | Integrity list, 526 entries | — | unique | keep → `design/ak-default/` (as historical 1.4.0 list) until a regenerated list replaces it (AK-PREP L264) | Only integrity reference for 1.4.0 |
| 15 | CO/tsconfig.json | 322 | 81794bdc0cf7dbd9 | QA runner tsconfig | — | = LIST `qa/tsconfig.json` | restore-to-DS `qa/tsconfig.json`, then delete | Missing from DS |
| 16 | HO/.gitignore | 14 | 4d56952b0fb13bf8 | `node_modules/` | — | = LIST `platforms/expo/.gitignore`; = CO/gitignore | restore-to-DS `platforms/expo/.gitignore` (either source), then delete | Missing from DS |
| 17 | HO/package.json | 546 | 4a13df15622a0446 | Expo kit manifest (version 1.4.0) | — | = LIST `platforms/expo/package.json` | restore-to-DS, then delete | Missing from DS |
| 18 | HO/package-lock.json | 247264 | b4d6482e1728aad0 | Expo kit lockfile | — | = LIST `platforms/expo/package-lock.json` | restore-to-DS, then delete | Missing from DS |
| 19 | HO/.tsconfig.json | 656 | 27f6f182feed9270 | Angular tsconfig (misnamed with leading dot) | — | = LIST `platforms/angular/tsconfig.json`; = HO/ai/tsconfig.json | delete-after-copy (use HO/ai/tsconfig.json as restore source) | Duplicate, wrong name |
| 20 | HO/tsconfig.json | 344 | 498e6a4e79ebee31 | Expo kit tsconfig | — | = LIST `platforms/expo/tsconfig.json` | restore-to-DS, then delete | Missing from DS |
| 21 | HO/ai/gitignore | 20 | 790e3169bc19b046 | `node_modules/` + `dist/` | — | = LIST `platforms/angular/.gitignore` | restore-to-DS `platforms/angular/.gitignore` (add dot), then delete | Missing from DS |
| 22 | HO/ai/package.json | 838 | ae95d906510b9cf0 | Angular kit manifest (version 1.4.0) | — | = LIST `platforms/angular/package.json` | restore-to-DS, then delete | Missing from DS |
| 23 | HO/ai/package-lock.json | 35916 | 6b6c0b44b956ebdb | Angular kit lockfile | — | = LIST `platforms/angular/package-lock.json` | restore-to-DS, then delete | Missing from DS |
| 24 | HO/ai/tsconfig.json | 656 | 27f6f182feed9270 | Angular kit tsconfig | — | = LIST `platforms/angular/tsconfig.json`; = HO/.tsconfig.json | restore-to-DS, then delete | Missing from DS |
| 25 | ai/AK Default.zip | 3.3 MB | fc4588e38489082c | Re-zip of the DS tree (§4) | entries dated 2026-12-06 21:08 | content = DS tree (631/631 CRC32 match) | delete-after-copy: keep only in backup; record sha256 (AK-PREP L198-199); already git-ignored by `.gitignore:9 *.zip` | Redundant with DS; not the original export |

Tally: 4 exact DS duplicates (6, 7, 12, 13); 13 restore sources covering 12 DS files (2 extra duplicates: 5/16 and 19/24); 7 unique keep files (1, 2, 3, 8, 9, 14 + ZIP as backup-only). Note the folder names are inverted relative to content: `HO/` holds DS platform files, `CO/` holds the Cowork handoff docs that every reference calls `ai/handoffs/...`.

## 2. The 12 DS restorations

All 12 LIST entries absent from DS (`comm -23` of LIST names vs DS names = exactly these 12; no hash mismatches among the 514 shared names).

| # | DS target | LIST sha256 | Byte-identical source | Match |
|---|---|---|---|---|
| 1 | design-system.json | 387434a66fd185987b6069c7178c0b5bcf3065a6c77ab320f6941fd64d2261d3 | `CO/design-system.json` | yes |
| 2 | platforms/angular/.gitignore | 790e3169bc19b046fe55ba1da6d13b976c28363c8c00462a2195fe5faf260910 | `HO/ai/gitignore` | yes |
| 3 | platforms/angular/package-lock.json | 6b6c0b44b956ebdbdec43eb0b7ff99048e1a37af1411d756e14df6fcdceb0f77 | `HO/ai/package-lock.json` | yes |
| 4 | platforms/angular/package.json | ae95d906510b9cf045255068251712d7bd363d638ff76d42c97f87943912b7d1 | `HO/ai/package.json` | yes |
| 5 | platforms/angular/tsconfig.json | 27f6f182feed9270af58749f60fe62d4cc9b0d393a06172ac86e9f2a7f66d8da | `HO/ai/tsconfig.json` (also `HO/.tsconfig.json`) | yes (both) |
| 6 | platforms/expo/.gitignore | 4d56952b0fb13bf8f9b6c13a6d4c34a075bac3af447636a1df4335d7576e2f97 | `HO/.gitignore` (also `CO/gitignore`) | yes (both) |
| 7 | platforms/expo/package-lock.json | b4d6482e1728aad04ce96d274c423b5ad8c8e864a15539d28e7f82018dd12a32 | `HO/package-lock.json` | yes |
| 8 | platforms/expo/package.json | 4a13df15622a0446f7e79c10c7c1e32c72d7646a4fcaa4b15f2cfd8ab9fa4c58 | `HO/package.json` | yes |
| 9 | platforms/expo/tsconfig.json | 498e6a4e79ebee3120001e6d8bc42a7545c9155da1d6f54cf017575f00b15afb | `HO/tsconfig.json` | yes |
| 10 | qa/package-lock.json | 5c2904792a36f31f34554eed903268c8cebd3b7d90b5b6f009a5ed5ae921599a | `CO/package-lock.json` | yes |
| 11 | qa/package.json | eb70a8aba1d077e5233ed324eff84144f3b88775ffbf9c6034094de6c002046e | `CO/package.json` | yes |
| 12 | qa/tsconfig.json | 81794bdc0cf7dbd9a4c380465569425906349fe22aaa1be27754831949adcdb8 | `CO/tsconfig.json` | yes |

After restoring, `sha256sum -c LIST` from DS should pass for all 526 entries (not run: read-only task). DS also holds 117 files NOT covered by LIST: `api/components/*` (111), `api/tokens.md`, `archived/source/{build.py,checks.py,colorlib.py,model.py}`, `manifest.json` — these are unverified by any hash list (finding G12-04).

## 3. Cowork handoffs

### 3.1 AK-CORE-PATH-ANALYSIS.md (Claude Cowork, 2026-12-05, PROPOSED, self-declared not an independent reviewer, L6)

- Bottom line (L12-14): AK-Core at AK0; AK Default 1.4.0 owner-approved 2026-12-05 (88/100 vs bar 85, L23); do not reorder the plan; vendor as pinned input to AK6; time-critical: Claude Design closure 14 Dec 2026, incomplete ZIP export, Codex audit now.
- Findings: F-01 major ZIP omitted 11 files, ZIP sha256 `e3a919b8…9015129` (L31); F-02 minor export adds `api/`, `manifest.json`, keeps `archived/` → vendor without `archived/` (L32); F-03 minor `foundations/08-locale.md` embeds Node patch version → exclude that line from rebuild comparison (L33); F-04 info do not commit ZIP (L34).
- Conflicts and proposed dispositions (L40-45):

| ID | Line | Conflict | Proposed disposition | Still holds today? |
|---|---|---|---|---|
| CF-DS-01 | L40 | AGENTS.md rule 1 "design track only after DATA_FROZEN" vs DS existing at AK0 | Rule governs product design; vendoring a brand-neutral kernel asset is not design-track work; AK6 consumes it (T15.1); record ADR | yes (AGENTS.md rule 1 unchanged) |
| CF-DS-02 | L41 | AK-CORE 14.4 `button.primary.bg.hover` vs DS `bg-hover` (C-01) | Adopt DS naming via CR (P20) | yes — AK-CORE.md:1499 |
| CF-DS-03 | L42 | AK-CORE 14.4 + P31 three modes vs DS four (incl. `hc-dark`, C-03) | Update 14.4 and P31 to 4 modes | yes — AK-CORE.md:1500, Master-Prompt:913 |
| CF-DS-04 | L43 | AK-CORE 14.6 `00-00_guide-index…00-10_accessibility-rtl` vs DS C-06 `00-00-index…00-10-accessibility-qa` (owner decision 2026-12-04) | Owner already chose C-06; update 14.6 via CR | yes — AK-CORE.md:1520, 1530 |
| CF-DS-05 | L44 | C-02 resolver is only input to `libs/shared/design-tokens`; C-04 resolver version `2025.10`; C-07 self-host WOFF2, no Google Fonts (CSP 19.2, budgets 16.3) | Same CR as CF-DS-02 (text in DS `governance/qa-report.md` §5) | partially: grep finds no `resolver`/`2025.10` in AK-CORE.md — a gap (missing rule) rather than a contradiction |
| CF-DS-06 | L45 | readme Node 24 LTS vs DS Node >= 22.18, verified on 22.23.x | Re-run evidence on Node 24 at AK3 | yes — readme.md:50, AK-CORE.md:2692; `CO/package.json` L6-7 `"node": ">=22.18"` |

- Placement (L49-53): `design/ak-default/1.4.0/` + `VENDOR.md` + `CURRENT` text file — superseded by AK-PREP prompt L190 (`design/ak-default/` as source of truth, renumber to 1.0.0 at L251).
- ADR-DS-0001 options A (vendor now, recommended) / B (ignore, rebuild via P31) / C (start `libs/` now, violates stage order) (L57-60). Owner decisions (L85-88): ADR option A; CF-DS-04; run Codex audit now. Risks table L92-98 (same-model QA bias; no screen-reader/device evidence yet).

### 3.2 HANDOFF-codex-ak-default-1.4.0-audit.md (2026-12-05)

Run recipe for a read-only Codex audit: model `gpt-6.2-astra`, effort `max`, sandbox read-only (L16-20); optional interactive Ultra pass saved as `…-ultra.json` (L22, L49); `~/.codex/config.toml` profile `ak-audit` with `approval_policy = "never"` (L26-32); `codex exec --output-schema … -o ai/reviews/2026-12-05-codex-ak-default-1.4.0.json` (L38-45) with fallback to raw text (L47). Triage rule: blocker/major → fixes by author in next DS version, re-vendored and re-verified; minor/nit → backlog; Codex never edits; owner decides (L53-55). Acceptance criteria 1-5 (L63-68): validates against schema, every finding has file/line/evidence/testToProve, integrity result reported, all 10 areas covered, reviewer fields truthful. All paths point to `ai/handoffs/…` and `./AK_Design_System/` (stale, G12-02).

### 3.3 codex-prompt-ak-default-1.4.0-audit.txt — 10 scope areas (L20-48)

1. Claims vs reality (qa-report §11-12, governance status rows; list unreproducible claims).
2. Token pipeline (`source/model.ts`, `build.ts`, `checks.ts`, `color.ts` → tokens.css, DTCG 2025.10 resolver, Expo theme; 4 modes × 3 densities; contrast math; vacuous gates).
3. Components CSS (logical properties/RTL, forced-colors focus, reduced motion, cascade layers, z-index, targets >= 24 px).
4. QA runner `qa/run.ts` (blind spots, thresholds 4.5/3/3, timing races, hover/pressed compositing, `qa/accepted.json`).
5. Angular kit (Angular/CDK 22.3.2: tabs, alertdialog, toasts, busy/pressed, describedby, signals, leaks, SSR).
6. Expo kit (SDK 58.1.1, RN 0.88.1, React 19.3.0: a11y roles, RTL, Arabic font resolver, theme by mode, targets >= 48).
7. Locale (`exports/locale/format.ts`, `08-locale.md`: `-u-nu-latn`, en-GB h12 per DS-50, Hijri).
8. Supply chain (all package.json/lock under qa/ and platforms/: exact pins, install scripts, integrity fields).
9. Docs consistency (README, foundations, component READMEs, prompt-digest, governance; overclaiming statuses).
10. Fitness for AK-Core (T15.1 DTCG-only input; AK-CORE 14.1.1, 14.6, 16.3, 19.2, 29.1).

Out of scope: visual taste, new components, `archived/` (L51-52). Output JSON ids `CX-NN`, severity definitions L55-58.

### 3.4 codex-findings.schema.json vs P21 / AK-CORE A.2

| Aspect | codex-findings.schema.json | P21 text (Master-Prompt L725-727) | A.2 `review-findings.schema.json` (AK-CORE.md:2801-2830) |
|---|---|---|---|
| Top-level required | reviewer, scope, summary, findings, claimsNotReproduced, checkedClean | findings[] | summary, findings |
| `summary` | object {blocker, major, minor, nit: int; verdict enum fit-for-AK6-input/fit-with-fixes/not-fit} | — | **string** |
| finding required | id, severity, area, file, line, title, evidence, recommendation, testToProve, confidence (all 10) | id, severity, file, line, title, evidence, recommendation, testToProve | id, severity, title, evidence, recommendation (file, line, testToProve optional) |
| `id` | pattern `^CX-[0-9]{2,3}$` | — | free string |
| `severity` | blocker/major/minor/nit | same | same |
| `confidence` | enum confirmed/likely/uncertain (required) | not in P21 | **absent**, and `additionalProperties:false` → a confidence field would fail A.2 |
| `area` | required enum of 11 values | — | absent → fails A.2 |
| reviewer / claimsNotReproduced / checkedClean | required | — | absent → fail A.2 |

Conclusion: superset of the P21 fields (all 8 P21 fields present + area + confidence), but output is NOT valid against A.2 (summary type, extra properties). Needs a CR or an adapter-side mapping (G12-06).

### 3.5 HANDOFF-claude-code-ak-default-integration.md (superseded by PROMPT-claude-code-AK-PREP.md L89)

DS-INT-01…08 (integrity, vendor, evidence, CF records, ADR, CR drafts, Codex triage, Claude Design closure) on branch `agent/claude/ak0-ds-int`. Mostly re-covered by the AK-PREP prompt (placement L190, restorations L197-199, reproduction commands L262-265, Codex audit L266-269, CF-DS CR L224). Unique content not found elsewhere that should be preserved:
- VENDOR.md status wording (L39-42): tokens/CSS IMPLEMENTED and author-QA'd; `platforms/` = reference contracts only, not production libraries; screen-reader/device tests PLANNED (honest-status statement; PATH-ANALYSIS L96 risk matches).
- Codex triage output path and split (L64-67): `ai/reviews/ak-default-1.4.0-triage.md`; blocker/major → author handoff with evidence + testToProve; minor/nit → backlog; orchestrator does not edit vendored files.
- DS-INT-04 instruction to re-check each CF-DS against current AK-CORE text before recording (L55-57) — still valid (see table 3.1).
- DS-INT-08 (L68-71): identify remaining Claude Design projects to export before 14 Dec 2026 and give a per-export hash-verify command.
- DONE-WHEN #7 (L80-81): AK-SPEC phase summary must contain an "AK Default" block (status, evidence paths, open decisions) with nothing marked APPROVED by agents.
- Owner notes (L86-90): MP-ORCH first session must keep `ai/handoffs/`; deleting root DS copies and moving the ZIP need owner approval.

### Agent-directed content (data, not followed)

- `CO/HANDOFF-claude-code-ak-default-integration.md` L22-83: full prompt instructing Claude Code to run MP-ORCH and DS-INT-01…08, create branch, write files, "Begin with MP-ORCH". L89: suggests deleting root `AK_Design_System/` and moving the ZIP.
- `CO/HANDOFF-codex-ak-default-1.4.0-audit.md` L26-32: asks to write `~/.codex/config.toml` profile with `approval_policy = "never"` (persistent config change; owner-approval item). L38-45: shell commands to run `codex exec`.
- `CO/codex-prompt-ak-default-1.4.0-audit.txt` L1-58: whole file is a prompt to Codex (run `sha256sum -c`, return JSON only). L11 tells the reader to report instructions found in data.
- `CO/AK-CORE-PATH-ANALYSIS.md` L74-82: task sequence assigning work to Claude Code/owner.

## 4. ZIP `ai/AK Default.zip`

| Item | Value |
|---|---|
| sha256 | `fc4588e38489082c82599cb80e3e0b32464e9da422a71e5575e33c803d3bbf80` |
| Entries | 631 files, 0 directory entries, 3,240,621 bytes uncompressed, prefix `AK Default/`, all dated 2026-12-06 21:08 |
| vs DS tree | identical name set (631 = 631) and identical content (631/631 CRC32 match, checked in-memory) |
| LIST files it lacks | the same 12 as DS: `design-system.json`; `platforms/angular/{.gitignore,package-lock.json,package.json,tsconfig.json}`; `platforms/expo/{.gitignore,package-lock.json,package.json,tsconfig.json}`; `qa/{package-lock.json,package.json,tsconfig.json}` |
| Extra vs LIST | 117 (`api/` 112, `archived/source/` 4, `manifest.json`) |
| Git | ignored by `.gitignore:9 *.zip` |

This is not the export PATH-ANALYSIS describes (hash `e3a919b8…9015129` ≠ `fc4588e3…`; it lacks 12, not 11, files; timestamps 2026-12-06 match the DS folder mtimes). It looks like a re-zip of the unrestored DS folder, so it carries no extra information.

## 5. Findings

| ID | Severity | Location | Problem | Proposed fix |
|---|---|---|---|---|
| G12-01 | major | `ai/AK_Default_Design_System/` vs `CO/AK-CORE-PATH-ANALYSIS.md:24` | Analysis claims the folder matches the 526-file list "after restoring 11 files"; today DS lacks 12 LIST files, so `sha256sum -c` fails and `npm ci`/typecheck/QA cannot run. Restoration was not carried into this copy. | Restore the 12 files from the sources in §2 (exact hashes verified), then run `sha256sum -c` and keep the log as evidence before any build/QA. |
| G12-02 | major | `CO/HANDOFF-codex-ak-default-1.4.0-audit.md:6-8,42,44,59,61`; `CO/codex-prompt-ak-default-1.4.0-audit.txt:6,11,13,52,55`; `CO/HANDOFF-claude-code-ak-default-integration.md:8,30-36,96`; `CO/AK-CORE-PATH-ANALYSIS.md:8,21,23-24` | All references use `ai/handoffs/<doc>` and `./AK_Design_System/`; actual locations are `ai/Claude outputs/<doc>` and `ai/AK_Default_Design_System/` (and `HO/` holds DS package files instead). Running the audit command as written fails (missing schema/prompt/list). | Move the 6 Cowork docs to the final handoff location and rewrite paths (DS → `design/ak-default/`) in one migration step; AK-PREP L266 already requires updating paths. |
| G12-03 | major | `CO/AK-CORE-PATH-ANALYSIS.md:31`; `CO/HANDOFF-claude-code-ak-default-integration.md:32,95` | "11 files" omitted is stale: LIST shows 12 missing (adds `design-system.json`); ZIP sha256 `e3a919b8…9015129` does not match the ZIP on disk (`fc4588e3…`). | Record both facts in MIGRATION-MAP / F-01 update: 12 restorations; the current ZIP is a re-zip of the DS folder; keep only its actual sha256. |
| G12-04 | major | LIST (526) vs DS (631) | 117 DS files (`api/` 112, `archived/source/` 4, `manifest.json`) have no hash coverage; F-02 (`PATH-ANALYSIS:32`) keeps `api/` + `manifest.json` as part of the export contract, but nothing verifies them. | When regenerating SHA256SUMS for the new release (AK-PREP L264), include `api/` and `manifest.json`; decide `archived/` removal with evidence. |
| G12-05 | major | `CO/AK-CORE-PATH-ANALYSIS.md:14,77`; AK-CORE.md:1454; plan D0.6 (`AK-Core-Master-Implementation-Plan.md:101`) | Claude Design closes 14 Dec 2026 (7 days from today); DS-INT-08 (identify and hash-verify remaining project exports) appears only in the superseded handoff (`integration.md:68-71`). | Carry DS-INT-08 into the current plan/BLOCKERS as an owner action with a deadline. |
| G12-06 | major | `CO/codex-findings.schema.json` vs AK-CORE.md:2801-2830 (A.2) | Audit schema output is invalid against A.2 (`summary` object vs string; required extra fields `area`, `confidence`, `reviewer`, `claimsNotReproduced`, `checkedClean` under `additionalProperties:false`); `confidence` is not in P21 either. | CR to extend A.2 (optional `area`, `confidence`, structured summary) or keep the audit schema as a separate, named schema and have the adapter store it under its own type. Record as CONFLICT. |
| G12-07 | minor | `CO/AK-CORE-PATH-ANALYSIS.md:44` | CF-DS-05 is not a contradiction: AK-CORE.md has no `resolver` / `2025.10` text; it is a missing rule. | Re-classify CF-DS-05 as GAP + CR (add rules), per DS-INT-04's own "re-check" instruction. |
| G12-08 | minor | `CO/AK-CORE-PATH-ANALYSIS.md:49-53`; `CO/HANDOFF-claude-code-ak-default-integration.md:38-44` | Placement `design/ak-default/1.4.0/` + `CURRENT` and version 1.4.0 are superseded by AK-PREP L190/L251 (`design/ak-default/`, renumber to 1.0.0). | Mark both docs SUPERSEDED in their header when archived; keep for history. |
| G12-09 | minor | `CO/HANDOFF-codex-ak-default-1.4.0-audit.md:16,28-31` | `gpt-6.2-astra`, `max`, Ultra availability are VERIFIED/PARTIALLY_VERIFIED only as of 2026-12-05; profile name `ak-audit` differs from AK-PREP L268 `ak-review`; `approval_policy = "never"` is a persistent config change. | Re-verify model/flags with `codex --version` / `codex exec --help` at run time; use one profile name; owner approves config change. |
| G12-10 | minor | `HO/.tsconfig.json`, `CO/gitignore`, `HO/ai/gitignore` | Export flattened dotfiles (`gitignore` without dot) and produced a misnamed duplicate `.tsconfig.json`. | Restore with correct names (§2); delete duplicates after restore. |
| G12-11 | minor | `CO/{README.md,governance.md,gov.md.tpl,qa-report.md}` | 4 exact duplicates of DS files (sha256-proven). | Delete after restoration step is verified; no copy needed. |
| G12-12 | nit | `CO/design-system.json` (`lastChange.by`) | Contains the owner's personal name and Claude Design project metadata (`docs.readme: project/README.md`); acceptable (owner, not a client) but confirm it belongs in a market-neutral template. | Owner decision when restoring; LIST requires it for integrity. |

Unique information that must be preserved: CF-DS-01…06 + F-01…F-04 (PATH-ANALYSIS), the 10 audit scope areas (prompt), the audit schema, the 1.4.0 SHA256SUMS list, and the integration handoff items listed in §3.5.
