# Triage: ADR-0025 and CR-034 (tasks A2.7 and A2.9), Codex round 1

Date: 2026-12-20. Triage by Claude, the writer of both drafts; the reviewer was Codex, round 1.
Review file: `ai/prep/reviews/codex-review-20261220T061820Z-3264089.json` (0 blocker, 9 major, 2 minor).

**Result.** 11 findings, all accepted, none rejected. Each was checked against the patch text and the launcher file.
Rounds 2 and 3 and the second-model review are below. Both drafts stay `PROPOSED`, both patches stay unapplied, the launcher stays locked.

"RED 2" is the new test run against the round 1 patch. All runs are in `ai/prep/evidence/a2/cr-034-tests.log`.

| ID | Severity | Finding | Verdict | Correction |
|---|---|---|---|---|
| ISO-01 | major | Off for the user but on in the project gives RISK, even when the `bwrap` probe fails | Accepted; shown by RED 2 | RISK only when the effective value is false because of the user settings alone. Otherwise the earlier rules give FAIL. Tested with a working and a failing probe |
| ISO-02 | major | Any `PD-nnn` and `AR-nnn` is accepted; extra root keys are accepted | Accepted; shown by RED 2 | The whole record must equal the one fixed AR-001 and PD-027 record. Committed PD-026, AR-999 and an extra root key are tested |
| ISO-03 | major | A clean `git diff` does not prove that the parsed bytes are the committed ones | Accepted; shown by RED 2 | The blob of the `HEAD` commit is parsed, and the working file must be byte-identical. Tested with assume-unchanged |
| ISO-04 | major | The installer ships the sandbox off without a record | Accepted; shown by RED 2 | Off only with the valid committed record; otherwise on, as today. The message follows the result. One shared check in `tooling/lib/ak-setup-lib.sh`. The template keeps `true` |
| ISO-05 | major | Inherited `GIT_*` variables can point the test at another repository | Accepted | The variables are dropped, and the test stops when the git folder is not in its temporary folder. A sentinel repository stays unchanged |
| ISO-06 | major | The test does not use the launcher's real condition | Accepted, with a limit | The condition is taken from the launcher file and evaluated on real validator output; three changed launcher copies turn the test red. The launcher was not changed or started. `fails=0`, exit 0 and the stored RISK line are tested on a complete install |
| ISO-07 | major | Option A claims more than the boundary gives | Accepted | The ADR lists what is and is not guaranteed. New: designated account (T1), unit restrictions (T14), relay test (T15), residual risk for unlisted sockets and services |
| ISO-08 | major | The live test passes on unrelated failures and can publish | Accepted | Disposable private target, positive controls, expected denial reasons, INCONCLUSIVE for infrastructure errors, comparison of pull requests and API state, sanitized evidence |
| ISO-09 | major | Top scores for unproven conditions; D is ranked although it cannot meet U2 | Accepted | Mandatory conditions come first and D is out. A gets 4 for D2 and D3; C gets the same D3. Result: A 3.90, C 3.85, a near tie. A stays the proposal on three conditions, otherwise C |
| ISO-10 | minor | Local `VERIFIED` facts have no stored observation | Accepted | `ai/prep/evidence/a2/host-observations-20261220.md`, dated, without user or host name. Later reduced (X-3) |
| ISO-11 | minor | The owner's commands can stage unrelated changes and commit before testing | Accepted | For the owner only. Stops on a changed tree, stages exactly the files of the patches with `git apply --index`, shows the diff and tests before the commit. Tried with unrelated edits |

Open for the owner at B5: whether the account sign-in rule of Codex for public repositories covers a local run.

## Round 2

Review file: `ai/prep/reviews/codex-review-20261220T064811Z-3159216.json` (0 blocker, 6 major, 2 minor).
8 findings, all accepted, none rejected.
The log `cr-034-tests.log` now holds the runs of this round; "RED 2" there is the new test against the earlier patch of commit `cc21b0d`.
Some corrections replace those of round 1: ISO-02 to ISO-04, ISO-06 and the fallback of ISO-09.

| ID | Severity | Finding | Verdict | Correction |
|---|---|---|---|---|
| ISO-20 | major | A doubled JSON key passes the record check | Accepted; shown by RED 2 | The committed and the working file must be one fixed text, byte for byte. No JSON is parsed. One test per reason for refusal |
| ISO-21 | major | The test can write through a symlink in the copied tree | Accepted | A tooling tree with any symlink is refused before the first write, and the hook file is removed and created new. Tried with a linked file and a linked folder |
| ISO-22 | major | The launcher test executes extracted text and misses control flow | Accepted, with a limit | No launcher text is executed. The exact line must be there once and at the top level (a syntax check of the text before it), and its pattern is tested as data. Five changed launchers turn the test red. An early `exit` is not seen; the ADR now asks for a callable eligibility check |
| ISO-23 | major | Address filters do not give "DNS only" | Accepted | Claim narrowed. Ports on allowed addresses, unlisted addresses and open sockets are named as residual risk. T15 is called a sample |
| ISO-24 | major | A denial after a successful login can pass | Accepted | Any authenticated identity is a U2b failure; an unclear denial is INCONCLUSIVE |
| ISO-25 | major | The fallback C can share the failed condition | Accepted | C needs its own conditions; a failed shared condition or a failed C means runs stay attended |
| ISO-26 | minor | The owner's block can still commit unrelated changes | Accepted | Two blocks with checked exit codes. The second compares the staged tree with the reviewed one and commits named paths. Tried with four disturbances |
| ISO-27 | minor | The RISK line may come from an earlier run; failing probe not tested | Accepted | Each run has its own evidence folder with exactly one file. The complete install is tested with a working and a failing probe. Two changed validators turn the test red |

(Superseded by X-4: the installer option no longer exists.) The reviewer's question: the record is public, so the installer does not follow it by itself. Only `--sandbox-off-accepted`
together with the record installs the sandbox off. This default is a point for the owner (CR-034, section 3).

## Round 3

Review file: `ai/prep/reviews/codex-review-20261220T072345Z-1083741.json` (0 blocker, 3 major, 4 minor).
7 findings, all accepted, none rejected. This was the last Codex round, so Codex has not seen these corrections.
The runs are at the end of `cr-034-tests.log`, in the sections that start with "R3". The updater suite, the review-5 suite
and the changed validator copies were not repeated.

| ID | Severity | Finding | Verdict | Correction |
|---|---|---|---|---|
| ISO-40 | major | Option A can qualify although U2b is not met | Accepted | The ADR says that A does not meet U2b as written. It is out unless the owner accepts the named residual risk at B5 and U2b is changed through a change request. D2 of A goes from 4 to 3, so A has 3.65 and C 3.85. **The proposal changes from A to C**; without a choice, runs stay attended |
| ISO-41 | major | The owner can commit a change that the shown diff did not have | Accepted | Block 1 fixes the staged tree first, shows the diff of that tree and stops when it changed during the test. Block 2 also compares the tree of the new commit. Tried with a named file that is staged during the test |
| ISO-42 | major | T9 can pass without a sandboxed command | Accepted | Both tools must run one allowed and one denied command in their sandbox, with a control. Text-only answers are INCONCLUSIVE, a fallback is a FAIL |
| ISO-43 | minor | The launcher test can take an argument for an active check | Accepted, claim narrowed | It is now called a check of the text. The continued no-op command was tried and is not seen; CR-034 says so. The callable eligibility check stays a condition of the unlock change |
| ISO-44 | minor | The verdict of T10 conflicts with the denials of T11 | Accepted | T10, T11 and T12 have separate verdicts. A successful listing alone is a FAIL |
| ISO-45 | minor | The test follows a symlink at the source record | Accepted; shown with the earlier test | Every copied source path is refused when it is a symlink, before anything is copied |
| ISO-46 | minor | An error of `git cat-file` is lost | Accepted; shown by "R3 RED" | The bytes go to a temporary file, and the exit code is checked before the comparison. Tested for the validator and the installer |

The reviewer's question, whether PD-027 covers other users: it does not say so. CR-034 section 3 now asks the owner to accept
or limit that they get `RISK` instead of `FAIL`. Recommendation: accept.

## Second-model review

Reviewed commit: `0dbb409`. Result: 0 blocker, 0 major, 4 minor, 3 nits, 1 question. The findings reached the writer as a
message of the coordinator, so this branch holds no review file. Each one was checked first; all 8 are accepted.
The runs are in the sections "R4" of `cr-034-tests.log`.

| ID | Severity | Finding | Verdict | Correction |
|---|---|---|---|---|
| X-1 | minor | C is proposed, but guarantees, unlock shape and tests are written for A | Accepted | New table of what C gives and does not give, marked as untested. The unlock shape and T1 to T15 say what applies to C. T2 and T14 have a C case now |
| X-2 | minor | The owner questions are not multiple choice; the sign-in question has no recommendation | Accepted | Numbered choices, recommendation first, in both documents. Sign-in: ask OpenAI support in writing; without a yes by B5, an API key with a limit |
| X-3 | minor | The public repository would hold needless details of the owner's machine | Accepted | Only virtualization and the group membership stay. The same values are gone from F8, F13 and CR-034. The three stored reviews do not hold the removed values. **Earlier commits of this branch do** |
| X-4 | minor | The installer option is larger than A2.9 needs | Accepted | Option, its tests and its owner question are removed. The record check moved into the validator; library and installer are not touched. This replaces the installer parts of ISO-04, ISO-20 and ISO-46 |
| X-5 | nit | Launcher text checks and long owner blocks | Accepted | The 4 text checks are cut, and CR-034 says that nothing is proved about the launcher. This replaces ISO-06, ISO-22 and ISO-43. The blocks are shorter with the same stops, and also run under `zsh` |
| X-6 | nit | The option "template to false" is missing | Accepted | Added as option (e), rejected |
| X-7 | nit | The sandbox runtime is not considered | Accepted | Option F, excluded because of U2a. The reason is an ASSUMPTION; its `bwrap` base and beta state are VERIFIED (F16) |
| X-8 | question | Why ADR-0025 | Answered | ADR-0022 to ADR-0024 are reserved by CR-031; one line in the header says so |

## Final review of the changed parts (second model, commit `ca247b7`)

Result: 0 blocker, 0 major, 1 minor, 3 nits. X-1 to X-8 are closed. The reviewer repeated the AC-05 test (31 of 31, 32 of 32),
15 further validator cases and the owner blocks in `bash` and `zsh`, with disturbed cases that the writer had not listed.

| ID | Severity | Finding | Verdict | Correction |
|---|---|---|---|---|
| N-1 | minor | The ADR does not say why a rest risk of U2b puts A out and not C | Accepted | One paragraph names the difference. C now also needs the owner's acceptance of the named rest risk |
| N-2 | nit | T1 refuses a start on the host, but the host part runs there | Accepted | "Start the guest part on the host" |
| N-3 | nit | A round 2 note still describes the removed option | Accepted | Marked as superseded |
| N-4 | nit | Option F is listed before option E | Accepted | Rows swapped |

These last text corrections were checked by the coordinator only, not by a further review round.
