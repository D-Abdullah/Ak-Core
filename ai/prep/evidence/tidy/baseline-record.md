# Baseline record for the repository tidy (tasks A0.3 and A1.1)

Measured 2026-12-20 on `main` at `45c547a1f030e4d0f204b98306cec297ca94876c`, before any change of phase A1.
Every later check of phase A1 is compared with the values in this file.

## A0.3 Open pull requests and branches

| Check | Method | Result |
|---|---|---|
| Open pull requests | Public GitHub API | 0 |
| Pull requests 6, 7 and 8 | Public GitHub API | Merged. 7 is `d7fcd73`, 8 is `45c547a`, 6 is `96f686f` (PD-021) |
| Other remote branches | GitHub compare API | 4 branches, each 0 commits ahead of `main` |
| Local branches | `git branch --no-merged main` | None |
| Working tree | `git status --short` | Clean |
| Second worktree | `git worktree list` | One, made by another tool (Kilo), detached at `45c547a` (PRB-PG-024). Not touched |

Result: no open work touches a path that phase A1 removes or moves. Limit: `git fetch` does not work inside the agent
sandbox (no SSH key), so the remote state comes from the API and not from a fetch.

## A1.1 Manifest

| Item | Value |
|---|---|
| File | `baseline-manifest.txt`: sha256 of every tracked file |
| Files | 1497 (plan 3.0.0 says 1465; it counted at `f1f06e3`, before pull request 7 was merged) |
| Bytes | 14386713 |
| Check | `sha256sum -c --quiet ai/prep/evidence/tidy/baseline-manifest.txt`: exit 0 |

The manifest describes commit `45c547a`. After the first change of a listed file, check it on an export of that commit.

## Baseline of the checks

| Check | Command | Result |
|---|---|---|
| Reference checker | `node tooling/validators/check-references.mjs --root <clean export of HEAD>` | 273 files, 198 links, 0 broken. Missing backtick paths 1573. Unresolved ID references 170 (41 IDs) |
| Hook tests | `.claude/hooks/tests/test-hooks.sh` | 207 passed, 0 failed |
| AK Default checksums | `sha256sum -c SHA256SUMS` in `design/ak-default` | 534 entries, all OK |
| Duplicate evidence copies | Two separate scripts over git blob ids | 110 copies, 625749 bytes; both scripts agree on every class |

The reference checker runs on a clean export because the sandbox puts unreadable placeholder files in the working tree.
Task A1.4 passes when broken links stay at 0 and missing backtick paths do not rise above 1573.

These values were read from the command output of the session. Except for the manifest, the raw output is not stored.
