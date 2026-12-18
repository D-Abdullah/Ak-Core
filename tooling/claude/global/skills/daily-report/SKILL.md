---
name: daily-report
description: Keep the running worklog and produce the daily-report email. Use when the owner asks for "the mail", "the daily report", a standup summary, or to log/inspect what was done today; also the reference for how the automatic commit + session-end capture works. Enforces that every number in the email traces to evidence.
---

# Daily report & worklog

Two jobs: **capture** what was done (mostly automatic), and **compose** the email on request (never automatic —
no mail integration exists, and sending is the owner's action).

Fixed fields live in `config.json`. The process is here. Never restate a value that lives in the other file.

## Capture — already running, don't duplicate it

| Trigger | What it records |
|---|---|
| `PostToolUse` on Bash → `scripts/hooks/on-commit.mjs` | one worklog entry per **real commit** (sha, area from `type(scope):`, diffstat), plus a `command` event for every gate-shaped command and its exit code |
| `SessionEnd` → `scripts/hooks/on-session-end.mjs` | if a session changed files or ran gates and logged **nothing**, one `[auto-draft]` entry marked `status:open` |
| cron 20:00 daily | runs `/daily-report --draft` and notifies. **Never archives.** |

So after a commit, **do not** append a worklog line by hand — it is already there. Append only for work a commit
cannot express: a decision, an owner answer, a measurement, something left open.

```bash
node ~/.claude/skills/daily-report/scripts/worklog.mjs append "<one line>" \
  --area=<surface> --status=<done|gates-green|unpushed|open|blocked|waived> \
  [--sha=abc1234] [--cmd=turbo-run-lint-typecheck] [--metric=findings=44] [--file=path]
```

Rules for an entry, all enforced by the validator:
- **One line, outcome first.** What changed and why it matters — not the mechanism.
- **A number needs a tag.** `--metric=`, `--sha=`, `--cmd=` or `--file=`. No tag → the report strips the figure.
- **`cmd:` means it actually ran and exited 0.** The ledger is checked; optimism fails the build.
- **`open`/`blocked`/`unpushed` is what creates the email's Next section.** Nothing else can.

## Compose — on request only

```bash
node ~/.claude/skills/daily-report/scripts/report.mjs --draft     # today (or every unarchived day, grouped)
node ~/.claude/skills/daily-report/scripts/report.mjs --draft --date=2026-08-11
node ~/.claude/skills/daily-report/scripts/report.mjs --send      # writes the file, THEN archives + clears
```

The script owns evidence, structure and validation. **You own the language.** Its output is a scaffold with a
`<one line: … rewrite this>` placeholder and `[evidence]` suffixes showing exactly what you may quantify.

### How to write the email

1. Run `--draft`. If it blocks, fix the entries it names; never work around it.
2. Rewrite each bullet into manager-grade prose:
   - **outcome before mechanism** — "the moderation queues work again", then why;
   - plain words a non-engineer recognises (*permissions*, not *RBAC*; *screens*, not *routes*);
   - no internal ids, no file paths, no branch names in the email body;
   - keep every number that carries evidence, drop every number that does not;
   - group by project when more than one appears, and by area within a project.
3. Write the one-line summary yourself: scope + gate/push status.
4. **Validate the prose you wrote** — it faces the same rules as the log:
   ```bash
   node ~/.claude/skills/daily-report/scripts/report.mjs validate-text /tmp/mail.txt
   ```
5. Print the email as copy-paste text. **Do not send it.** Do not offer to send it.
6. Archive only when the owner has taken it: `--send`. A draft never clears the log.

### The Next section
Included **only** when an entry is `open`, `blocked` or `unpushed`. If the day closed clean, the email ends after
Shipped. Never invent a pending item to fill the section, and never omit one that exists.

### Auto-drafts
`[auto-draft]` entries are excluded from Shipped and listed separately. Before sending, either rewrite the line
into a real entry or delete it. A machine's guess must never reach a manager as a claim.

## The validator (hard block)

`references/validator-rules.md` has the detail. In short: a cited sha must exist (V1), a `cmd:` claim must have a
recorded exit 0 (V2), a metric-shaped number needs evidence (V3), days must be real and not future (V4), nothing
secret-shaped may appear (V5), the archive must gain exactly what the worklog loses (V6), auto-drafts are listed
separately (V7).

Each rule has a control that must FAIL:
```bash
for c in bad-sha unsourced secret lossy-archive; do
  node ~/.claude/skills/daily-report/scripts/report.mjs --demo-$c   # exit 1 = the rule fired, as it must
done
```
Exit 2 from a control means that rule is broken. Fix the rule before trusting any report.

## Health check

```bash
node ~/.claude/skills/daily-report/scripts/doctor.mjs [--verbose]
```
Checks the files, the wired hooks, gate-command detection, all four controls, and the invariants (idempotent
append, 12 concurrent appends, archive conservation, hooks failing open on garbage input). `UNKNOWN` is not a
pass — a check that measured nothing says so.

## Guardrails

- **Never send mail.** `config.json` pins `autoSend: false`; there is no integration and it is not wanted.
- **Never archive on a draft.** The 20:00 cron would otherwise clear a log nobody had read.
- **Never edit `worklog-archive.md`.** It is history; the only writer is `worklog.mjs archive`.
- **Never put a secret, a token, a connection string or a customer's data in an entry** — an entry is a candidate
  for an email to a manager. V5 blocks the obvious shapes; it is not a licence to try.
- **A hook must never fail a tool call.** Both exit 0 unconditionally. If you change them, keep that.
- **Stale slugs are excluded on purpose.** `~/.claude/projects` accumulates directories for paths that no longer
  exist; only projects that still resolve to a git repo are reported.
- Skipped a day? The next report covers every unarchived day, grouped by date. Nothing needs catching up by hand.

## Two limits worth knowing before you trust something

**Claude Code's own cron cannot do this.** `CronCreate` jobs are session-only — held in memory, gone when Claude
exits, auto-expiring after 7 days. The 20:00 draft therefore runs from the **system crontab**
(`scripts/install-cron.mjs`, marker-delimited and idempotent; `--remove` takes it out). `doctor.mjs` checks
`crontab -l` for it, so a missing entry is a FAIL rather than a silent no-op.

**Days logged before 2026-08-12 do not parse.** The old worklog was free-form prose with `**bold**` headings, not
`- HH:MM · area — … · status:` lines, so `--from-archive --date=<older>` returns nothing. That is honest output,
not a bug: those days were already reported and archived, and re-deriving them would mean re-inventing figures
nothing recorded. Anything from 2026-08-12 onward round-trips.
