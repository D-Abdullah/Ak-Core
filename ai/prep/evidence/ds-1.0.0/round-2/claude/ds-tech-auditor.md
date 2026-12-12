# Round 2 — ds-tech-auditor (fresh-context Claude, read-only) — HEAD 0f97ad4

Stored by the orchestrator. FAIL against D-10: 6 findings (0 blocker, 1 major, 4 minor, 1 nit); DT-02 open by design.
Runtime clean in the auditor's own scratch run: build deterministic, rebuild = repo, typechecks 0, `node run.ts --aria` 0 findings,
no stale accepted entries. Logs copied to `tech-logs/`.

Round-1 verification: DT-01 PARTIAL (governance.md:60,:94), DT-02 OPEN, DT-03/04 FIXED (lint gaps remain, DT2-02),
DT-05..DT-10 FIXED, DT-11 PARTIAL (provenance, DT2-04), DT-12..DT-16 FIXED.

| id | sev | file:line | title |
|---|---|---|---|
| DT2-01 | major | governance/governance.md:60,:94 (gov.md.tpl) | Still says "content equals 0.15.0" |
| DT2-02 | minor | source/checks.ts:121,127,142; README.md:11,14 | Lint is per line and misses gradients, custom props, scrollbar-color, 4-value inset, translateX without RTL twin, left/right keywords |
| DT2-03 | minor | exports/token-map.csv ts_key; build.ts:576; README.md:94 | ts_key does not resolve against exports/expo/theme.ts (494/528 fail) |
| DT2-04 | minor | tooling/validators/ds-qa-round.sh:21-22 | Gate SUMMARY hashes the index, not the tested copy; dirty runs allowed |
| DT2-05 | minor | exports/dtcg/base.tokens.json:3360; build.ts:653 | size.sidebar is both token and group (allowlisted); needs decision |
| DT2-06 | nit | qa/github-actions.example.yml:23 | CI drift check ignores untracked outputs |

Extra nit (not counted): qa/run.ts:84 comment about clip-path sits on the wrong line.
