# Triage: the four majors of the setup range (PRB-SD-201, -203, -204, -207)

| Point | Value |
|---|---|
| Branch | `agent/codex/a2-majors`, base `4c606b7` |
| Writer | Codex, through `tooling/agents/run-codex-task.sh`. Its run was stopped before the final report by a content filter of the provider ("possible cybersecurity risk", exit 3); the files that it had written were complete enough to review |
| First reading | Claude (Orchestrator) changed two points before the first commit: an assignment *before* the gate counts again (`ledger.mjs`), and a reclaimer that comes too late removes its own marker (`lock.mjs`) |
| Review | A fresh-context Claude reviewer (`independent-reviewer`), full round on `47d2be6`, 2026-12-23: 2 major, 3 minor, 1 nit |
| Result of the review for the lock | No order of events found in which two callbacks run at once or a live holder loses its lock, under the conditions below |

| ID | Severity | Finding | Verdict | Change |
|---|---|---|---|---|
| F1 | major | `test-hooks.sh` has the same defect as PRB-SD-207, but the row was closed | Accepted, reproduced | `test-unattended.sh` clears the `GIT_` variables too. `test-hooks.sh` is a protected file: new row PRB-SD-210 (open) and an owner patch, tested before and after |
| F2 | major | The test of the late reclaimer failed on the old code for a wrong reason, and the log named a false cause | Accepted | The fault now sits on both ways to place a marker, the test proves that the live lock was put in place, and the callback returns early. On the old code it fails now on "markers left behind". The log is made again |
| F3 | minor | Small files are left behind | Accepted, not fixed here | New row PRB-SD-211, end of phase A. It does not block the lock, and a clean-up inside the lock code needs its own review |
| F4 | minor | `command trap "exit 0" EXIT && pnpm test` counts as a passed gate; it did before as well | Accepted | `command` and `builtin` before the gate are refused; two lines in the test |
| F5 | minor | "Owner decision needed?" changed without a decision named | Accepted | The rows name PD-146 (Q6, option a; recorded in pull request 28). The line in `HANDOFF.md` is corrected there |
| F6 | nit | The proof for PRB-SD-207 could not be repeated | Accepted | The one changed line of the copy is in the log |

## Re-check (the last one, PD-136)

The same reviewer, on `428c1b1`: every point passes, except one minor point. The new rule for `command` also refused `command -v pnpm && pnpm test`, a usual check that was rightly accepted before. Fixed: `command -v` and `command -V`, joined with `&&`, are accepted again; two lines in the test. `command cd app && pnpm test` stays refused: a real pass is then not recorded, never the other way round. This last change was tested and not reviewed again.

**Conditions that stay (from the review).** An outside tool that changes the inode change time of a dead lock in the instant between check and removal; a pause of more than ten seconds in a process that still runs the *old* version; holder and reclaimer in different process namespaces; no `/proc`; a file system without hard links (`withLock` then throws). The dangling link is PRB-SD-205.

**Not checked:** file systems without hard links, macOS, containers, a comparison of the ledger with a real shell by random input.
