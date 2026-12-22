# Sample: ADR

Invented client and product; the database facts are real and have their source. Standard: [../06-adr.md](../06-adr.md). It explains the technique behind the [TRD sample](05-trd.sample.md), section 7.

```markdown example
# ADR-0001: The database refuses overlapping items

Status: proposed · Date: 10 February 2027
Deciders: project owner (decides), agent (draft) · Related: BR-01, FR-003, NFR-01, MOD-02, ENT-02
Trigger: 8, difference from a kernel default (one more database extension)

## Context and problem

A tool exists once. Two members can ask for the same days in the same moment. Both requests find the tool free,
because neither sees the unsaved item of the other. FR-003 asks that exactly one wins, 100 of 100 times. The
API runs in more than one process, so a lock inside one process is not enough.

## Decision drivers

| Driver | From | Weight |
|---|---|---|
| Right under every order of events | FR-003 | 40 |
| Simple to build and run | CON-01 (opening on 3 May 2027 leaves no time for extra infrastructure) | 25 |
| Clear answer for the member who lost | FR-003 | 15 |
| Can be tested with a real database | TST-03 | 10 |
| Easy to change the rule later | BR-03 may change | 10 |

## Considered options

- A. A rule in the database: an exclusion constraint on tool and days.
- B. A lock on the row of the tool, then check and write in the same transaction.
- C. A lock in the cache server around check and write.

Doing nothing is not possible: today's paper book has exactly this error.

## Weighted decision matrix

| Driver | Weight | A | B | C | Reason |
|---|---|---|---|---|---|
| Right under every order | 40 | 5 | 4 | 2 | A holds for every writer. B only if every writer takes the lock. C can lose its lock when it expires |
| Simple | 25 | 4 | 3 | 2 | A is one statement and one extension. C adds time limits to tune |
| Clear answer | 15 | 4 | 4 | 3 | A gives an error with a name that the API translates |
| Can be tested | 10 | 5 | 4 | 2 | C needs a second server and timing |
| Easy to change | 10 | 3 | 4 | 3 | A new rule needs a migration in A |
| Total of 500 | 100 | 440 | 375 | 225 | |

Sensitivity: highest weight 50: A 450, B 379, C 221. Highest weight 30: A 430, B 371, C 229. A wins each time.

## Decision

We choose A, because the rule then holds for every writer, also for scripts and later modules. B is close enough
to work, but one forgotten lock brings the double promise back.

Form of the rule (PostgreSQL):

    CREATE EXTENSION btree_gist;
    ALTER TABLE items ADD CONSTRAINT ex_items__tool_days
      EXCLUDE USING gist (tenant_id WITH =, tool_id WITH =, held_days WITH &&)
      WHERE (state NOT IN ('released', 'cancelled'));

An exclusion constraint on a range, joined with equal scalar values through btree_gist, rejects overlapping rows:
VERIFIED 2026-12-22, https://www.postgresql.org/docs/current/rangetypes.html, section "Constraints on Ranges".
The statement above has not been run in this sample: NOT RUN.

## Consequences

- Good: the rule holds without help from the code. The test for it is short.
- Bad: a change of the rule needs a migration. The error comes from the database and must be translated.
- Risk: a later developer changes the days of an item without thinking of the rule; the write then fails,
  which is loud and safe.
- Needs: held_days holds what is really blocked. An early return shortens it in the same transaction; the agreed due day has
  its own column (TRD, section 7).
- Not solved: a tool that is still out after its due day. The plan says free, the shelf is empty. FR-007 covers it.
- Cost of undoing it: low. Drop the constraint and take option B; no data changes.

## Guard

TST-03 sends two requests at once, 100 rounds. TST-07 creates random items and looks for a day that is held twice.
The schema check of the pipeline fails when the constraint is missing.

## Follow-ups and look again

Look again when a tool can exist more than once (several drills of one kind), or when hours replace days.
```

## What this sample shows

| Point | Where |
|---|---|
| The title already tells the decision | Title |
| The option that lost is described fairly | Decision |
| The limit of the decision is written down | "Not solved" |
| A real fact has a source and date; a statement that was not run says so | Decision |
