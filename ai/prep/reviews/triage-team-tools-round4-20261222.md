# Triage: review of the team tools, round 4, and why they stay unmerged

Date: 2026-12-22. Reviewed: `agent/claude/team-tools`, `9890aa6..bd10001` (the fixes of round 3).

| Reviewer | Result |
|---|---|
| Codex, level final, JSON `codex-review-20261222T113324Z-3627068.json` | 5 major, 3 minor |
| Claude `independent-reviewer`, fresh context, own runs | FAIL: 1 major, 1 minor, 1 nit |

**Decision (PD-117): the item is parked.** This is the second failed review after the owner's message, so the tools are not merged and are not part of the decisions pull request (PD-114, point 2). The adapters on `main` stay in use. The owner patches for the protected files (`tooling/patches/2026-12-22/` on that branch) belong to this item and wait with it.

**Why it failed again.** Every round fixed its findings and added code for signals, process trees, time limits and the way back; the next review found faults in the new code. Both reviewers found the same regression on their own: Ctrl-C now ends the adapter and leaves Codex running. The tests of the writer signalled only the adapter, not the process group, as a terminal does.

| Finding | Severity | Assessment |
|---|---|---|
| X4-01, C4-01: Ctrl-C, or a signal to the process group, interrupts the waiting `sleep`; the script ends before the clean-up and Codex goes on | major | True, shown by both. Claude tried a fix of two lines (`sleep ... \|\| true` in both adapters): nothing was left running in any case |
| X4-02: after `git rm --cached` and a new file at the same path, going back can overwrite that file without a saved copy | major | Plausible, rare. Claude's 15 scenarios for each shell did not include it |
| X4-03: a file that is staged between the check and the commit gets into the owner's commit | major | Plausible. Needs a second process that stages files in the same seconds |
| X4-04: a signal just after a finished task records it as cancelled | major | Plausible. Claude found no contradiction at 24 moments, but in the review adapter, not in the task adapter |
| X4-05, C4-02: a run that ends with 0 after its time limit counts as a success | major / minor | True for the mechanism. Not known for the real Codex |
| X4-06: a process that is started by the TERM handler of a job keeps the lock | minor | Plausible |
| X4-07: three messages say more than the block knows | minor | Not checked again |
| X4-08: two file names that are not valid UTF-8 can become one in the notice | minor | Plausible |
| C4-03: no stored test for `part1.sh` | nit | True |

**Closed in round 4 according to both reviewers:** X3-01, X3-04, X3-05, X3-06, X3-07, C3-2, C3-3, C3-4. They disagree on X3-03, X3-08, C3-1, C3-5 and C3-6 (Claude: closed; Codex: not closed) and on C3-7 for the task adapter.

**Recommendation for the owner:** one more attempt with a smaller scope, in two parts.

1. The parts that no review of rounds 3 and 4 questioned (splitter, levels, metrics, task brief) without the new signal and process code, as a pull request of their own.
2. The signal handling again, simpler: one shared file for both adapters in place of two copies, with tests that signal the process group. The owner patches in a third, very short pull request.

Checks of the writer on `bd10001`, not a release proof: offline 157/157, splitter 19/19, hooks 207 and 209 with the patches, unattended 123/123, agent setup 165/165, pasted blocks 92/92.
