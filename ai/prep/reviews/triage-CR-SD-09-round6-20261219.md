# Triage — CR-SD-09 Codex review round 6 (2026-12-19)

Input: `codex-review-20261219T031027Z-1284026.json` (diff 4a9de1b..5a82ba0; 1 blocker, 2 major, 3 minor). This is the
"last pass" recommended in the round-5 triage: fix blockers; small, local findings are fixed too; nothing is deferred.

Evidence in session: `tooling/tests/test-unattended.sh` 121/121 (`ai/prep/evidence/test-unattended-20261219T0335Z.txt`);
undo journal-format smoke test unchanged and passing. Owner terminal run pending: `tooling/tests/test-update-agent-setup.sh`.

| ID | Sev | Decision | Change | Verification |
|---|---|---|---|---|
| F-01 | blocker | Accepted | `is_written` reads inode, mode, size and change time through the descriptor before and after hashing and from the path afterwards; all three must be equal (a chmod or in-place rewrite during the check changes the change time). Residual: the instant between this check and the rename or removal | smoke test; update tests (owner run) |
| F-02 | major | Accepted | Without `--legacy-ignore-mode` a legacy entry is a CONFLICT before any file check; there is no second path to a restore | smoke test; update tests 28-29 |
| F-03 | major | Accepted | The configuration snapshot is written to a file (no trailing newline lost) and must contain `remote.origin.url` in the same snapshot; otherwise a failure | code review |
| F-04 | minor | Accepted | The lock test puts a stub `claude` first on PATH and checks it was never called | launcher test 115 |
| F-05 | minor | Accepted | CR-SD-09 4.2b now says the lock is the first check of a real run | document review |
| F-06 | minor | Accepted as residual, no change | Same as round 4 F-10 and round 5 F-09 | selftest hostile fixture |

Closing note: rounds 2-6 produced 14, 10, 10, 9 and 6 findings. With real runs locked, the remaining risk sits in the
owner-run update/undo helpers and is covered by tests 1-35. Step 1 closes with the pull request after this round.
