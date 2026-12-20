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
