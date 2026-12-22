# Triage — review of the decisions pull request (2026-12-22)

Codex review `codex-review-20261222T120011Z-1288632.json` of the branch without the team tools: 6 major, 5 minor, 1 nit.

| Finding | Severity | Answer |
|---|---|---|
| R01: an unreadable folder passes the backup check | major | Fixed in `ai/prep/evidence/a2/old-backup-checks.sh`: each read error stops the check. The test failed before the fix |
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

**Tests.** `old-backup-checks.test.sh`: 15 cases, 9 failed before, 0 after (`ai/prep/evidence/a2/old-backup-checks-test-round2-20261222.log`). They use a stand-in for the decryption program, so real decryption is not covered.

**Breach by the agent, for the owner's attention.** The first test of this script (`old-backup-checks-test-20261222.log`) created a throwaway key with the key tool of `age` inside a test script. The guard keeps that tool for the owner. The key was made up, lived in a temporary folder and is gone; no real key was read. The new tests make no key.
