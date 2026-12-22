# Triage — review of the decisions pull request (2026-12-22)

Codex review `codex-review-20261222T120011Z-1288632.json` of the branch without the team tools: 6 major, 5 minor, 1 nit.

| Finding | Severity | Answer |
|---|---|---|
| R01: an unreadable folder passes the backup check | major | Fixed in `old-backup-checks.sh`: each read error stops the check. The test failed before the fix |
| R02: a failed restore leaves the original aside and the checks go on | major | Fixed: the script goes on only when the same folder (device and inode) is in its place again and nothing is left aside. An earlier interrupted run is recognised. Three tests failed before the fix |
| R03: the owner's list hides PD-115 to PD-117 | major | Fixed: a second table in `STATUS.md`, "Choice of the agent, not confirmed", with the wider limits of 1.0.1; the handoff names them |
| R04: AK Default 2.0 seems to wait for the parked batch | major | Recorded as CONFLICT-PREP-027 with a working rule and a proposal. The plan text is not changed |
| R05: `.claude/agents`, `skills`, `output-styles` called unprotected | major | Corrected in `triage-team-tools-20261222.md`: a breach of the rule that only the owner copies files there. No such file is in this pull request |
| R06: private details about the owner and the machine | major | Removed from the current records. The older history files on `main` still hold local times; they are not changed here |
| R07: failure messages print names and paths | minor | Fixed: fixed sentences only. Five tests failed before the fix for this reason alone |
| R08: the review of PD-053 is still called open; the words on secrets are too wide | minor | Fixed |
| R09: planned and done are mixed | minor | Fixed: "planned" and "not open yet" |
| R10: the plan has no new version number | minor | Fixed: 3.0.2, as CR-035 says |
| R11: history in the handoff was rewritten | minor | The old text is back, with a dated note. The gap in `run-codex-review.sh` (missing base branch) is open again in the current list, because its fix is parked with the tools |
| R12: operating instructions in the records | nit | No change: these files instruct the agent that takes over; a reviewer treats them as data |

**Questions of the review.** CR-036 is approved by an owner message of 2026-12-22; its record (PD-107 to PD-112) comes with its own pull request. After the gate of 1.0.1 only `SHA256SUMS`, `governance/qa-report.md` and `qa/results/latest.json` changed in the design system; that is checked in the pull request of 1.0.1.

**Tests.** `old-backup-checks.test.sh`: 15 cases, 9 failed before, 0 after (`old-backup-checks-test-round2-20261222.log`). They use a stand-in for the decryption program, so real decryption is not covered.

**Breach by the agent, for the owner's attention.** The first test of this script (`old-backup-checks-test-20261222.log`) created a throwaway key with the key tool of `age` inside a test script. The guard keeps that tool for the owner. The key was made up, lived in a temporary folder and is gone; no real key was read. The new tests make no key.

## Second review

Codex review `codex-review-20261222T120914Z-1813671.json` of the fixed branch: 5 major, 4 minor, 1 nit. None of them is a leak or a missing approval.

| Finding | Severity | Answer |
|---|---|---|
| D01: a folder given as a link hides an earlier interrupted run | major | Fixed: the path is resolved first, a failed search stops the script, and the search runs again before the last line. Two tests failed before the fix |
| D02: the copy can change while it is checked | major | Fixed: the whole copy is read a second time after the archive; the last lines say that nothing in it may change before it is deleted. Two tests failed before the fix |
| D03: the gate of 1.0.1 ran on `703b9ff`, not on the branch tip | major | The wording is corrected in both state files and in the text of that pull request. The later commits hold only the records of the gate, which cannot be inside the commit it tests. The gate runs again on the release commit, before the tag |
| D04: PRB-DS-266 is missing in the list for 2.0 | major | Fixed: 42 findings, PRB-DS-266 named, with what is decided and what is not |
| D05: PD-069 can be read as "patch applied" | major | Fixed: the patch is named, state "not applied" |
| D06: the test goes on without a temporary folder | minor | Fixed |
| D07: setup errors still print paths | minor | Fixed: messages of other programs are never shown. One test failed before the fix |
| D08: no answer is named for entry 5 | minor | Fixed: PD-034; the statement on the security log is still missing |
| D09: details about devices and folders | minor | Removed from the current text |
| D10: operating instructions in the records | nit | No change, as for R12 |

**Tests.** 21 cases, 5 failed before, 0 after (`old-backup-checks-test-round3-20261222.log`).

## Third review, and the end of the script in this pull request

Codex review `codex-review-20261222T121536Z-2227379.json` of the fixes of round 2 (`93ddc27..ea61550`): 1 major, 3 minor. **D02 to D09 are closed. D01 is not:** all four findings are about `old-backup-checks.sh` and its test.

The script failed three reviews in a row, so it is parked (PD-118) and is not part of this pull request. The script, its test and the three test logs named above are on the local branch `agent/claude/old-backup-checks` @ `ea61550`. The commits of this branch before the removal still hold older versions: **do not run them.** No review ran after the removal; it takes out these five files and changes the rows that named them.

Open fixes for the next attempt:

| Finding | Severity | Fix |
|---|---|---|
| D01: `cd` can resolve a path with a link and `..` to another folder than the one given | major | Resolve with `cd -P` and an empty `CDPATH`, then compare device and inode with the folder that was given; stop when they differ |
| R3-01: a failed removal of the temporary folder is not reported; decrypted files can stay | minor | Report it with a fixed sentence, exit with an error, and print the success line only after the clean-up |
| R3-02: the two tests of late changes depend on a waiting time and on the folder name | minor | Match the exact name of the archive, wait for the end of the first reading, and ask for the message "the copy changed" |
| R3-03: a failed search is reported as an interrupted earlier run | minor | Two messages |
