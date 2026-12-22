# Triage: review of the move preparation (CR-029), round 6

Date: 2026-12-22. Reviewed: `agent/claude/move-preparation`, range `aa1d91f..d279800` (the fixes of round 5 and the new runs).

| Reviewer | Result |
|---|---|
| Codex, static, JSON `codex-review-20261222T214243Z-1377984.json` | FAIL: 3 major, 4 minor |
| Claude `independent-reviewer`, fresh context, with trials in clones | FAIL: 1 major, 4 minor, 2 nits |

**The item is parked.** Rounds 5 and 6 are the two failed reviews after the owner allowed one more try (PD-122: "Park and record an item that fails two more reviews"). Nothing is pushed or moved. The decisions PD-046 to PD-049 stay.

What still holds: on the tree of today the tool of round 5 and the tool of round 6 give the same result, and no reviewer found a wrong path, a lost file or a changed protected file in it. The findings are about text that could come later and that the tool would not stop at.

| Finding | Severity | Open fix |
|---|---|---|
| Codex R6-01 = Claude R6-01: the search takes a whole word in one match and looks only at its start, so `X:-/opt/ak-core/prompts/README.md` passes. The version before stopped there. A regression of the fix for R5-02 | major | See "Cause" |
| Codex R6-02: a moved folder without a slash at its end (`cd ./prompts`) passes, also `./docs/../readme.md`. Claude R6-02: `.//readme.md` passes | major | See "Cause" |
| Codex R6-03 = Claude R6-03: `cr-029-suites.sh` goes on after a failed `apply` or `join` and can end with 0. The stored log is not affected: it shows `apply exit=0` and `join ... yes` | major (Codex), minor (Claude) | Stop when a step before the suites fails |
| Codex R6-04: the line that checks for a clean tree passes when `git status` itself fails | minor | `pending="$(git status ...)" && test -z "$pending"` |
| Claude R6-04: the comparison by hand in 2.9 uses the local `main`, which can be old | minor | `refs/remotes/origin/main...` in both commands |
| Codex R6-05: `prompts/README.**` without an opening `**` is not refused | minor | Compare pairs of marks |
| Claude R6-05: the text says that `$X/../` always stops the run; it does so only for words that a rule reaches | minor | Correct the text, or see "Cause" |
| Codex R6-06: no log shows the check of the owner patch on the base | minor | Log it, or write "not run" |
| Codex R6-07: the number 45 is not shown by a stored log. The Claude reviewer measured it on one tree: 1,827 without and 1,782 with the three empty folders | minor | Store that measurement |
| Claude R6-06, R6-07: pathspec from the root; the runbook log names no commit | nit | As described |

## Cause, and the recommended way out

Rounds 3 to 6 each found another spelling of an old path that the tool does not see. The tool guesses with patterns which old names are a mistake. Each pattern has a gap, and each fix can open a new one.

**Recommendation: no guessing.** After the moves, list every old name that is left in a live file, compare the list with a reviewed list in this folder, and stop at any difference, in the way `CR-029-kept-paths.tsv` works today. A new spelling then shows up as a new line and not as a silent pass. The search for hidden paths goes away, and the tool gets shorter.

First measurement on the result of `85386be`, with a simple search that is not reviewed: 134 places in 17 files, with 44 different spellings. Nearly all are other folders with the same name, for example `.claude/skills/`. Folder names without a slash are not in this number and must be added.

This is a new design of one check and needs the word of the owner, because the two tries are used up.
