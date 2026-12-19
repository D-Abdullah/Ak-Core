# Triage — CR-SD-09 Codex re-review round 2 (2026-12-19)

Input: `codex-review-20261219T002101Z-3346486.json` (diff fb06061..8229628; 3 blocker, 9 major, 2 minor).
Writer: Claude Code (thread session). Owner decision taken for this round: unattended runs are local only
(CR-SD-09 4.2a, question window 2026-12-19 00:30Z, option 1 of 3, recommended). Fix commits: 8dbaa24 and its follow-ups. Evidence in session: test-unattended.sh 86/86 and
test-validator-hardening.sh 33/33 (`ai/prep/evidence/test-unattended-20261219T0200Z.txt`,
`ai/prep/evidence/test-validator-hardening-20261219T0200Z.txt`).

Also found by the owner's validator run (00:24Z), not by the review: the validator resolved its helper as
`/lib/ak-reap.py` because it runs from `/`, so AC-03, AC-06 and AC-07 failed. My bug from round 1 (the hardening tests
set `AK_REAP` explicitly and could not see it). Fixed (absolute path from the repository root, refuse when missing) and
covered by a new end-to-end test that runs the real validator without `AK_REAP`.

| ID | Sev | Decision | Change | Verification |
|---|---|---|---|---|
| F-01 | blocker | Accepted | Gate state re-read before every invocation (stop = exit 4, GATE_STATE); runnable state defined: akBuild AK0..AK9 with stageStatus not_started/in_progress/needs_revision, or workflow.state set with explicit `pendingApproval: null` | test-unattended.sh launcher cases (empty workflow, missing pendingApproval, AK-PREP, approved stage) |
| F-02 | blocker | Accepted (by design change) | No push or PR at all; run-scoped PreToolUse guard on every tool call (runs regardless of auto mode or allow rules); remote-ref digest compared after each invocation | guard cases (blocks and passes); backstop: live AC-10 |
| F-03 | blocker | Resolved by removal | No publication from the run; draft-PR wrapper is an owner tool and blocked by the guard | guard case "open-draft-pr" |
| F-04 | major | Accepted | Launcher requires exactly one remote, one origin URL, no push/URL rewriting config; push no longer approved | launcher cases (second remote, two URLs, pushurl) |
| F-05 | major | Accepted | `claude --version` exit status checked; GitHub probes removed with the push grant | code review |
| F-06 | major | Resolved by removal | Workflow-secret scan existed only for the push grant | — |
| F-07 | major | Resolved by removal | Origin URL no longer passed to the hook or printed | dry-run output |
| F-08 | major | Accepted | Approver compares bytes (cmp) with copies extracted from the launch commit; independent of the git index | hook case "skip-worktree" |
| F-09 | major | Accepted | Success requires exit 0, parseable result and the exact last line; failures handled first; every exhausted limit exits 4 | code review; live AC-10 |
| F-10 | major | Accepted | Plan derived from snapshots of manifest and settings; every write (manifest included) requires the planned digest | update tests (owner terminal) |
| F-11 | major | Accepted | Journal of successful writes with resulting digests; `tooling/undo-agent-setup.sh` restores only unchanged files, reports CONFLICT otherwise; no shell string to paste | update tests: conflict kept (exit 66), clean undo (exit 0) |
| F-12 | major | Accepted | Shell deadline (limit + 15 s) independent of the helper; helper scans /proc once per round and checks its deadline inside the scan | hardening tests "stalled helper" |
| F-13 | minor | Resolved by removal | The workflow-push test went with the push grant | — |
| F-14 | minor | Accepted | Evidence README now only describes; handling policy moved to `tooling/agents/README.md`; applied handoff commands marked DONE | — |

Residual risks (recorded in CR 4.2a): the guard does not inspect scripts the run writes and then executes (the remote
digest is the backstop); a teammate's push during a run stops it (safe false positive); cost/turn JSON field names and
Codex sandbox grants remain ASSUMPTIONS until the live AC-10 run.
