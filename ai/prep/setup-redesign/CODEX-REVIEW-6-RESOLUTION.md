# Codex review 6: resolution (R-105..R-117, SEC-08, SEC-09)

Review: `ai/runs/codex-review-20261218T070130Z-4042360.json` (HEAD d4130b5). This was the last review round. Owner
decision (2026-12-18): fix the blockers only and record every other finding as a known issue. Status: IMPLEMENTED,
not committed.

## Evidence

- Full harness: `ai/prep/evidence/setup-redesign/round14/test-run.log`: 162/162 pass, real age 1.2.1. The result is in
  `STATUS.txt`.
- `tooling/tests/test-daily-report-review6.mjs` (8 cases):
  - working tree: 8 pass;
  - d4130b5 skill (`git archive d4130b5`): 0 pass, 8 fail.
- `tooling/tests/test-review6.sh` (2 checks):
  - working tree: 2 pass;
  - d4130b5 tree: 0 pass, 2 fail.
- The harness runs both suites. It also adds an AC-06 failure step for a missing backup-tree deny rule.
- No regression in earlier suites:
  - review 5 suites still pass: daily-report 11/11, setup 9/9;
  - SEC-04..07 probes pass;
  - V1, V3, V5 and V6 controls fire.
- Self-tests:
  - guard 272/0;
  - hooks 205/0;
  - Codex rules 52/0;
  - keyring 47/0.
- ShellCheck 0.11.0: only the allowed SC2088 (x2, validator).

## Fixed (blockers and security notes)

| ID | Sev | Fix | Test |
|---|---|---|---|
| R-105 | blocker | `tmp` starts empty and is never inherited. It is set only after `mktemp -d` succeeds and the result is a real directory. Cleanup removes only that recorded path. The `/nonexistent` fallback is gone from both the installer and the backup script | "R-105: a failed work-dir mktemp removes nothing and releases the lock" (recording `aks_rmtree` double, mktemp stub) |
| R-106 | blocker | `readWorklog` keeps everything above the first date heading (owner notes, undated entries) as a verbatim preamble, and `renderWorklog` writes it back. Every rewrite (append and archive) first proves it is lossless: all non-blank lines survive, except the lines the operation moves out on purpose. Otherwise it throws and writes nothing. For archive, this check runs before the archive file changes | "R-106: an append keeps an owner preamble and an undated entry above the first date heading" |
| R-107 | blocker | The lockfile records pid and process start time (Linux `/proc`), so a reused pid is not mistaken for the owner. Reclamation is single-winner per observed lockfile: the reclaimer creates an O_EXCL marker named after the lock's device, inode and change time, re-checks that the path still names that file, and only then unlinks it. A late reclaimer finds the marker and does nothing. Release unlinks only if the path still names this process's lockfile | "R-107: two reclaimers of the same dead lock never run callbacks concurrently" (second reclaimer paused at its first reclamation step until the first holds the lock) |
| R-108 | blocker | Markers count only as exact whole lines. The managed block must have exactly the shape the script writes (markers, comment lines, one `daily-draft.sh` schedule line), or the script aborts with nothing written. Bytes outside the block are preserved (no blank-line collapsing) | "R-108: marker strings inside ordinary comments never remove an unrelated job" (install and remove) |
| R-109 | blocker | Reports are written only inside a reports directory that is a real directory owned by the user. An existing report path is opened with `O_NOFOLLOW`. A symlink, a hard link (`nlink > 1`) or a non-regular file is refused and nothing is written. An existing regular file with other content (for example an owner edit) is kept, and the draft takes the next versioned name (`<date>-2.md`, ...). New files are written to a temp file in the reports directory and renamed into place | "R-109: a report draft never writes through a symlink or hard link, nor over an owner-edited report" |
| R-110 | blocker | The baseline denies `Read`, `Edit` and `Write` on `~/backups/ak-setup/**`, which covers the `moved/` and `installed/` plaintext copies. AC-06 FAILs when any of the three rules is missing | "R-110: baseline denies Read/Edit/Write on ~/backups/ak-setup/** and the validator checks it"; harness "R-110: AC-06 FAIL when the backup-tree read deny rule is missing" |
| R-111 | blocker | The inline-credential shape accepts a credential word at the end of a longer variable name (`CONTEXT7_API_KEY`, `GH_TOKEN`) and quoted values. A `github_pat_` fine-grained token shape was added. One shared list drives capture masking, diagnostics and V5 | "R-111: prefixed key variables and fine-grained GitHub tokens are redacted and fail V5" |
| R-112 | blocker | `appendEntry` refuses an entry when any free-text field has a secret shape. It refuses before building, writing or printing anything, with a fixed message. `worklog.mjs list` masks historical entries | "R-112: a manual worklog entry with a secret is refused before any write or print" |
| SEC-08 | medium | `headCommit` masks secret shapes in the full subject before it truncates to 120 characters | "SEC-08: a token cut by the 120-character subject limit is still fully masked" |
| SEC-09 | medium | A gate's exit status counts only when it can be attributed to the gate. The gate must have run (not after `\|\|` and not in a pipeline), must not be backgrounded, and every later command must be joined only by `&&`. A line with a subshell, `$(` or a backtick is not attributable. `run_in_background: true` means unknown, and nothing is recorded. This also fixes R-113 | "SEC-09/R-113: only an attributable exit status becomes gate evidence" (with a positive control) |

## Security review of 732ff56 (SEC-10..SEC-13), 2026-12-18

Run log: `ai/prep/evidence/setup-redesign/round15/test-run.log` (162/162, real age 1.2.1). The four tests are in
`tooling/tests/test-daily-report-review6.mjs`: 12/12 pass on the working tree; on the 732ff56 skill (`git archive 732ff56`)
exactly these four fail (8 pass, 4 fail). Review-5 tests 11/11 and 9/9, review-6 setup checks 2/2, self-tests guard
272/0, hooks 205/0, rules 52/0, keyring 47/0.

| ID | Sev | Issue | Fix | Test |
|---|---|---|---|---|
| SEC-10 | medium | Inline-credential pattern lost the `\S{6,}` fallback: an unterminated quote, an embedded quote or `$'...'` value escaped masking and V5 | Value alternatives are now `(?:"[^"\n]{6,}"|'[^'\n]{6,}'|\S{6,})` | "SEC-10: inline credentials with an unterminated quote, an embedded quote or $'...' are masked and fail V5" |
| SEC-11 | medium | `worklog list --json` masked secrets after `JSON.stringify`, so escaped quotes hid a quoted secret from the patterns | Each string is masked by a `JSON.stringify` replacer before escaping | "SEC-11: worklog list --json masks a quoted secret that JSON escaping would hide" |
| SEC-12 | medium | Any PostToolUse Bash object result counted as success, including a backgrounded task or an unknown shape | Success only for a finished-result shape (`stdout` and `stderr` strings, not interrupted) with no truthy `*background*` key; anything else is unknown (null) | "SEC-12: a backgrounded or unknown Bash result shape is never success evidence" |
| SEC-13 | medium | A gate after a `;`-joined or status-changing command (`trap 'exit 0' EXIT; pnpm test`) counted as evidence | Every earlier command must be joined by `&&` or be an allowlisted `cd`; `exit`, `exec`, `return`, `trap`, `set`, `eval`, `source` or `.` before the gate disqualifies the line | "SEC-13: a gate after a status-changing or ;-joined command is not evidence" |

## Known issues (deferred, owner decision 2026-12-18)

These findings were not fixed in this round, by owner decision. They stay open, and a later change must address
them before the dependent feature is relied on.

| ID | Sev | Issue | Workaround until fixed |
|---|---|---|---|
| R-113 | major | False gate evidence from compound commands such as `true \|\| pnpm test`. **Fixed through SEC-09** (see above); listed here only because the owner's deferral list included it | none needed |
| R-114 | major | The fresh-install emptiness check ignores `find`'s exit status. An unreadable but traversable (mode 0300) non-empty managed directory can pass as empty | Run the installer only on a home whose managed directories are absent, as the v8 procedure (backup, move aside) already requires |
| R-115 | major | Different paths can produce the same slug (`/data/a-b/c` and `/data/a/b-c`). Two such repositories then share one worklog and ledger | Do not run daily-report capture in two repositories whose paths collide after replacing `/` with `-` |
| R-116 | major | A commit hook fired from a repository subdirectory stores the worklog under the subdirectory's slug. Discovery never finds it, so those commits never reach a report | Run Claude Code sessions from the repository root, or move the entries by hand |
| R-117 | major | `--send` archives every collected entry, including open, blocked and waived entries that `--no-next` or the section rules left out of the email | Do not combine `--send` with `--no-next`. Review open, blocked and waived entries before sending |

## Notes

- R-107: the start-time check needs Linux `/proc`. On other systems, ownership falls back to pid liveness.
- R-109: two drafts of the same day with different content produce `<date>.md` and `<date>-2.md`. Nothing is
  overwritten.
- R-110: these deny rules bind Claude Code (its tools and the sandbox read rules). Codex has no per-path read deny.
  Keeping plaintext originals out of agent-readable storage on that host is an owner action, and this remains a
  residual risk.
- Pending: Codex is not re-run (round 6 was the last round). The independent review of this change set is the owner's
  call.

## Known issues added after 33ff695 (automated security review, MEDIUM; deferred under the owner's round-6 policy)

| ID | Location | Issue | Status |
|---|---|---|---|
| SEC-14 | `daily-report/scripts/lib/redact.mjs` | Inline-credential value is not parsed as a full shell word (escaped quotes, `$'...'`, adjacent fragments, unterminated quotes) | DEFERRED (known issue) |
| SEC-15 | `daily-report/scripts/lib/ledger.mjs` | Commands before a gate use a denylist (`exit`, `exec`, ...); `command`, `builtin` or redirection-led segments can still precede a gate. Fix: allowlist | DEFERRED (known issue) |
| SEC-16 | `daily-report/scripts/hooks/on-commit.mjs` | Success inferred from response shape; a non-empty `returnCodeInterpretation` or unknown status field should mean unknown | DEFERRED (known issue) |

Impact: local worklog evidence accuracy and redaction depth only; no file loss and no boundary break. The daily-report
validator still requires owner review before any report is sent (`autoSend: false`).
