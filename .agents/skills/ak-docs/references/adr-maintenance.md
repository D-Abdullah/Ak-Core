# adr-maintenance

Making the decision is `ak-architecture`. When one is needed, and what each part holds: `docs/standards/06-adr.md`. This page is the upkeep of the log in `docs/06-architecture/adr/`.

## Add one

```bash
node scripts/docs/new.mjs adr "The database refuses overlapping bookings"
```

It takes the next number, writes `docs/06-architecture/adr/ADR-NNNN-<title>.md` from the template and adds the line to that folder's `README.md`. The title is the decision as a sentence. It stays `proposed` until the owner accepts; the approval is written into `docs/15-plan/DECISIONS.md`.

**Trap:** the next number is read from the files of your branch only. Two branches can both take the same number. Look for this after a merge; renumber the newer one, with its index line and every link to it, before anybody cites it.

## Keep it current

- **What may change in an accepted ADR** (the one place that says it): nothing but its status line, to `superseded by ADR-NNNN`, with the link to that successor, and only after the owner accepted the new one. All else is a new ADR (`docs/standards/06-adr.md`, section 4).
- A rejected proposal stays, status `deprecated`, the reason in its first line. Never delete or renumber an accepted one.
- When code contradicts an accepted ADR, record the conflict and ask the owner. Editing the ADR to fit the code hides it.
- Once in a while, per ADR: has its "Look again" date or event come? Is its "Guard" still there and still run? `node .claude/skills/ak-docs/drift.mjs docs/06-architecture/adr/<file>` finds a guard file that is gone; only running the guard shows that it still fails when broken.
