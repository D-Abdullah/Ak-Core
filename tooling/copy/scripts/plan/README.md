# Plan commands

Run them from the project root. They work on `docs/15-plan/`.

| Command | What it does |
|---|---|
| `node scripts/plan/check.mjs` | IDs, missing and empty parts, circles, features without a task, requirements without a feature, finished pages still on mock data, second plan files, part pages without a test command, built pages, approvals |
| `node scripts/plan/check.mjs --base main` | On a working branch: also refuses a changed built page, a new approval or an ID that is gone |
| `node scripts/plan/build.mjs` | On the joined branch only: writes the built pages from the task files |
| `node scripts/plan/from-draft.mjs <draft.md>` | Makes the tree from a draft the owner approved |
| `node scripts/plan/person.mjs ana --plan "<topic>"` | Your folder in `.scratch/`, plan mode pointed at it, and a dated plan file |
| `node scripts/plan/feature.mjs prompt F001` | Prints the planning prompt for one feature |
| `node scripts/plan/feature.mjs parts F001 backend web` | Adds the contract and part pages of a feature |

A task head holds `status` (planned, running, done, blocked), `wave` (W01), `role`, `owner`, `feature`, `requirements` and `needs`, and when they apply `helpers`, `branch` (needed while running) and `pr`. Roles: product, project, analysis, architecture, design, data, backend, web, mobile, ai, integrations, hardware, security, testing, devops, content, docs, outside. A line `roles: backend, web` in `MASTER-PLAN.md` limits them to the ones the project uses.

The start page names the open gaps. A page counts as on mock data when a file under `apps/` imports from a path named `mock` or `mocks`.
