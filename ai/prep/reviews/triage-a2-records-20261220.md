# Triage: Codex review of the A2 records (tasks A2.2, A2.4, A2.6)

Date: 2026-12-20. Triage by Claude Code, the writer of the reviewed files. Reviewer: Codex (profile `ak-review`).
Review: `codex-review-20261220T060524Z-942660.json`, round 1, of branch `agent/claude/a2-records` at `efdec7a`.

10 findings: 0 blocker, 7 major, 3 minor. All accepted, each checked against the repository first. None rejected. A second
round has not run, so the corrections are IMPLEMENTED, not VERIFIED.

| ID | Severity | Finding | Verdict | Correction |
|---|---|---|---|---|
| A2R-01 | major | Patch 2 overstates the protection of `.mcp.json` | Accepted. Tested: with the patch, `cp new.json .mcp.json` still passes `guard-bash` | The report and entry 18.4 say "defence in depth, not a border" and name the residual risk per layer. Patch 2 now also has the Codex list (`tooling/codex/AGENTS.md`), a named `CODEOWNERS` line, the worktree form and two hook tests. The Codex list is an instruction, not enforced; `main` requires no review by a code owner |
| A2R-02 | major | The VS Code exception leaves the verification and release modes unenforced | Accepted (CONFLICT-SD-15) | CR-033, 24.8: a table with the required effective mode per host and phase. Verification and release are not allowed in a host that ignores the pin. This is a process rule; no tool enforces it yet |
| A2R-03 | major | The workflow folder is missing from the guard probes | Accepted. The hook itself blocks both calls already (tested) | CR-033 adds the folder to the doctor probes (24.3) and to the `guard-paths` row (24.4). CONFLICT-SD-16 allows the removal of the `Write(...)` checks only together with positive checks |
| A2R-04 | major | The default answer closes entries without proof | Accepted | Entries 6 and 14 moved to a new group "still open". `6a`, `14.1a` and `14.2a` keep the check open with a trigger; `14.3a` records "not applicable". The sheet says that an answer is a decision, not proof |
| A2R-05 | major | The later review is narrower than the original obligation | Accepted. `732ff56` also changes the backup, the installer, the validator and the global settings | `1.2a` covers the whole range `d4130b5..945f3d4`. `945f3d4` is the base of the next recorded full review (`triage-CR-SD-09-impl-20261218.md`). The sheet and the register say that a later review does not repair the missing review before the merge |
| A2R-06 | major | `X1` cannot express the decision on CR-033 | Accepted | `X1a`, `X1b`, `X1c` are the options (a), (b), (c) of the CR, with the effect on CONFLICT-SD-10 and -12. `X1d` means "decide later" and approves nothing |
| A2R-07 | minor | "Changes nothing" is wrong for a full reinstallation | Accepted | `CRs.md`, CONFLICT-SD-08: state after the move, recovery and a check before any move. The same error in CONFLICT-SD-09 is corrected too |
| A2R-08 | minor | Patch 1 does not mark the reservations in the settings list | Accepted | Recorded as an open acceptance exception. Proposed substitute: a comment in `protected-paths.conf`, decided by the owner with the new code `X5` |
| A2R-09 | minor | Two different sources for the five agents | Accepted | CR-032: 24.6 and the catalog now name the same source (the files in `tooling/claude/`) and one switch (plan task T4.4) |
| A2R-10 | minor | "Commit or drop" could destroy a change of the owner | Accepted | The sentence is removed. The patches were tested in clean copies of `219d7c5`; the owner decides how they fit with the open change |

## The same errors, found in the second pass over the sheet

| Entry | Correction |
|---|---|
| 2 | The effect of each option on CONFLICT-SD-07 is stated. The letters are the options of CR-032 |
| 4 | The manual checks of the validator stay with A2.3 |
| 5, 13 | They stay open until the record exists, or GitHub lists the key |
| 16.1 | "Closes D0.6" removed: no archive was checked. D0.6 becomes not applicable only on the owner's statement |
| 16.5 | The Node 26 test in CI was described as if it existed. It is planned |
| 14.3 | The proof was indirect: AC-03 does not name the `remember` plugin. Now marked as an inference |
| 15.2, 13, 16.2 | The GitHub output is now stored |

Evidence: `ai/prep/evidence/a2/owner-patches-and-cr-checks.txt` and `ai/prep/evidence/a2/github-facts.txt`.

Not tested: the reinstallation sequence of CONFLICT-SD-08 and -09, the mode of VS Code, and an edit by Codex.
