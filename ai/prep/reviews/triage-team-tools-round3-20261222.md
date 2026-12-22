# Triage: review of the team tools, round 3

Date: 2026-12-22. Reviewed: `agent/claude/team-tools`, `f5cc97e..9890aa6` (the fixes of round 2).

| Reviewer | Result |
|---|---|
| Codex, level final, JSON `codex-review-20261222T080125Z-237689.json` | 4 major, 4 minor (X3-01 to X3-08; in the JSON R3-01 to R3-08) |
| Claude `independent-reviewer`, fresh context, own runs | FAIL: 2 major, 3 minor, 2 nits (C3-1 to C3-7) |

Neither found a weakened guard, nor a run without a valid result that was reported as a review. Under PD-114, point 2, this is the first failed review after the owner's message. When the next one also has a major, the item stays unmerged, with the reason written here, and the next independent item starts.

| Finding | Severity | Decision |
|---|---|---|
| X3-01: a dead process that nobody collected (zombie) keeps the lock | major | Accept: count only live processes |
| C3-2: after Ctrl-C a background process that ignores INT keeps script and lock | major | Accept: when the job itself has ended, the rest of its session gets TERM; one line says what the script waits for |
| X3-05: a stop during the start can be lost, so the job runs to its end | minor | Accept: the result of a cancelled job is never 0 |
| C3-3: the exit code of a fast job is lost after a signal | minor | Accept |
| X3-02: a stopped adapter can leave Codex helpers in another process group, which go on writing in the task folder | major | Accept: Codex gets a session of its own, the stop reaches the whole session, with a time limit and a check at the end |
| C3-7: a signal at the very end gives 143 although the result is stored | nit | Accept |
| X3-03, C3-1: block 1.3 throws away the owner's own edits, and the STOP of a dirty tree sends the owner there | major | Accept: 1.3 runs only after 1.1 has applied the patches in this terminal, and saves the present changes to a named file first; the message no longer points to 1.3 |
| X3-04: 2.1 says that `main` is clean without looking after the switch and the pull | major | Accept |
| C3-5: 1.2 commits without checking that the files are still those that 1.1 checked | minor | Accept |
| X3-08, C3-6: result lines that can be untrue (2.2, 2.4) | minor, nit | Accept: say only what the block has seen |
| X3-06: a staged file that was removed again is missing in the notice about uncommitted changes | minor | Accept |
| X3-07, C3-4: tests that can pass although the job never started or the signal reached only one group | minor | Accept |

Closed from round 2, by both reviewers: R2-01, R2-04, R2-05, R2-06, R2-07, N2, N6, N8. The other items are carried by the rows above. N9 was no code item: it asked for a note in the evidence, which the decision commit holds.
