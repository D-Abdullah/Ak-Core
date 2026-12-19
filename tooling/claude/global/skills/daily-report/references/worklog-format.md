# Worklog format (SSOT)

One file per project at `~/.claude/projects/<slug>/memory/worklog.md`, plus a machine ledger beside it at
`.worklog/events.jsonl`. The markdown is what you read; the ledger is what the validator checks against.

## Shape

```markdown
# Worklog (live) — appended per task, grouped by day; archived+cleared on daily report (skill: daily-report)

## 2026-08-12

- 13:06 · admin-audit — provenance now comes from the data, not the moving HEAD · status:done · sha:faaa16fb0 metric:files=3 metric:diff=+16/-8
- 15:20 · release — push decision left with the owner · status:open
```

Days are newest-first. Entries within a day are chronological.

## The entry line

```
- HH:MM · <area> — <outcome, one line> · status:<status> [· <evidence tags>]
```

| Part | Rule |
|---|---|
| `HH:MM` | local time, written by the tool, not by hand |
| `area` | the surface a manager recognises. From a commit it is the `type(scope)` scope, so `fix(admin): …` → `admin` |
| text | **outcome first**, one line, no file paths, no jargon. This is the sentence the email will be built from |
| `status` | exactly one of the six below |
| evidence | zero or more `sha:` `cmd:` `file:` `metric:` tags |

## Statuses

| Status | Means | Effect on the email |
|---|---|---|
| `done` | finished and verified | Shipped |
| `gates-green` | finished **and** a gate run proves it | Shipped (and `cmd:` must back it) |
| `unpushed` | committed, deliberately not pushed | Shipped **and** Next |
| `open` | still to do, or awaiting an owner decision | Next |
| `blocked` | cannot proceed; the reason belongs in the text | Next |
| `waived` | decided against, with the decision in the text | neither — recorded for history |

`appendEntry` rejects anything else at the door rather than writing a row the validator will later refuse.

## Evidence tags

| Tag | Example | Checked by |
|---|---|---|
| `sha:` | `sha:faaa16fb0` | V1 — the commit must exist, and its subject should still describe the entry |
| `cmd:` | `cmd:turbo-run-lint-typecheck` | V2 — the ledger must hold a run of that id with exit 0 |
| `metric:` | `metric:findings=44` `metric:diff=+16/-8` | V3 — licenses the figure to appear in the email |
| `file:` | `file:apps/admin/src/app/router.tsx` | V3 — evidence that work touched a real place |

A `metric:` value may contain `=`, `+`, `/` and `-`. That was learned the hard way: a narrower character class
truncated every diffstat to `diff=` and the email silently lost its numbers.

## What NOT to write

- A number with no tag. The report strips it and the run fails — that is the point.
- Two things in one entry. Split them; the email groups by area and cannot split a compound line for you.
- The mechanism instead of the outcome ("refactored `useListState`" tells a manager nothing).
- A secret, a token, a connection string, a customer name, or anything you would not put in an email.
- A commit you already made — the commit hook wrote that line before you got there.

## The ledger

Append-only JSONL, one event per line, never edited by hand. Kinds:

| Kind | Written when | Carries |
|---|---|---|
| `commit` | a `git commit` tool call succeeded | sha, short, subject, branch, files (≤20), fileCount, insertions, deletions, unpushed |
| `command` | a gate-shaped command ran | id, the command (≤300 chars), exitCode |
| `session` | a session ended | phase, why it skipped, or the dirty/gate counts it flushed |
| `entry` | any worklog line was appended | area, status, the tags it cites, the text (≤300 chars) |
| `report` | a report archived days | the days, movedLines, archiveGained |

A malformed line is skipped, never fatal: diagnostic infrastructure must not be able to take down the reporting.
Events are bounded (≤20 file paths, ≤300-char strings) so the ledger cannot grow without limit.
