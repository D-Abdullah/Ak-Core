# Triage: review of the move preparation (CR-029), round 3

Date: 2026-12-22. Reviewed: `agent/claude/move-preparation`, range `52a6655..8ebc838` (the fixes of round 2).

| Reviewer | Result |
|---|---|
| Codex, 30-minute limit, static, JSON `codex-review-20261222T104150Z-186308.json` | 4 major, 2 minor. Closed: CR029-02, 03, 05 to 08, N-1, N-3. Not closed: CR029-01, CR029-04 |
| Claude `independent-reviewer`, fresh context, own runs on a merge of the three branches | PASS: 2 minor, 4 nits. All findings of round 2 closed |

The stricter result counts, so the item is not done. It is fixed and reviewed once more. If a major is left then, the reason is written down, the item stays unmerged and the decisions pull request goes on without it (PD-114, point 2).

| Finding | Severity | Decision |
|---|---|---|
| R3-01: `prompts/README.md:12+notes` passes, because only the first digit of a line number is read | major | Accept. Read the complete line suffix, then a known ending or the end of the text |
| MP3-01: a path in bold is read as a glob, so a missing file is neither listed nor refused | minor | Accept. `**` directly after a file name is an ending |
| MP3-02: the character before a path is not checked | minor | Accept. An unknown character before a path stops the run, as after it |
| R3-02, MP3-03: when only the removal of the temporary folder fails, the message says "unchanged" although the files are replaced | major / nit | Accept as major: a false record. State the real result, name the folder that is left |
| R3-03: "stop at the first line that fails" stops at `grep -c` with the expected answer 0 and at the expected rejects | major | Accept. Each step names its expected exit status |
| R3-04: option (b) lets an agent apply the owner patch in a clone | major | Accept. Agents repair the patch text and use only `git apply --check` and `--stat`; the owner applies it. The tests that apply it in a throwaway clone stay what they are, a simulation, and no step for an agent |
| R3-05: the search for `.rej` files passes when `git` itself fails | minor | Accept. Check the exit status first; write a new patch to a temporary file and replace the old one at the end |
| R3-06, second half of MP3-03: "all files or none" is not always true | minor | Accept. Say what happens after a failed return or a killed process, and how to repair it |
| MP3-04: two checks have no test | nit | Accept. One test for each |
| MP3-05: the index row does not name the open Part 20 line | nit | Accept |
| MP3-06: the merge with AK Default 1.0.1 has one more conflict, and 22 protected files with the agent tools | nit | Accept. Add both facts to 2.10 |
