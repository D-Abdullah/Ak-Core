# Triage: late review of the setup range `d4130b5..945f3d4`

Date: 2026-12-22. Decision behind it: PD-053 (entry 1.2 of the decision sheet). Reviewer: Codex `gpt-6.3-astra`, effort xhigh, 5 minutes.
Output: `codex-review-20261222T004539Z-1066251.json` in this folder. Result: 12 findings (1 blocker, 10 major, 1 minor).

This range was merged with pull request 3 without an independent review. The review now exists; the exception to rule 2 of `AGENTS.md` stays recorded.
Each finding was checked against `main` at `ffea077`, because the range is older. "Reproduced" means a run on throwaway files in this session;
"read" means that the code still has the described form, without a run.

| Finding | Reviewer | Our severity | On `main` today | Register |
|---|---|---|---|---|
| SD6-01 A paused lock creator goes on without the lock | blocker | minor | True, read. It needs a pause of more than 10 seconds between two adjacent system calls, for example a computer that goes to sleep at that moment. The loss is one line of the worklog; the event ledger does not use this lock | PRB-SD-200 |
| SD6-02 A crashed reclaimer blocks the worklog for good | major | major | Reproduced: `{"ok":false}` with a marker three days old. The control case without a marker succeeds. It needs a crash between two adjacent steps; the repair is to delete the marker by hand | PRB-SD-201 |
| SD6-03 Two draft runs can overwrite a draft | major | minor | True, read. It needs two draft runs in the same instant; the draft can be generated again, but an edit of the owner in that instant would be lost | PRB-SD-202 |
| SD6-04 `pnpm test; rc=$?` is recorded as a passed gate | major | major | Reproduced: `gateExitAttributable` returns `true` for `pnpm test; rc=$?`, and `false` for `pnpm test; echo x`. A failed test can be recorded as proof | PRB-SD-203 |
| SD6-05 `test-review6.sh` goes on after a failed `mktemp` | major | major | True, read. With a full disk the script would write to `/.bashrc` and `/tree`; a normal user has no permission there, a run as root has | PRB-SD-204 |
| SD6-06 The lock wait has no end for a dangling link or a FIFO | major | minor | Reproduced: both runs were stopped after 4 seconds with a limit of 0.5 seconds. Only the owner's own account can place such a file | PRB-SD-205 |
| SD6-07 A FIFO at the draft path blocks the report | major | minor | True, read; the same cause as SD6-06 | PRB-SD-206 |
| SD6-08 The test fixture inherits `GIT_DIR` and `GIT_WORK_TREE` | major | major | True, read. Started from a git hook, the suite would commit into another repository | PRB-SD-207 |
| SD6-09 AC-07 ignores the exit code of its probes | major | closed | Not on `main`: both probes check `drc` (`check-agent-setup.sh`, lines 411 to 423). Fixed after the range | none |
| SD6-10 An invalid status is printed in part | major | minor | Reproduced: 20 characters of the value appear in the error text. A secret would have to be passed as the status word | PRB-SD-208 |
| SD6-11 The second reviewer has two names | major | minor, conflict | True. `AK-CORE.md:2281` names `security-reviewer`, which is `PLANNED` (`AK-CORE-CATALOG.md`, Part 11.2). Until it exists, `independent-reviewer` stands in. PD-087 asks for "both models" and names no agent. See CONFLICT-PREP-026 | PRB-SD-209 |
| SD6-12 Agent files contain instructions | minor | known | The same as PRB-SD-001, which is open | PRB-SD-001 |

**No finding is about a leaked secret, a lost permission check or a guard that can be bypassed.** Seven of the findings are in the `daily-report` skill and its lock.

**Not fixed here.** The fixes are outside the approved order of work (PD-105), and a change of the skill reaches the machine only through a new installation by the owner.
Proposal to the owner: one small pull request for PRB-SD-200 to PRB-SD-208, after the two open pull requests, with a test for each that fails first.
