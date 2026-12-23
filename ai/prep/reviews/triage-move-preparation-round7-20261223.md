# Triage: review of the move preparation (CR-029), the new design

Date: 2026-12-23. Reviewed: commit `cf3e04a` on `agent/claude/move-preparation`, as one diff from the old design to the new one on the present base. Rules: PD-134 (one last try, simpler design) and PD-136 (moves need two reviewers, one full round, one re-check; a blocker is a reproduced defect that loses files or data, leaks a secret, opens access, reports a false success or misses the request).

| Reviewer | Result |
|---|---|
| Codex, static, `codex-review-20261222T233226Z-722458.json` | 2 major, 6 minor |
| Claude `independent-reviewer`, fresh context, with trials in clones | FAIL: 1 major, 5 minor. All 1,061 rows read; no wrong path in the present tree |

## Blocker

| Finding | Evidence | Fix |
|---|---|---|
| Claude F-1 (major) = Codex CR029-08 (minor): `ai/reviews/README.md` is live and the tool changes it, but the list of names left out all of `ai/reviews/`. The run ends with success although this file holds an old path | Reproduced: three old paths in that file, exit status 0 | Only the stored results `ai/reviews/codex-…` are records. One new row (`new`); 1,062 rows in 188 files. New negative test for this file; the control for records uses a stored result |

## Fixed with it, no blocker

| Finding | Severity | Answer |
|---|---|---|
| Claude F-2: a file name with a tab is cut, so the file is not read | minor | Reproduced by the reviewer, needs a deliberately odd pair of names. A file name with a control character is refused; new negative test |
| Claude F-3, Codex CR029-03: 2.9 says more than the list proves; globs, escapes and names without `.md` are not seen | minor | The limits are in 2.7, 2.9 and 2.10 |
| Claude F-4, Codex CR029-07: the example search runs the word as a command | minor | Single quotes and `-e` |
| Claude F-5: no revision row for this version | minor | Added |
| Claude F-6: `history` is not exact for two source citations in R&D texts | minor | The meaning of the reason in 2.7 names them |
| Codex CR029-02 (major): `refresh` and `--record` can write over an edit that `git status` hides (`assume-unchanged`) | not a blocker: needs a flag that nobody sets here | 2.10 says that no such flag may be set |

## Re-check of the fixes (`56d9210`), the last one

| Reviewer | Result |
|---|---|
| Claude `independent-reviewer`, with trials in clones | PASS: the blocker is closed, 2 minor |
| Codex, static, `codex-review-20261222T234522Z-2176857.json` | The blocker is closed, no blocker or major, 3 minor (two are the same as above) |

| Finding | Severity | Answer |
|---|---|---|
| Both: 12 words of the list hold a single quote, so the search example breaks | minor | Fixed: 2.10 takes the word from a file |
| Both: `git log -p` leaves out the README and the index of the change requests, and the changes of a merge | minor | Fixed: 2.10 uses `git diff` and leaves out only `CR-*` |
| Codex: "control character" says more than the tool refuses (not U+0080 to U+009F) | minor | The text now says "ASCII control character". The code stays as it is (backlog); no file in the tree has such a name |

## Backlog

The tool is used once and then removed (PD-049), so these are done only if the tool stays.

| Finding | Severity from the reviewer | Why not now |
|---|---|---|
| Codex CR029-01: a word that the rule rewrites completely (`readme.md+x` beside a file with that name) shows only as a number in the list of changes | major | Not reproduced on this tree; no file has such a name. Named in 2.7 |
| Codex CR029-04: a double row in a list is not refused | minor | The tool writes the lists itself |
| Codex CR029-05: reasons such as `other+other` are accepted | minor | Each row was read |
| Codex CR029-06: the test of the spellings accepts a changed count for the whole file | minor | The full list is compared in every run on the real tree |
