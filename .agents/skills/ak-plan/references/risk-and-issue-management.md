# risk-and-issue-management

| Thing | It is | Where it is kept |
|---|---|---|
| Risk | May happen | Risks of the master plan |
| Issue | Happens now | A task; a fault with a cause worth keeping: `node scripts/docs/new.mjs document problem "<title>"` |
| Question | Needs the owner | `docs/15-plan/DECISIONS.md`, a line `- open:` for its phase |
| Decision | Taken | The same file; one that is hard to undo also gets a record (`ak-architecture`) |

- An open question keeps its phase from being ready. Ask it with a recommendation, and go on with work that does not depend on it.
- Look at the risks when a phase ends: drop the ones that cannot happen any more, move the ones that did to issues.
- Only the owner writes an approval.
