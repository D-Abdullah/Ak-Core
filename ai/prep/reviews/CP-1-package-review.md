# CP-1 package review (MIGRATION-MAP, GAPS, INVENTORY)

Reviewer: fresh-context `independent-reviewer` subagent (read-only), 2026-12-07, branch at c1e5388 + working tree.
Stored by the orchestrator (the reviewer has no write tool); findings transcribed unchanged in substance.

## Checks
1. PASS — every `ai/` file (656, outside `ai/prep/`) has an action; nothing unique lost (hash-proven; backup verified byte-for-byte).
2. PASS — 12/12 restorations hash-correct; 514/514 remaining files pass `sha256sum -c`.
3. PASS — counts reconcile (521 moved + 12 restored + 6 delete-dup + 117 backup-only + 1 ZIP = 657 = 656 ai/ files + prompt).
4. FAIL — citations: Node VERIFIED claim without matching evidence (F-01); wrong lines F-07…F-10.
5. FAIL — unrecorded deviations from 3.1 (F-03…F-06).
6. FAIL — ~15 brief majors missing from GAPS (F-02).

## Findings and writer disposition

| ID | Sev | Finding | Disposition (orchestrator, 2026-12-07) |
|---|---|---|---|
| F-01 | major | `node-lts-check.txt` lacked the v24 rows behind GAP-013 | FIXED: evidence re-captured 00:54Z (v24.23.0 2026-11-30; v24.22.3 security 2026-11-10; v24.22.1 security 2026-10-20) |
| F-02 | major | Brief majors missing (G09 M5, G10 F4, G01 F04/F05/F17/F02/F11/F13–F15, G10 F7, G02 F-09, G06 F3–F5, G07 F-03/F-06) | FIXED: GAP-034…GAP-040 added + "not carried separately" section |
| F-03 | major | Token source of truth `design/ak-default/` vs `libs/shared/design-tokens/tokens.json` | FIXED: CONFLICT-PREP-005, CR-022 |
| F-04 | minor | Tooling layout vs 3.1 | FIXED: CONFLICT-PREP-008, CR-021; checks move to `tooling/validators/` |
| F-05 | minor | Hand-off/conflict locations vs spec | FIXED: CONFLICT-PREP-007; `ai/prep/CONFLICTS.md` |
| F-06 | minor | Generated 00_Guide in owner-export folder | FIXED: CONFLICT-PREP-009; target `design/ak-default/guides/` |
| F-07 | minor | GAP-012 cited blank line 2149 | FIXED: 2165 |
| F-08 | minor | GAP-025 cited Plan:87 for Serena | FIXED: Plan:207 |
| F-09 | nit | GAP-024 wrong brief ID | FIXED: G10 F3, F9 |
| F-10 | nit | GAP-003 cited heading line | FIXED: 882 |
| F-11 | minor | Pre-move commit would put backup-only files in history | FIXED: step 1 excludes the 117 files |
| F-12 | minor | Execution order ambiguous | FIXED: copy → restore → `-c` → commit → edit → rebuild |
| F-13 | nit | M-01 count overlap; backup stores old DS name | FIXED |
| F-14 | nit | Tree omits VERSION, SECURITY.md, .github/; no "merged" count | FIXED: deferred note; "merged 0" |
| F-15 | nit | Checker summary incomplete | FIXED: backtick-path and duplicate-definition numbers explained in GAPS counts |
