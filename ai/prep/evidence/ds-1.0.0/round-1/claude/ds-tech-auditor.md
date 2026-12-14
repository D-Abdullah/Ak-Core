# Round 1 — ds-tech-auditor (fresh-context Claude, read-only) — commit c18b031

Stored by the orchestrator. Totals: 16 findings (0 blocker, 1 major, 10 minor, 5 nit). FAIL against D-10.
Build deterministic and equal to repo; QA runner 0 findings; tsc/ngc typechecks exit 0 (auditor's own scratch run).

| id | sev | file:line | title |
|---|---|---|---|
| DT-01 | major | README.md:3; governance/migration.md:71 | Docs claim 1.0.0 content equals 0.15.0 / "only version strings change", but d91eb1f changed component CSS |
| DT-02 | minor | governance/history/SHA256SUMS-1.4.0.txt | No 1.0.0 SHA256SUMS yet (D-07) |
| DT-03 | minor | source/checks.ts:113,116,117; components.css:314,682,1148 | Raw-literal lint gaps (var() fallbacks, ch/vw/vh/deg, named colours); 3 real raw sizes; magic multipliers |
| DT-04 | minor | source/checks.ts:108-127; README.md:16 | No gate enforces logical properties |
| DT-05 | minor | source/components.css:739-740 | Indeterminate progress does not mirror in RTL |
| DT-06 | minor | source/build.ts:377; foundations/06-component-inventory.md | Batch-8 items mislabelled "IMPLEMENTED (1.0.0)"; README "everything else PLANNED" vs 0 PLANNED rows |
| DT-07 | minor | components/*/README.md; governance.md:174 | Forced-colours behaviour missing from 110 of 111 guidelines (DS-51) |
| DT-08 | minor | components/ColorRoles, DataViz previews | Arabic text without lang/dir; no RTL card |
| DT-09 | minor | qa/github-actions.example.yml:9,13,19 | CI example: wrong paths, Node 22.18.0, actions pinned by tag |
| DT-10 | minor | qa/results/latest.json | Committed QA result is a 1-page light-only run |
| DT-11 | minor | tooling/validators/ds-qa-round.sh:31,23 | Rebuild-vs-repo DIFF does not fail the gate; SUMMARY records HEAD only, not tree state |
| DT-12 | nit | qa/package.json:5 | Description says reflow 320/640, runner checks 320/390/640 |
| DT-13 | nit | README.md:19 | "release named on this README's first line" — it is line 3 |
| DT-14 | nit | design-system.json:13-18 | lastChange still 0.15.0 |
| DT-15 | nit | governance/qa-report.md:1,438 | "1.0.0" means two releases (old title vs §13) |
| DT-16 | nit | platforms/angular/src/lib/ids.ts:1-3 | "Stable" ids from a module counter (SSR/hydration mismatch) |

Checks: determinism PASS; checksums OPEN; round-1 evidence = HEAD PASS; tokens-only FAIL (independent scan); logical props
PASS (gate missing); ARIA/id PASS; axe 4 modes PASS; reflow/text-spacing PASS; target size PASS (light 320 only);
forced colours PASS runtime / FAIL docs; typechecks PASS; docs FAIL; honest statuses PARTIAL; pins PASS with notes.
Full evidence/tests: auditor hand-back (session transcript, 2026-12-12); auditor scratch logs were outside the repo.
