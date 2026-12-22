# Triage: review of the move preparation (CR-029), round 5

Date: 2026-12-22. Reviewed: `agent/claude/move-preparation`, range `41243fd..aa1d91f` (the fixes of round 4 and the refresh on `main` at `a89d40d`). It is the first review of the new attempt that the owner allowed.

| Reviewer | Result |
|---|---|
| Codex, static, JSON `codex-review-20261222T202353Z-2093453.json` | FAIL: 3 major, 3 minor |
| Claude `independent-reviewer`, fresh context | FAIL: 1 major, 3 minor, 5 nits |

Both reviewers found the recovery step (R5-03, F-1) and the missing runs on the base (R5-04, F-2). No finding was rejected.

| Finding | Severity | Answer, in `4307952` unless another place is named |
|---|---|---|
| R5-01: section 6 mixes results of the six commits with results that include the owner patch | major | Section 6 has one column for each state. A cell without a run says "not run". Commit after `4307952` |
| R5-02: several beginnings in a row (`${X:-./readme.md}`, `././readme.md`) pass the search for hidden paths | major | The search takes any number of beginnings in a row. New negative tests |
| R5-03, F-1: the repair steps can throw away work that is not committed | major | 2.10 starts with "Commit first, always"; each part checks that the tree is clean before it starts, and a repair names the files that it restores |
| R5-04, F-2: results "before" have no run on that commit | minor | New script `cr-029-suites.sh` runs each suite on the base and on the six commits. Commit after `4307952` |
| R5-05: the comparison by hand leaves out `ai/approvals`, `ai/evidence` and `governance` | minor | Added in 2.9, with `--exit-code` |
| R5-06, F-6: names such as `readme.md..bak` are still refused | minor | The tool reads the complete name first, takes off punctuation at the end of a sentence, and then compares |
| F-3: a glob such as `README.*` passes as a missing file | minor | The tool stops at a single `*` directly after a name |
| F-4: 2.10 describes an order of pull requests that is past | minor | Written again for `a89d40d` |
| F-5: the message of a failed clone is not in the repair table | nit | Added |
| F-7: `$X/../` before a path is not read as part of the word | nit | The tool stops there |
| F-8: three sizes in section 3 are old | nit | Measured again |
| F-9: the hardening tests ran without the owner patch, and the table does not say so | nit | Same answer as R5-01 |

Found by the agent while it wrote the numbers, not by a reviewer:

| Finding | Severity | Answer |
|---|---|---|
| A-1: `git mv` leaves `prompts/`, `schemas/` and `docs/rd/research/` as empty folders in the clone. The reference checker counts them as existing, so a link to one of them passes the check of the tool, and 45 missing paths were not counted. Today no link leads there | major by the rule of this review: a wrong result without a stop | `85386be`: the tool removes a source folder once it is empty. Three negative tests; on the old result the same link passes, on the new one it is refused |
| A-2: one negative test expected an entry that the tool words differently (it names a word from its last space on) | minor, test only | `216ae5f`: a run of its own |

Runs on `85386be`: 259 of 259 negative tests; runbook without failures; every suite of `cr-029-suites.sh` ends with 0 on both states. `test-agent-setup.sh` was not run.
