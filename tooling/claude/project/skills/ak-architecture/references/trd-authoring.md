# trd-authoring

Structure, IDs and checks: `docs/standards/05-trd.md`. Order of work:

1. Read the approved requirements in `docs/04-requirements/`. Without them, write no TRD; say what is missing (`ak-requirements`).
2. `node scripts/docs/new.mjs document trd`. It never overwrites.
3. Write the digest (section 0) last: it sums up the rest.
4. Each critical journey gets a sequence with the failing branch: twice at once, a retry, a service that is down.
5. For each "must always hold": the place that enforces it (a database constraint, a row rule, a lint rule, a test) and what that place does not cover.
6. Run `node scripts/docs/check.mjs`, then have someone who did not write it check it (`ak-review`).

The flows in detail and the map of what is built have their own standards: `docs/standards/07-system-design.md`, `docs/standards/08-architecture.md`.
