# Triage: review of the move preparation (CR-029), round 1

Date: 2026-12-22. Reviewed: `agent/claude/move-preparation` @ `950aead`, base `ffea077`, by Claude `independent-reviewer` with a fresh context. Verdict: **FAIL**, 1 major, 4 minor, 2 nits. A Codex review has not run yet; it follows on the fixed commit.

The reviewer found no way for the tool to lose content, overwrite a target, move a file that is not on the list, or let a stopped run look finished. Own runs of the reviewer: negative tests 178 of 178 on the branch, 177 of 178 on a merge with the team tools (`f5cc97e`).

| Finding | Severity | Decision |
|---|---|---|
| F-1: after the merge of the team tools the tool writes `agent-kit/templates/task-brief.md`, which does not exist; section 2.10 says its edit is enough | major | Fix in the rule of the tool, with a check that stops on a rewritten path that does not exist |
| F-2: one negative test fails with the new adapter because of one blank line | minor | Fix, or name the exact edit in 2.10 |
| F-3: the merge method is not named; squash cuts `git log --follow` | minor | Fix: merge commit only |
| F-4: `AK-CORE.md:2070` keeps `ak-core/markets/` | minor | Fix. It adds one line to the diff of an approved change request, so the pull request names it to the owner |
| F-5: five safety checks of the tool have no test | minor | Fix: one injected fault each |
| F-6: the index still says Draft | nit | Fix |
| F-7: the three commits before the last one have broken links | nit | Say so in 2.9 |

Not covered by the review: `test-agent-setup.sh`, the runbook script as a whole, the moves together with AK Default 1.0.1, and the count of 401 old line citations.
