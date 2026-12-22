# Triage: review of the move preparation (CR-029), round 4

Date: 2026-12-22. Reviewed: `agent/claude/move-preparation`, range `8ebc838..ec6982c` (the fixes of round 3).

| Reviewer | Result |
|---|---|
| Codex, static, JSON `codex-review-20261222T121551Z-2245017.json` | 2 major, 4 minor. Closed: all findings of round 3 except MP3-02 |
| Claude `independent-reviewer`, fresh context | PASS: 4 minor, 1 nit. All findings of round 3 closed; the tool refused what it must in every probe, 66 of 66 changed test cases passed, and a full trial moved 52 files with 0 broken links |

The two reviewers differ. Codex calls the recovery step a major, Claude found the same fault and calls it minor (N-1). R4-01 was found by Codex only and is not reproduced by a run. The stricter result counts, as in the rounds before.

**The item is parked (PD-119).** It failed twice after the owner's message, so it stays unmerged (PD-114, point 2). The long proof runs on `ec6982c` were stopped and count as not run: the next fixes make them void.

Open fixes for the next attempt:

| Finding | Severity | Fix |
|---|---|---|
| R4-01: the check before an exact replacement gets an empty text, so a longer path such as `child/../../schemas/x.json` is changed to one target while the check looks at another | major | Keep the place of each match and check the complete word around it |
| R4-02: the recovery step restores the whole folder `docs/change-requests` and can throw away a repaired patch of part 1 | major | One recovery step per part; restore only the files of the failed step; when only the clean-up failed, keep the finished files |
| R4-03: when the first check passes, part 2 is skipped, but the offline test needs the clone that part 2 makes | minor | Make that clone in a step of its own |
| R4-04: the second check of protected files does not compare `.mcp.json` | minor | Add it, or take the list from the tool |
| R4-05: the search for hidden paths also refuses names such as `readme.mdx` | minor | Ask for the end of the name |
| R4-06: the test of refused words compares parts of messages, so a short word can hide behind a longer one | minor | Compare complete messages |
| Claude N-2: "nothing was applied" is wrong when one file of a patch is missing | minor | Say that other files can be changed, and look for `No such file` |
| Claude N-3: "exit 0: go to part 3" skips `--record`; a new citation then stops the run (it fails safely) | minor | "exit 0: go to part 2" |
| Claude N-5: a glob such as `prompts/README.*` is read as a missing file | nit | Name it in the limits of 2.7 |

N-1 is R4-02 and N-4 is R4-06.
