# documentation-architecture

The tree is already decided. `scripts/docs/kinds.json` is the one table of where each kind of file goes; `scripts/docs/new.mjs` writes it there and adds the index line; `scripts/docs/check.mjs` refuses a document in the wrong place or outside the index. To put a kind elsewhere, change the table, not the scripts.

## For a new page

1. Is there a page that answers this question? Then add to it. The table in the skill says which.
2. A kind that exists (`node scripts/docs/new.mjs` without arguments lists them): use it, so that the index follows.
3. Another page goes in the numbered folder of `docs/` that its reader looks in, and its folder `README.md` or `docs/README.md` links it, or the check reports `index`.
4. A code folder holds its `README.md` only: what belongs there, what does not, how to check it.
5. Say at the top who it is for and what they can do after reading.

## Ownership

Each page has one keeper: the person or role who changes the thing it describes. A module's `README.md` moves with the module. Requirements, decisions and approvals belong to the owner: an agent drafts, the owner approves. Do not invent a keeper's name; ask.

## Kept apart

| Folder | Rule |
|---|---|
| `docs/00-ak-core/`, `docs/standards/` | reference from AK-Core; no project documents go there |
| `docs/01-client/received/` | kept as received, never tidied |
| `private/` | stays outside Git |
| `.scratch/` | personal plans and notes, not the record |
