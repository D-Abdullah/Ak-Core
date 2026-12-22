# Triage: reviews of the team tools, round 2

Date: 2026-12-22. Reviewed: `agent/claude/team-tools` @ `f5cc97e`, base `ffea077` (42 files, 181,159 characters). Two reviewers: Codex, level final (05:34:48Z to 05:41:27Z, 399 s, one part; JSON `codex-review-20261222T053448Z-3015686.json`), and Claude `independent-reviewer` with a fresh context. Codex: 8 major, 1 nit. Claude: **PASS**, 5 minor, 4 nits; it confirms that the major findings of round 1 are closed.

The two verdicts differ. The stricter one counts: the tools are not ready before the findings below are fixed or disproved, and round 3 has checked them. Codex did not see the findings of round 1 and ran no repository test; Claude ran the offline tests (117 of 117) and the splitter tests (19 of 19) in a clone.

| Finding | Codex | Claude | Decision |
|---|---|---|---|
| A test can change the caller's repository when `GIT_DIR` is set | R2-01 major | – | Fix |
| The lock goes while a child of a cancelled job still cleans up | R2-02 major | – | Fix |
| A signal during the start of the supervisor is lost | R2-03 major | – | Fix |
| A job with its own process group gets no signal | – | N2 minor | Fix or document exactly |
| `exec` and function names run inside the supervisor | – | N6 nit | Fix |
| The time of the log pipe counts as run time | R2-04 major | – | Fix |
| Codex runs on after its adapter was stopped | – | N1 minor | Fix |
| The base of a task is resolved twice, its listing is not checked | R2-05 major | – | Fix |
| Path mode can accept an untracked file | R2-06 major | – | Fix |
| Uncommitted changes are left out without a notice | – | N3 minor | Fix: a notice |
| A failed `git status` counts as a clean tree in the owner blocks | R2-07 major | – | Fix |
| Owner blocks go on or report success after a failure | R2-08 major | N4 minor, N7 nit | Fix |
| Four gaps in the offline tests | – | N5 minor | Fix |
| The live self-test compares the whole summary | – | N8 nit | Fix |
| The round rule and a test fixture look like instructions | R2-09 nit | – | No change: owner decision (PD-093) and the input of a negative test |
| An evidence note is missing on the tools branch | – | N9 nit | Carried over with the decisions commit |

Each finding is reproduced before it is fixed; one that cannot be reproduced is reported, not fixed.
