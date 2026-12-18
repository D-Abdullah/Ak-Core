# Codex review 5: resolution (R-85..R-104)

Review: `ai/runs/codex-review-20261218T054116Z-953479.json`. Verdict: REQUEST CHANGES, 20 findings (6 blocker,
13 major, 1 minor). The owner decided to fix all 20 and keep daily-report in PR 3. Status: IMPLEMENTED, not
committed. The security-review fixes SEC-04..SEC-07 are folded in (see `CODEX-REVIEW-4-RESOLUTION.md`). R-85
duplicates SEC-04 and R-89 duplicates SEC-06.

## Evidence

- Full harness: `ai/prep/evidence/setup-redesign/round13/test-run.log`: 159/159 pass, real age 1.2.1. Also in
  `STATUS.txt`.
- Daily-report regression tests: `tooling/tests/test-daily-report-review5.mjs`, 11 cases. On the working tree:
  11 pass. On the 3b02d36 skill (`git archive 3b02d36`): 0 pass, 11 fail.
- Installer, backup and validator regression tests: `tooling/tests/test-setup-review5.sh`, 9 checks. On the
  working tree: 9 pass. On the 3b02d36 tree: 9 fail.
- The harness runs both suites as steps.
- Self-tests: guard 272/0, hook tests 205/0, Codex rules 52/0, keyring 47/0.
- ShellCheck 0.11.0 (`-S warning`): only the allowed SC2088 (x2, validator).

## Findings

| ID | Sev | Fix | Test |
|---|---|---|---|
| R-85 | blocker | Same as SEC-04. `lib/git.mjs` runs plumbing only (`rev-parse`, `symbolic-ref`, `cat-file`, `diff-tree --no-ext-diff --no-textconv`, `rev-list`). The `log.showSignature` and `gpg.*` programs are forced off, and lazy fetch and every transport are disabled (SEC-05) | "R-85: signed HEAD with log.showSignature and hostile gpg programs runs no program"; harness SEC-04 |
| R-86 | blocker | Before any write, the installer and backup refuse an existing managed ancestor or backup parent unless it is a real directory you own that no one else can write. Exception: group-writable is accepted for a private user group (named like the user, primary gid, no other members) | "R-86:" in test-setup-review5.sh (0777 `.claude`; 0777 `backups/ak-setup`) |
| R-87 | blocker | The cron installer treats only "no crontab for <user>" as empty. Any other `crontab -l` failure aborts with nothing written. A malformed managed block also aborts. A failed `crontab` write exits nonzero | "R-87: a failed crontab read aborts install and removal with zero writes" |
| R-88 | blocker | `writeAtomic()` (`lib/lock.mjs`) writes an exclusive temp file in the same directory, fsyncs it, renames it and fsyncs the directory. It is used for the worklog, the archive, the cron runner and the crontab temp file. The archive is written first. A retry recognizes lines that are already archived (`alreadyArchived`), so nothing is duplicated or lost. V6 checks `movedLines === archiveGained + alreadyArchived` | "R-88: partial write plus ENOSPC during archive and worklog rewrites loses nothing; retry is exact" (fault injection on each file) |
| R-89 | blocker | Same as SEC-06. The command id is built only from the gate invocation's argv, filtered to a fixed vocabulary. No user text is stored | "R-89: quoted secrets in a gate command never reach anything the hooks write"; harness SEC-06 |
| R-90 | major | `.claude.json` must be absent, whatever its type. An existing non-directory on a managed path is refused. Checked before any write, dry run included | "R-90:" |
| R-91 | major | Generated MOVE and UNDO scripts run under `set -eu`. Every `mkdir`, `mv` and `test` has its own `\|\| { echo …; exit 1; }`. UNDO checks all moved originals and free targets before it relocates anything | "R-91:" |
| R-92 | major | Backup takes the lock before it discovers scope. MOVE lists only archived roots. A root that appears or disappears during the backup fails it and removes the backup | "R-92:" |
| R-93 | major | `aks_rmtree` restores owner rwx on directories, without following symlinks, removes the tree and verifies it is gone. "backup verified" prints only after the plaintext is gone. A failed cleanup makes the trap exit nonzero | "R-93:" |
| R-94 | major | The jq wrapper inspects only file arguments, not `--arg` values. Each settings file is parsed on its own. A parse or read failure is a FAIL, never a count of zero | "R-94:" |
| R-95 | major | Allowlist entries are shape-checked. jq output and exit status are captured. The row count must equal `.entries \| length` | "R-95:" (`entries:[1]`) |
| R-96 | major | Each result file is a `mktemp` name. Intermediate files go in a private `mktemp -d` work dir. Any evidence write failure exits 73. Nothing is written through a planted symlink | "R-96:" (frozen date, planted symlink, two concurrent runs) |
| R-97 | major | `--dry-run` and `--remove --dry-run` compute everything in memory, print only the managed block and perform zero writes (no crontab, runner or reports dir). Unrelated crontab lines are never printed | "R-97: --dry-run and --remove --dry-run perform zero writes" |
| R-98 | major | A small shell lexer gives the real argv of each simple command, so `printf "pnpm test"` is not a gate, and `git commit --dry-run` and `git rev-parse` are not commits. The exit code comes only from the payload: an explicit `exitCode`, a `PostToolUse` Bash object result, or a `PostToolUseFailure` "Exit code N" line. Otherwise the status is unknown and nothing is recorded. A commit is logged only when the newest HEAD reflog record is a `commit` to that sha written during the tool call | "R-98: only real invocations with a payload exit status, and only new commits, become evidence" |
| R-99 | major | V2 checks each `cmd:` citation only against command events of the entry's own project path and calendar day | "R-99: V2 evidence is scoped to the entry's own project and day" |
| R-100 | major | The commit event records discovery and the worklog entry is published separately. A redelivered payload whose commit event has no matching `entry` event re-publishes the entry, under the lock and atomically | "R-100: a failed worklog write is repaired when the hook payload is redelivered" |
| R-101 | major | A callback never runs without the lock. On timeout, `withLock` returns `{ ok: false }`: appendEntry and archive throw and modify nothing. A lock is reclaimed only when its recorded pid is dead, never by age. A lock without a pid is reclaimed after 10 s. Reclaim uses rename, so it cannot delete a lock that was just created | "R-101: under contention with a live holder no mutating callback runs unlocked" |
| R-102 | major | `--send` archives the exact validated snapshot (project → day → lines). Entries appended after the report was composed stay live | "R-102: archiving after a report moves only the reported entries" |
| R-103 | major | Diagnostics name an entry by project, day and position (`entry #n`), never by its text. The V1 subject note and every printed diagnostic pass through `redactSecrets()`. Commit subjects are masked before they are persisted. Hook debug and error logs are masked | "R-103: diagnostics and persisted hook data never print a credential" |
| R-104 | minor | The AC-05 MANUAL guidance now says to set `failIfUnavailable=true` in the installed settings and re-run the validator, with no reinstall. Stale `--fresh` and rollback text was removed from `tooling/codex/config.toml` and `tooling/codex/rules/ak-protected.rules` | "R-104:" |

## Notes and limits

- R-98: the `PostToolUse` result shape comes from the Claude Code hooks reference
  (https://code.claude.com/docs/en/hooks, read 2026-12-18): `tool_response` is the tool's result object, and a
  `PostToolUseFailure` error starts with `Exit code N`. VERIFIED from that page. The baseline registers the hook on
  `PostToolUse` only, so a failed gate leaves no event. That is acceptable because V2 needs an exit 0. Registering
  on `PostToolUseFailure` is possible later.
- R-98 commit proof: a repository with `core.logAllRefUpdates=false` writes no reflog, so its commits are not
  logged. This fails closed.
- R-101: the R-101 test holds the lock with a live pid and an aged mtime. It does not suspend a process mid-write.
- A bug found and fixed during this work: the first version of the R-99/R-102 test child processes did not pin
  HOME. The test then created two empty directories under the real `~/.claude/projects/` (no files). They were
  removed (`rmdir`), and the runner now refuses to run when HOME is not the private test home.
- Pending: an independent review of this change set (Codex round 6).
