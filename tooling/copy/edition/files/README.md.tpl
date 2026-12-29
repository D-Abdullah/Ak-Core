# [[FILL: project name]]

[[FILL: two or three sentences in plain words: what the product does, for whom, and why]]

| Field | Value |
|---|---|
| Owner (approves scope, design, money, releases) | [[FILL: name]] |
| Languages of the product | [[FILL: languages]] |
| State | [STATUS.md](STATUS.md) |
| Rules for agents and the team | [AGENTS.md](AGENTS.md) |
| Documents | [docs/README.md](docs/README.md) |
| Plan | [docs/15-plan/README.md](docs/15-plan/README.md) |
| Licence | This project: [LICENSE](LICENSE). The parts copied from AK-Core: [its MIT notice](docs/00-ak-core/LICENSE-AK-Core.txt) |

This repository is private. It started as a copy of AK-Core, the shared foundation that new projects start from, and is now a project of its own: the team may edit every file. Changes to copied parts are listed in [ai/CHANGES-FROM-AK-CORE.md](ai/CHANGES-FROM-AK-CORE.md).

**New here?** Start with [the first day](docs/00-ak-core/first-day.md); a second person who joins reads [the page for a second developer](docs/00-ak-core/second-developer.md). The owner fills the marked blanks, on this page and the contact in [SECURITY.md](SECURITY.md).

## Reading paths

| You are | Read, in this order |
|---|---|
| The owner | [STATUS.md](STATUS.md), then "Who does what" below |
| A junior developer | "Start", then [apps/README.md](apps/README.md), then your task in [the plan](docs/15-plan/README.md) |
| A senior developer | [docs/README.md](docs/README.md), then the system diagram below and docs/standards/12-system-patterns.md |
| An agent | [AGENTS.md](AGENTS.md), then [ai/HANDOFF.md](ai/HANDOFF.md) |

## Start

You need Git, Docker with Compose v2, Node 24 and `jq`, and for pull requests the GitHub command line tool gh. The two checks of the running application also use bash and curl.

```bash
docker compose up --build --wait
```

This builds and starts the database, the queue, the API, the worker and the web app. Addresses, settings and the other commands: [apps/README.md](apps/README.md).

What works today and what waits: [STATUS.md](STATUS.md). The application is a starting sample; what it does not have yet, such as sign-in and a production setup, is listed in [apps/README.md](apps/README.md), "Not set up yet".

## Where do I …?

| I want to | Read |
|---|---|
| Know the state of the work, and what waits for the owner | [STATUS.md](STATUS.md) |
| Build a new page | [apps/web/README.md](apps/web/README.md), "A new page" |
| Know where a new feature goes | Page: `apps/web/src/app/`, in a folder of its own. API part: a module below `libs/domain/`, added in `apps/api/src/api.module.ts`. Document: `docs/15-plan/features/`, made with `node scripts/docs/new.mjs feature "<title>" --req FR-001` |
| Write down something new that the client asks for | [docs/01-client/README.md](docs/01-client/README.md), "The client asks for something new" |
| Add a table or a column to the database | [docs/07-data/README.md](docs/07-data/README.md), "Change the database" |
| Store or show money, a date or a time | [docs/07-data/README.md](docs/07-data/README.md), "Money and time" |
| Change a text of the interface | `apps/web/src/app/texts.ts`: the first page and the error messages. A page with a folder of its own keeps its texts there |
| Find out why something fails | [apps/README.md](apps/README.md), "Common faults" and "A test that fails sometimes" |
| Write or comment code | docs/standards/13-code.md |
| Know what an agent may never do | [AGENTS.md](AGENTS.md) |
| Get a folder of your own for working plans and notes | `node scripts/plan/person.mjs <name>` |

## The folders

| Folder | Holds |
|---|---|
| apps/, libs/ | The programs, and the code that they share |
| design/ | The design system AK Default; make it your own in one brand layer |
| docs/ | The project documents, each kind in its numbered folder, and the standards |
| scripts/ | Commands for documents, the plan, reports and the running stack |
| tooling/ | Checks, reviews, debug kit, long-session tools |
| ai/ | The live state of the agents and their records |

## How we work

```mermaid
flowchart TD
    A["A request, or /ak"] --> B["Read the code, documents and decisions"]
    B --> C["Ask the owner what only the owner can answer"]
    C --> D["Plan, with a check for every task"]
    D --> E["Start prompt for a new conversation"]
    E --> F["Thin slices: build, test, finish the edge cases"]
    F --> G["One review by someone who did not write it"]
    G --> H["One fix pass if a serious finding is open"]
    H --> I["Pull request"]
    I --> J["The owner merges"]
    J --> K["Client report, sent by a person"]
```

1. Type /ak in Claude Code. It says where the work stands and takes a short request.
2. The owner first approves the pages, shown with sample data (called mock data), and then the database design. No feature code comes before that. The order is in [AGENTS.md](AGENTS.md), "Order of work".
3. Questions come before the plan. The plan ends with a prompt for a new conversation.
4. One feature at a time goes from the approved page to the tables, the API and the tests.
5. One review per batch, then the report for the client. Commands: scripts/plan/README.md and scripts/report/README.md.
6. A new wish of the client joins at any time: it is written down, the owner decides, then the requirement and the plan change, and only then it is built.

## Who does what

| The owner | The agents |
|---|---|
| Answers questions; approves scope, design, money and releases | Read first, ask once, work until only the owner can decide the next step |
| Merges, and runs what only a person may run | Work on branches, test, review, open pull requests |
| Sends the client report | Build the report from reviewed features |

## Skills

All 47 are in the folder .claude/skills/. Nobody has to name one: the agent finds the right one by the table "Tool routing" in [CLAUDE.md](CLAUDE.md). Three start only when the owner types them: /ak-release-staging, /ak-release-production and /ak-sync (in Codex the name follows a dollar sign instead of the slash).

Some that are useful to know by name:

| Skill | Use it for |
|---|---|
| **ak** | State, next work, short requests |
| **ak-plan** | A plan and its start prompt |
| **ak-run-waves** | A task graph with parallel writers |
| **ak-page-map** | Which pages the requirements need |
| **ak-art-direction** | Two looks, the owner picks one |
| **ak-prototype** | A clickable flow to try on a phone |
| **ak-slice** | One page to the data and back |
| **ak-copy-ar-en** | Interface text in Arabic and English |
| **ak-debug** | A fault with an unknown cause |
| **ak-review** | The review of a finished batch |
| **codex-review**, **codex-task** | A Codex review or one Codex task that you start yourself |
| **independent-ds-qa** | An audit of the design system |

**When Codex takes part:** it reviews a batch that Claude wrote, and the review step starts it without being asked. The skills codex-review and codex-task are for when you name Codex. A fresh Claude agent reviews instead when Codex wrote the change, has no usage left, fails or is slow. High-risk work gets two reviewers.

## The system

```mermaid
flowchart LR
    U["Browser"] --> W["Web app"]
    W --> P["API"]
    P --> DB[("PostgreSQL: rows and outbox")]
    DB --> K["Worker"]
    K <--> Q[("Valkey queue")]
    DS["Design system"] -.-> W
```

Angular for the web, NestJS for the API and the worker, TypeORM with PostgreSQL, Valkey with BullMQ for jobs, Node 24. A change and a note of the work that follows from it (the outbox) are written in one transaction, and the worker does that work afterwards. Details: [apps/README.md](apps/README.md).

## Quality, faults and safety

- Rules for code and comments: docs/standards/13-code.md. The checks before a pull request: [AGENTS.md](AGENTS.md), "Checks".
- A fault: read the logs by the ID that the user saw (tooling/debug-kit/README.md), or ask for the skill **ak-debug**.
- Agents never merge, release, approve or read secrets: [AGENTS.md](AGENTS.md), "Never".
- A mistake that the owner had to correct, that is serious or that comes twice gets a guard: tooling/session/README.md, "From a mistake to a guard". The same page explains the handover of a long session.

## Keep the documents true

One fact has one page. Change that page in the same pull request as the code. `node scripts/docs/check.mjs` finds dead links and documents in the wrong place.

## First day

Do these once, in this order.

- [ ] Fill every marked place. `git grep -n "\[\[FILL[:]"` lists them all: they are in this file, [STATUS.md](STATUS.md), [LICENSE](LICENSE) and [ai/HANDOFF.md](ai/HANDOFF.md).
- [ ] Check that [ai/CHANGES-FROM-AK-CORE.md](ai/CHANGES-FROM-AK-CORE.md) names the AK-Core commit and the date of the copy. The copy tool writes them.
- [ ] Create the GitHub repository as **private**, with the people who need it and no one else. The default branch is `main`.
- [ ] Check the GitHub plan: private repositories on the free plan have no protected branches ([GitHub plans](https://docs.github.com/en/get-started/learning-about-github/githubs-plans), checked 2026-12-25). Nothing here relies on them. A paid plan may add them as an extra layer.
- [ ] Commit all the filled files and push `main` yourself, before the next step.
- [ ] Turn on the push hook: `git config core.hooksPath .githooks`. Each person does this in each clone. To test it, run `git push --dry-run origin HEAD:master`: the output must hold the words `pre-push: refused`. The command names `master` although your branch is `main`, because `HEAD:main` may have nothing to send, and then the hook has nothing to refuse; the hook guards both names.
- [ ] Know what the hook is: it is **no lock**. `git push --no-verify`, another clone and the GitHub web page all get past it. It only stops mistakes. It is also off, without a word, on a branch that has no `.githooks/` folder and when the file is not executable.
- [ ] Install `jq`: without it the guards (the scripts that block risky commands) block every command.
- [ ] Sign in to Claude Code and Codex, and run `.claude/hooks/tests/test-hooks.sh`. All tests must pass.
- [ ] Once on each machine, in `design/ak-default/qa`: `npm ci`, then `npx --no-install playwright install chromium`.
- [ ] Put secrets in the keyring of each machine or in the secret store of the service, never in files. Agents get no production access.
- [ ] Decide the licence with a lawyer and put the text into [LICENSE](LICENSE).
- [ ] Keep [the MIT notice of AK-Core](docs/00-ak-core/LICENSE-AK-Core.txt), the file LICENSE-AK-Core.txt, as long as the project holds parts of AK-Core: the licence asks for its notice to stay with them. It does not license the rest of this project.
- [ ] Write the name of the leading session (the one session that plans and joins the work) into [ai/HANDOFF.md](ai/HANDOFF.md).
- [ ] Start the first round of questions: goal, users, scope, money, legal matters, design. Answers and approvals go into `docs/15-plan/DECISIONS.md` with their date.
