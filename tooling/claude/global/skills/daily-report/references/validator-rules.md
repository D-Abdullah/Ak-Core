# Validator rules V1–V7

Implemented in `scripts/lib/validate.mjs`. Every rule has a control that must make it fire; a rule whose control
passes is not a rule. Run them all:

```bash
for c in bad-sha unsourced secret lossy-archive; do
  node ~/.claude/skills/daily-report/scripts/report.mjs --demo-$c   # exit 1 = fired, as it must; exit 2 = broken
done
```

## Why this is a hard block, not a warning

On 2026-08-11 an audit deliverable shipped **13 wrong figures**, one overstating a data volume by 50×, because
prose was allowed to carry numbers nothing had measured. A tracker can be corrected in place. An email to a
manager cannot. So the report refuses to emit rather than emitting with a caveat.

---

## V1 — a cited commit must exist and still match

`git cat-file -e <sha>` for every `sha:` tag, then a word-overlap check between the commit subject and the entry
text. A missing commit **fails**; a subject that reads differently is a **note**, because a rewritten entry is
often an improvement over the commit message.

Prevents: a sha that was rebased away, a squashed branch, an invented reference.
Control: `--demo-bad-sha`.

## V2 — a `cmd:` claim needs a recorded exit 0

Every `cmd:` tag is looked up in the ledger's `command` events of the entry's own project and calendar day.
Present there with `exitCode: 0` → allowed. Absent, only on another day or in another project, or present with a
non-zero or unknown exit → **fails**. The hook takes the exit status from the hook payload only (an explicit
`exitCode`, a `PostToolUse` Bash result, or a `PostToolUseFailure` "Exit code N" line); without one, no gate event is
recorded. Only a real invocation counts: `printf "pnpm test"` is not a gate.

Prevents: "gates green" written from optimism, or from a run that actually failed. The hook records the exit code,
so this cannot be talked around.
Control: `--demo-unsourced` covers the sibling case; V2 fires whenever a `cmd:` has no passing run.

## V3 — a metric-shaped number needs evidence

A number **fails** when it has no evidence tag on its entry and it is either two or more digits, or followed by a
unit word (`files`, `lines`, `commits`, `errors`, `findings`, `routes`, `screens`, `cells`, `tests`, `rules`,
`metrics`, `endpoints`, `roles`, `rows`, `days`, `hours`, `%`, `KB`, `MB`, `ms`, `×`, …).

Not measurements, so allowed bare: dates, times, versions, ordinals, phase labels (`P3`), rule ids (`V5`),
decision ids (`D17`), finding ids (`AD-014`).

The same check runs over the **final email prose** via `report.mjs validate-text`, so a figure invented while
rewriting is caught too — a number may appear in the email only if a worklog entry or a ledger event carries it.

Prevents: the exact 2026-08-11 failure.
Control: `--demo-unsourced`.

## V4 — days must be real and not in the future

Each reported day must parse as `YYYY-MM-DD` and must not be after the machine's local date. Local, not UTC: the
report groups by the day you actually worked, and a 01:00 EEST session belongs to the day you would name.

Prevents: a mistyped heading filing work under a day that has not happened.

## V5 — nothing secret-shaped may be emitted

Pattern scan over the whole draft and every entry line: AWS key ids, GitHub tokens, Slack tokens, private-key
blocks, bearer tokens, `password=`/`api_key=`-style assignments, `PGPASSWORD=`, connection strings carrying a
password, and JWTs.

This is a floor, not a licence. The rule cannot recognise a secret it has never seen a shape for, so the standing
instruction stands: do not put credentials in a worklog entry.

Prevents: a credential reaching a person's inbox, which is unrecoverable.
Control: `--demo-secret`.

## V6 — the archive gains exactly what the worklog loses

`archive()` counts **entry lines** (`- …`) before and after and returns both numbers; a mismatch **fails**.

Counting every non-blank line instead was the first version, and it counted the `## YYYY-MM-DD` heading as a moved
entry — so the first real `--send` reported "2 removed, 3 gained" and blocked a perfectly correct archive. The
invariant that matters is entry lines, and the bug is the reason the rule earns its place.

Prevents: archive-then-clear losing history, which would defeat the whole protocol.
Control: `--demo-lossy-archive`.

## V7 — auto-drafts are surfaced, never counted

`[auto-draft]` entries (written by the session-end hook) are excluded from Shipped, listed separately, and raised
as a **note** telling you to rewrite or delete them.

Prevents: a machine's inference — "1 file changed and not committed" — being presented to a manager as a claim
about what was achieved.

---

## Reading the output

```
[report] validator: 0 failure(s), 1 note(s)
  · V7: 1 auto-draft entry must be reviewed or deleted before sending
```

Failures block and name the offending line. Notes never block. `UNKNOWN` does not exist here — a rule that could
not evaluate its input treats that as a failure, because a check that quietly measured nothing is how a false
green happens.
