# Document commands

**Belongs here:** the scripts that create and check documents, and `kinds.json`, the one table that says where each kind of file goes. Change the table, not the scripts, when this project puts something elsewhere.

**Does not belong here:** product code, and scripts that deploy or run the product.

Run them from the project root with Node 24. Each script says its options at its top.

| Command | What it does |
|---|---|
| `node scripts/docs/new.mjs <kind> "<title>"` | A new round, phase, feature, task, module, page or ADR |
| `node scripts/docs/new.mjs document <type>` | A new document: brs, prd, srs, trd, runbook and the others |
| `node scripts/docs/check.mjs` | Wrong place, missing from the index, dead link, served documents, links to history |
| `node scripts/docs/trace.mjs` | Each requirement with its page, task and test |
| `node scripts/docs/find.mjs <ID or heading>` | Prints only that part of a large document |
| `node scripts/docs/place-tree.mjs --from <tree> --root <project>` | Adds the folder tree; lists clashes and overwrites nothing |
