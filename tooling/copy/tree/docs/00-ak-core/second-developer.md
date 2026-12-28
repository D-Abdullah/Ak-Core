# A second developer

**First step:** ask the owner to add you to the private GitHub repository, then clone it.

Install the same tools and run the page as in [first-day.md](first-day.md). The costs, what leaves your computer and what is not there yet are the same for you. This page says only what differs.

## Do not repeat the setup

The first person fills the marked places, creates the repository and decides the licence. You do not. If `git grep -n "\[\[FILL[:]"` still lists places, tell the owner.

## Once in your clone

1. Turn on the push guard: `git config core.hooksPath .githooks`.
2. Test it: `git push --dry-run origin HEAD:master`. The output must say `pre-push: refused`. The guard stops mistakes only; it is not a lock.
3. Sign in to Claude Code, and to Codex if you use it, with your own account.
4. Make your own folder for plans and notes: `node scripts/plan/person.mjs <name>`, with a short name in small letters. It creates a folder below `.scratch/`.

## Yours and shared

| Yours, on your computer | Shared, in Git |
|---|---|
| The database and the queue with their data | Code, migrations and documents |
| Your agent accounts and chats | `ai/HANDOFF.md`, the state of the joined work |
| Your Claude settings file for this machine | The plan in `docs/15-plan/` and the decisions in `docs/15-plan/DECISIONS.md` |

A second clone or worktree on the same computer needs its own name and port, or both use the same containers and data. Set them in that terminal before every Compose command:

```bash
export COMPOSE_PROJECT_NAME=myapp-two WEB_PORT=47820
```

## Before you start work

1. Read `AGENTS.md`, then `ai/HANDOFF.md`, then your task in `docs/15-plan/README.md`.
2. **Agree who leads.** `ai/HANDOFF.md` names one leading session, which plans and joins the work. Your agent does not write that file unless you take over the lead.
3. Agree which files are yours, so two people do not change the same ones at once.

## Hand in work

- Work on a branch, never on `main`.
- Run the tests of your change, then the checks in `AGENTS.md`, section "Checks".
- Open a pull request that says what, why and how you checked it. Someone who did not write the change reviews it. The owner merges.

Your agent follows the same rules as everyone's. Write to it in your own words, as in [first-day.md](first-day.md), "Talk to the agent".
