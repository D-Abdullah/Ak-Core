# Round 4 — ds-tech-auditor (fresh-context Claude, read-only) — HEAD 1e9c6d2

Stored by the orchestrator. FAIL against D-10: 9 findings (0 blocker, 0 major, 4 minor, 5 nit); DT-02 open by design.
All runtime gates PASS in scratch (full QA 0 findings). Round 3: 7 FIXED, DT3-03/06 PARTIAL, DT3-09 residual nit.

| id | sev | file:line | title |
|---|---|---|---|
| DT4-01 | minor | components.css:1160-1166; qa/run.ts:352 | DataGrid cell under frozen column at 400-409 px; runner checks 320/390 only |
| DT4-02 | minor | Slider.html.tpl:35 | Typed Min/Max drop decimal point; Arabic-Indic digits/text become min |
| DT4-03 | minor | checks.ts:179,183,209 | Lint gaps: later gradient layers, radial/conic at x, background-position lengths, shadow x-offsets, e/w-resize, @container units |
| DT4-04 | minor | build.ts:221-222; migration.md:129 | all:unset gate matches substrings; mutations not caught |
| DT4-05 | nit | README.md:13; components.css; run.ts:10; build.ts:144; qa-report.md:489,497; governance.md:124 | Same fix set labelled round 3 and round 4 |
| DT4-06 | nit | governance.md:124; qa-report.md:515 | latest.json called round-4 gate run but is the draft run |
| DT4-07 | nit | qa/run.ts:300-307 | QA counts unstable under load (demo focus forced-colors 11 vs 14) |
| DT4-08 | nit | tooling/validators/ds-qa-round.sh:41 | Draft flag computed at end, not start |
| DT4-09 | nit | qa-report.md §15 | Negative tests claimed without stored evidence |
