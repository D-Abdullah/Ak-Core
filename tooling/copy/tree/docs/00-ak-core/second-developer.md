# A second developer

**First step:** ask the owner to add you to the private GitHub repository. Then copy it to your computer, with the address from the repository's page:

```bash
git clone <repository address> <folder>
cd <folder>
```

Install the tools and run the page as in [first-day.md](first-day.md). What leaves your computer and what is not there yet are the same for you. You need your own paid access to Claude Code, and your own Codex account if you use Codex.

Do not repeat the one-time setup. If `git grep -n "\[\[FILL[:]"` still lists blanks to fill, tell the owner.

## Once in your clone

1. Turn on the push guard: `git config core.hooksPath .githooks`.
2. Try it with a practice push, which sends nothing: `git push --dry-run origin HEAD:master`. The output must say `pre-push: refused`. The guard stops mistakes only; it is not a lock.
3. Make your own folder: `node scripts/plan/person.mjs <name>`, with a short name in small letters. Your working plans and notes go there, below `.scratch/`. They are kept in Git, but the shared plan in `docs/15-plan/` wins when they differ.

## Yours and shared

Your database, queue, agent chats and Claude settings for this machine stay on your computer. Shared through Git: code, documents, decisions (`docs/15-plan/DECISIONS.md`) and `ai/HANDOFF.md`, the state of the joined work.

Compose runs each part in a container, a closed box on your computer. A second copy of the project on the same computer (another clone, or a Git worktree, which is an extra working folder) needs its own name and port, or both share containers and data. Set them in that terminal before every Compose command:

```bash
export COMPOSE_PROJECT_NAME=myapp-two WEB_PORT=47820
```

## Before you start work

1. Read `AGENTS.md`, then `ai/HANDOFF.md`, then your task in `docs/15-plan/README.md`.
2. **Agree who leads.** `ai/HANDOFF.md` names the one agent conversation or person that plans and joins everyone's work (the "leading session"). Your agent does not write that file unless you take over the lead.
3. Agree which files are yours.

## Hand in work

- Work on a branch, never on `main`.
- Run your tests, then the checks in `AGENTS.md`, section "Checks".
- Open a pull request that says what, why and how you checked it. Someone who did not write the change reviews it. The owner merges.

Write to your agent in your own words, as in [first-day.md](first-day.md), "Talk to the agent".
