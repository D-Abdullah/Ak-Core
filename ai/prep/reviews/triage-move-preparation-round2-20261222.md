# Triage: review of the move preparation (CR-029), round 2

Date: 2026-12-22. Reviewed: `agent/claude/move-preparation` @ `52a6655`.

| Reviewer | Range | Result |
|---|---|---|
| Codex, 30-minute limit, JSON `codex-review-20261222T075629Z-4131205.json` | `ffea077..52a6655`, static | 5 major, 3 minor, 1 nit |
| Claude `independent-reviewer`, fresh context, own runs | `950aead..52a6655` | PASS: F-1 to F-7 closed, 4 minor |

The stricter result counts, so the item is not done. It is fixed and reviewed again (PD-114, point 2).

| Finding | Severity | Decision |
|---|---|---|
| CR029-01: the check of a rewritten path stops at a character such as `+`, so a wrong target can pass | major | Accept. Refuse a path that continues with a character the check cannot read |
| N-1: a path that the new rule keeps is named nowhere; a bare folder name can be kept by mistake | minor | Accept. Record kept paths in a list that is compared on every run |
| CR029-02: a test that is killed by a signal counts as passed in the runbook | major | Accept. Only exit status 0 is a pass |
| CR029-03, N-2: three "after" values in section 6 come from the earlier version of the tool | major (Codex), minor (Claude) | Accept as major. Correct them, name the base, explain the one additional unresolved ID |
| CR029-04: `--record` and `refresh` write several files one after the other; the message after a failure says that nothing changed | major | Accept. Write all or nothing, and a true message |
| CR029-05: 2.10 can lead the owner to overwrite a repaired owner patch | major | Accept. Two separate procedures, protected files only by the owner |
| CR029-06: the list of edits is compared only after the commits | minor | Accept in part. The clone is made to be thrown away; the summary must not look finished before the comparison, and the failure must say that the clone is not usable. Moving the comparison before the writing only if it is simple |
| CR029-07: the command that replaces the diff of 2.6 accepts text that is no patch | minor | Accept. It must parse as a patch of `AK-CORE.md` alone and fit the base |
| CR029-08, N-4: the merge conflicts and the order with the team tools are not in 2.10 | minor | Accept |
| N-3: the Part 20 line is not marked as added after the approval | minor | Accept. Status, section 5 and the pull request name it |
| CR029-09: logs hold text that looks like an instruction | nit | No change. The adapter marks all material as untrusted, and evidence is stored as it was. The self-test already covers planted instructions |
