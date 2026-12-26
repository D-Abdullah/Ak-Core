# Plan commands

Run them from the project root. They work on `docs/15-plan/`.

| Command | What it does |
|---|---|
| `node scripts/plan/check.mjs` | IDs, missing and empty parts, circles, features without a task, requirements without a feature, finished pages still on mock data, second plan files, part pages without a test command, built pages, approvals |
| `node scripts/plan/check.mjs --base main` | On a task branch: also refuses a changed built page, a new approval or an ID that is gone |
| `node scripts/plan/build.mjs` | On the joined branch only: writes the built pages from the task files |
| `node scripts/plan/from-draft.mjs <draft.md> --prompt` | Judges a draft without writing and prints its start prompt. The owner pastes that once: it approves the draft and the `MASTER-PLAN` made from it, builds the tree and goes on to the next phase |
| `node scripts/plan/from-draft.mjs <draft.md>` | Makes the tree from a draft the owner approved |
| `node scripts/plan/person.mjs ana --plan "<topic>"` | Your folder in `.scratch/`, plan mode pointed at it, and a dated plan file |
| `node scripts/plan/feature.mjs prompt F001` | Prints the planning prompt for one feature |
| `node scripts/plan/feature.mjs parts F001 backend web` | Adds the contract and part pages of a feature |

The start page `docs/15-plan/README.md` also lists what waits for the owner, from the table in `STATUS.md`. After a change of that table, run `build.mjs` on the joined branch; `check.mjs --current` reports the page as out of date until then.

A task head holds `status` (planned, running, done, blocked), `wave` (W01), `role`, `owner`, `feature`, `requirements` and `needs`, and when they apply `helpers`, `branch` (needed while running) and `pr`. Roles: product, project, analysis, architecture, design, data, backend, web, mobile, ai, integrations, hardware, security, testing, devops, content, docs, outside. A line `roles: backend, web` in `MASTER-PLAN.md` limits them to the ones the project uses.

The start page names the open gaps. A file counts as on mock data when it lies under `apps/` or `libs/` and imports, by a relative path or a tsconfig alias, something named `mock` or `mocks`. The imports of the files a task lists are followed; a mocked file that none of them reaches is named as belonging to no feature.

A second plan is a file such as `plan.md`, `todo.md` or `tasks.json` in the root, `ai/` or `docs/`. A list of risks in the security folder of `docs/` is allowed.

## First plan

1. Write the draft in `.scratch/<person>/plans/`; only there may it hold Arabic. It has this shape; the parts under an item become the parts of its file.

````markdown
# Plan: Tool shelf

roles: backend, web
languages: ar, en

## 1. Goal and scope

An invented product that lends tools.

## Round R1 First release

### Features
Reserve a tool.

### Phases
One phase.

### Phase P01 Shelf

#### Goal
A member can reserve a tool.

#### What can be seen when it ends
The shelf page.

#### Waves
- W01: the whole feature

#### Done when
All tasks are done.

#### Task T001 Reservation page and API
- status: planned
- wave: W01
- role: web
- owner: developer A
- feature: F001
- requirements: FR-001
- needs:

##### Purpose
A member reserves a tool.

##### Files
- `apps/web/shelf.ts`

##### Steps
1. Write the test.
2. Make it pass.

##### Check
`npm test` passes.

##### Done when
The check passes.

##### Result

## Feature F001 Reserve a tool

requirements: FR-001

### In plain words
A member can reserve a tool.

### What must be finished

| Part | Task |
|---|---|
| Business rules and settings | not needed: invented example |
| Roles and permissions | not needed: invented example |
| Pages and all their states | T001 |
| Texts in both languages | T001 |
| Data and API | T001 |
| Integrations and messages | not needed: invented example |
| Offline, money and limits | not needed: invented example |
| Security and personal data | not needed: invented example |
| Logs, alerts and reports | not needed: invented example |
| Tests, guide, switch and way back | T001 |
````

2. Run `node scripts/plan/from-draft.mjs <draft.md> --prompt`. It refuses a draft with an open question or an undecided word such as "TBD"; ask the owner and write the answer down. Else it prints the start prompt. The owner approves the draft and the `MASTER-PLAN` by pasting it into a new conversation; it approves no gate, release, merge or money. The session that got the prompt from the owner writes both approval lines in `docs/15-plan/DECISIONS.md`. The session that planned, or a subagent, never does. The lines and the new plan go on a branch of their own, checked with `check.mjs` without `--base`: with `--base` the check refuses every new approval, because a task branch never brings one.
3. The same session follows the steps of the prompt: it makes the tree with `node scripts/plan/from-draft.mjs <draft.md>`, runs `node scripts/plan/build.mjs` and `node scripts/plan/check.mjs --current`, commits `docs/` and the unchanged draft on that branch, so that a reviewer can compare the plan with what the owner approved, and opens the `PROMPT.md` of the first phase.
4. A phase starts when the first lines of its `PROMPT.md` say `READY`. That needs the approval of `MASTER-PLAN` from step 2. Otherwise the page lists what is missing.

A draft that changes before it is approved: raise the line `Version: 0.2` under its title (the first draft is 0.1 without that line; a version written in another way is named and not read) and print the prompt again. The old prompt no longer fits and is refused.

The line `languages:` names the languages of the client report by their two letters, such as `languages: ar, en`. A project without a client writes `client: none` in its place.

For that report a feature of the draft may end with `### For the client` and, below it, one block such as `#### ar` for each language; `scripts/report/README.md` shows the lines.

Later additions: `node scripts/docs/new.mjs feature "<title>"` and `node scripts/docs/new.mjs task "<title>" --phase P01`. A feature lists what it covers on its `requirements:` line, such as `requirements: FR-001, FR-002`.

## Work one task

1. Make a branch for the task.
2. In the head of the task file set `status: running`, your name as `owner` and the branch as `branch`. Change no built page.
3. Do the steps and run the check of the task.
4. Set `status: done` and write `## Result`: what was built and what the check showed.
5. Run `node scripts/plan/check.mjs --base main`, then open the pull request.
6. After the join, run `node scripts/plan/build.mjs` on the joined branch and then `node scripts/plan/check.mjs --current`.
