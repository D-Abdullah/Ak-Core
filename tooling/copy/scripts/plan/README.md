# Plan commands

Run them from the project root. They work on `docs/15-plan/`.

| Command | What it does |
|---|---|
| `node scripts/plan/check.mjs` | IDs, missing parts, circles, features without a task, built pages, approvals |
| `node scripts/plan/check.mjs --base main` | On a working branch: also refuses a changed built page or a new approval |
| `node scripts/plan/build.mjs` | On the joined branch only: writes the built pages from the task files |
| `node scripts/plan/from-draft.mjs <draft.md>` | Makes the tree from a draft the owner approved |
| `node scripts/plan/feature.mjs prompt F001` | Prints the planning prompt for one feature |
| `node scripts/plan/feature.mjs parts F001 backend web` | Adds the contract and part pages of a feature |

A task head holds `status` (planned, running, done, blocked), `wave` (W01), `role`, `owner`, `feature`, `requirements` and `needs`. Roles: product, project, analysis, architecture, design, data, backend, web, mobile, ai, integrations, hardware, security, testing, devops, content, docs, outside. A line `roles: backend, web` in `MASTER-PLAN.md` limits them to the ones the project uses.
