# Triage: Codex review of pull request 1 (safe tidy)

Date: 2026-12-20. Triage by Claude (Orchestrator). Reviewer: Codex (profile `ak-review`), mode `diff origin/main`.

## Round 1: `codex-review-20261220T050348Z-272324.json`, at commit `531355f`

10 findings: 0 blocker, 8 major, 2 minor. 8 accepted, 2 accepted in part.

| ID | Severity | Finding | Disposition |
|---|---|---|---|
| R-01 | major | Patch parsing can miss a secret and print it | Accepted. The scanner no longer reads patches: it lists changed paths and blob IDs in NUL-delimited form and reads the blobs. Paths are printed safely |
| R-02 | major | Some `.env*` names are read; secret file names in the history are missed | Accepted. Every `.env*` name and every name that the review adapter refuses is reported and not opened, in the working tree, the staged content and the history |
| R-03 | major | The allow list can be a link out of the repository, and its text can appear in an error | Accepted. Links are not followed in any path component; an invalid list gives exit 2 without its text |
| R-04 | major | Staged secrets can pass | Accepted. Staged content that differs from the working tree is scanned |
| R-05 | major | Attributes can hide history; commit messages are not scanned | Accepted. Blobs are read whatever the attributes say; messages are scanned; a shallow clone is an error |
| R-06 | major | The owner list puts the leaked token after the merges | Accepted. The token is first in `STATUS.md` and `HANDOFF.md`. Not accepted: holding back this merge until the token is gone. The two do not depend on each other |
| R-07 | major | The `/ak` skill hands execution to editable text, and it is a protected file | Accepted in part. The skill now starts only tasks that the plan or an owner decision names, and reports an open owner stop first. The file is not on the protected list (`.claude/hooks/protected-paths.conf` covers settings and hooks), and plan task A1.4 names this skill for correction. The owner applies it by merging. `tooling/claude/README.md` wrongly called all of `.claude/` protected; corrected |
| R-08 | major | A1.4 is marked done with an exception that is not approved | Accepted. A1.4 is `IMPLEMENTED`, the exception is recorded in `pr1-checks.md`, and the owner decides it with CR-030 |
| R-09 | minor | `ai/prep/README.md` points to an old resume point | Accepted, corrected |
| R-10 | minor | The roadmap table omits K-04 and closes step 2 with A3 | Accepted, corrected |

Proof for R-01 to R-05: 11 new tests and one changed test. The old scanner fails all 12; the new one passes the whole file
(33 tests).

## Round 2: `codex-review-20261220T051243Z-317420.json`, at commit `66e2865`

12 findings: 0 blocker, 8 major, 4 minor. 9 accepted, 2 accepted in part, 1 needs no change.

| ID | Severity | Finding | Disposition |
|---|---|---|---|
| R-11 | major | An allow list that is not committed can hide a secret | Accepted. With `--commits`, the allow list must equal the committed file; otherwise exit 2. Without `--commits` the scan is a local preview, not the check before a pull request |
| R-12 | major | An ambiguous base name can empty the range | Accepted. An ambiguous base gives exit 2; the documented command uses `refs/remotes/origin/main` |
| R-13 | major | A token inside a longer file name can be printed | Accepted. A path is printed only when no format matches it, word boundaries ignored |
| R-14 | major | Removing NUL bytes can hide a token | Accepted. Such content is read as bytes and as UTF-16 in both byte orders |
| R-15 | major | A file can be replaced by a link between check and read | Accepted. The open file must be the one at the checked path, otherwise exit 2. The existing link tests pass; the race itself has no test, because it cannot be timed reliably |
| R-16 | major | Inherited `GIT_*` variables can point git at another repository | Accepted. The scanner and the tests remove them |
| R-17 | major | The `/ak` skill lets work go on during an owner stop, and does not start with `MP-ORCH` | Accepted in part. The skill now waits at an open owner stop. Not accepted: the start through `MP-ORCH`. `CLAUDE.md` says that a session resumes from `ai/prep/HANDOFF.md` while AK-PREP runs, and `AGENTS.md` says that `MP-ORCH` hands over to that file. The protected-path point is answered under R-07 |
| R-18 | major | Public records confirm that the leaked token is still usable | Accepted in part. The sentence is gone from `STATUS.md` and `HANDOFF.md`. Earlier commits of this branch and the stored review files keep it. `main` already says in public that no rotation record exists, and no record holds the value. Deleting the token (A2.5) is the real fix |
| R-19 | minor | A file name that is not valid UTF-8 is skipped | Accepted. It gives exit 2 |
| R-20 | minor | The name of a submodule entry is not checked in the history | Accepted. Names are checked before the entry type |
| R-21 | minor | Allow list entries with wrong types pass | Accepted. Both fields must be strings, and the reason must not be empty |
| R-22 | minor | Archived test transcripts hold agent instructions | No change. Content of files is data (`AGENTS.md` rule 7), and the deleted copies had identical twins that stay as evidence |

Proof for R-11 to R-14, R-16 and R-19 to R-21: 8 new tests. The scanner of round 1 fails all 8; the new one passes the
whole file (41 tests).

## Round 3 (last): `codex-review-20261220T053235Z-374754.json`, at commit `4bc7e5e`

6 findings: 0 blocker, 3 major, 3 minor. 4 accepted, 1 accepted in part, 1 waits for the owner.

| ID | Severity | Finding | Disposition |
|---|---|---|---|
| R-23 | major | Stored review files and earlier commits still describe the state of the leaked token | **Open, owner decision.** The branch is not pushed until the owner has deleted the token or has accepted the publication. The review files stay as Codex wrote them |
| R-24 | major | The `/ak` skill does not start with `MP-ORCH` and does not check prerequisites | Accepted. It starts with `MP-ORCH`, and a task starts only when its predecessors are finished with evidence |
| R-25 | major | A token in an ordinary file name is hidden but not reported | Accepted. File names are searched without word boundaries |
| R-26 | minor | A replaced parent folder can still lead to opening an outside file | Accepted in part. The open file must now be the one that was checked first, otherwise nothing is read. Opening without reading stays possible: Node has no call that opens a path below a fixed folder. No test covers the race |
| R-27 | minor | A deleted allow list is not compared with the committed one | Accepted |
| R-28 | minor | The check record misses a fourth file that cites a removed path | Accepted. The record names the stored review files, and the rule in CR-030 (MP-002) covers them |

Proof for R-25 and R-27: 2 new tests. The limit of three rounds is reached. Codex has not seen the corrections of this
round.

## Check of the round 3 corrections: `independent-reviewer` subagent (Claude), at commit `8f8dc2e`

Used because the Codex limit is reached. One finding on this pull request, accepted: in file content, a token directly
after other letters was missed (major). Word boundaries are now removed for content as for file names, with one new test
that the scanner of `8f8dc2e` fails. The other findings concern CR-030 and are in its triage file. This last correction
has tests but no second review.

## Second-model review: `independent-reviewer` subagent on Claude Sonnet, at commit `eced1c0` (asked for by the owner for the night work)

0 blocker, 0 major. Four findings on this pull request, all accepted and fixed.

| ID | Severity | Finding | Correction |
|---|---|---|---|
| S-1 | minor | The password rule still missed a value after other letters | The rule is written without a boundary; one new test, which the scanner of `eced1c0` fails |
| S-2 | minor | A short hash of a guessable password can confirm a guess | No hash is printed for passwords |
| N-1 | nit | `STATUS.md` counts two validators | Points to the folder instead of a count |
| N-4 | nit | The removal list still says that nothing is removed | Dated note at the top |

## Final review of the changed parts: same reviewer type and model, range `eced1c0..2e7b3a3`

0 blocker, 0 major. Four findings on this pull request, all accepted and fixed. The F-3 finding concerns CR-030.

| ID | Severity | Finding | Correction |
|---|---|---|---|
| F-1 | minor | A password in a file name still printed a hash of the path | The path is withheld; new test |
| F-2 | minor | A password that starts with a backslash and a capital S was missed | Narrower exception; new test |
| F-4 | nit | This file cited a decision that is recorded on a later branch | Reworded |
| F-5 | nit | The withheld hash of a connection string had no test | Assertion added |

The scanner of `2e7b3a3` fails both new tests. These corrections were checked by the tests, not by another review.
