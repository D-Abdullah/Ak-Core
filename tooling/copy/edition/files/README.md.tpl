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
| Licence | [LICENSE](LICENSE) |

This repository is private. It started as a copy of AK-Core and is now a project of its own: the team may edit every file. Changes to copied parts are listed in [ai/CHANGES-FROM-AK-CORE.md](ai/CHANGES-FROM-AK-CORE.md).

## Start

You need Docker with Compose v2 to run it, and Node 24 for the checks and tools.

```bash
docker compose up --build --wait
```

This builds and starts the database, the queue, the API, the worker and the web app. Addresses, settings and the other commands: [apps/README.md](apps/README.md).

## Where do I …?

| I want to | Read |
|---|---|
| Know the state of the work, and what waits for the owner | [STATUS.md](STATUS.md) |
| Build a new page | [apps/web/README.md](apps/web/README.md), "A new page" |
| Write down something new that the client asks for | [docs/01-client/README.md](docs/01-client/README.md), "The client asks for something new" |
| Add a table or a column to the database | [docs/07-data/README.md](docs/07-data/README.md), "Change the database" |
| Store or show money, a date or a time | [docs/07-data/README.md](docs/07-data/README.md), "Money and time" |
| Change a text of the interface | `apps/web/src/app/texts.ts`: every text in every language |
| Find out why something fails | [apps/README.md](apps/README.md), "Common faults" and "A test that fails sometimes" |
| Know what an agent may never do | [AGENTS.md](AGENTS.md) |

## First day

Do these once, in this order.

- [ ] Fill every marked place in this file and in [STATUS.md](STATUS.md). Find them with `git grep -n "\[\[FILL[:]"`.
- [ ] Check that [ai/CHANGES-FROM-AK-CORE.md](ai/CHANGES-FROM-AK-CORE.md) names the AK-Core commit and the date of the copy. The copy tool writes them.
- [ ] Create the GitHub repository as **private**, with the people who need it and no one else. The default branch is `main`.
- [ ] Check the GitHub plan: private repositories on the free plan have no protected branches ([GitHub plans](https://docs.github.com/en/get-started/learning-about-github/githubs-plans), checked 2026-12-25). Nothing here relies on them. A paid plan may add them as an extra layer.
- [ ] Commit all the filled files and push `main` yourself, before the next step.
- [ ] Turn on the push hook: `git config core.hooksPath .githooks`. Each person does this in each clone. To test it, run `git push --dry-run origin HEAD:master`: the output must hold the words `pre-push: refused`. (With `HEAD:main` there may be nothing to send, and then the hook has nothing to refuse.)
- [ ] Know what the hook is: it is **no lock**. `git push --no-verify`, another clone and the GitHub web page all get past it. It only stops mistakes. It is also off, without a word, on a branch that has no `.githooks/` folder and when the file is not executable.
- [ ] Install `jq`: without it the guards block every command.
- [ ] Sign in to Claude Code and Codex, and run `.claude/hooks/tests/test-hooks.sh`. All tests must pass.
- [ ] Once on each machine, in `design/ak-default/qa`: `npm ci`, then `npx --no-install playwright install chromium`.
- [ ] Put secrets in the keyring of each machine or in the secret store of the service, never in files. Agents get no production access.
- [ ] Decide the licence with a lawyer and put the text into [LICENSE](LICENSE).
- [ ] Write the name of the leading session into [ai/HANDOFF.md](ai/HANDOFF.md).
- [ ] Once a plan is written, `node scripts/plan/person.mjs <name>` shows what a person has to do next.
- [ ] Start the first round of questions: goal, users, scope, money, legal matters, design. Answers and approvals go into `docs/15-plan/DECISIONS.md` with their date.
