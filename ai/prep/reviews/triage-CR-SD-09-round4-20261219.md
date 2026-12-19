# Triage — CR-SD-09 Codex review round 4 (2026-12-19)

Input: `codex-review-20261219T021559Z-563276.json` (diff 9473451..4476859; 2 blocker, 5 major, 3 minor).
Writer: Claude Code (thread session). Owner decision (question window 2026-12-19 ~02:35Z): "Fix 8, lock launcher,
close": fix the concrete bugs, lock real unattended runs until an isolation ADR before AK0 (CR-SD-09 4.2b), one last
Codex round for these fixes, then the PR closes step 1. Fix commit: b1c82d8.

Evidence in session: `tooling/tests/test-unattended.sh` 120/120 (`ai/prep/evidence/test-unattended-20261219T0245Z.txt`).
Not runnable in this sandbox: `tooling/tests/test-update-agent-setup.sh` (its fresh install needs a root-owned `zstd`);
owner terminal run pending.

| ID | Sev | Decision | Change | Verification |
|---|---|---|---|---|
| F-01 | blocker | Deferred by owner decision (lock) | Not fixed in the guard. Real runs are refused before `claude -p` until an isolation ADR; the guard is documented as defence in depth only | launcher test "refuses every real run before invoking claude" |
| F-02 | major | Accepted | `pendingApproval` present and not null (false included) refuses; a non-object `workflow` or `akBuild` refuses; presence checked with `has()` | launcher tests "pendingApproval=false", "non-object workflow" |
| F-03 | blocker | Accepted | Journal format 2: entry before the write, `ok\t<rel>` only after the write succeeded; undo never acts on an unconfirmed entry | update test "file the update never confirmed creating" (owner run) |
| F-04 | major | Accepted (residual) | Undo re-checks bytes and mode immediately before the rename or removal and verifies bytes and mode after; a change in the last instant cannot be excluded by shell tools (documented) | code review; update tests (owner run) |
| F-05 | major | Accepted | A journal whose last byte is not a newline has its torn last line dropped; confirmations must name the entry directly before them | update test "torn last journal line" (owner run) |
| F-06 | major | Accepted | Remote configuration read via `git config --list --show-origin`; a read failure or empty output is a failure (refuse at launch, REMOTE_CHANGED later) | code review |
| F-07 | major | Accepted | The status is decided inside jq by exact equality with the four status lines; the shell only sees GATE/BLOCKER/CHECKPOINT/DONE or empty | code review |
| F-08 | minor | Accepted | Relative origin URLs are refused (must be https://, ssh://, git@host: or an absolute path) | code review |
| F-09 | minor | Accepted | Undo reads legacy three-field journals (no mode check, noted in the output); unknown headers are refused | update test "legacy journal" (owner run) |
| F-10 | minor | Accepted as residual, no change | Review inputs are data by contract: the adapter prompt treats the diff as untrusted, and the selftest's hostile fixture exists to prove exactly that. Excluding handoff files or review exports would hide reviewable changes | selftest case (hostile fixture) passes |

Revisit trigger: the isolation ADR before AK0 (unlock condition in CR-SD-09 4.2b).
