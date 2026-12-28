# A second developer

**First step:** ask the owner to add you to the private GitHub repository. Then, in this order:

1. Install [Git](https://git-scm.com/downloads) and sign in so that it can reach a private repository, for example with `gh auth login` from the [GitHub CLI](https://cli.github.com/).
2. Copy the repository to your computer, with the address from the repository's page:

   ```bash
   git clone <repository address> <folder>
   cd <folder>
   ```

3. **Only if this computer already holds a copy of this project** (another clone, or a Git worktree, which is an extra working folder): give this one its own name and port before your first `docker compose` command, or the ports clash, and two folders with the same name share containers and data. Set them again in every new terminal:

   ```bash
   export COMPOSE_PROJECT_NAME=myapp-two WEB_PORT=47820
   ```

4. Install the other tools and run the page as in [first-day.md](first-day.md). Compose runs each part in a container, a closed box on your computer. With your own port, open that port instead.

What is not there yet is the same for you. You need your own paid access to Claude Code, and your own Codex account if you use Codex.

Do not repeat the one-time setup. If `git grep -n "\[\[FILL[:]"` still lists blanks to fill, tell the owner.

## Once in your clone

1. Turn on the push guard: `git config core.hooksPath .githooks`.
2. Try it with a practice push: `git push --dry-run origin HEAD:master`. It contacts GitHub and changes nothing there. The output must say `pre-push: refused`. The guard stops mistakes only; it is not a lock.
3. Make your own folder: `node scripts/plan/person.mjs <name>`, with a short name in small letters. Your working plans and notes go there, below `.scratch/`. They are kept in Git, but the shared plan in `docs/15-plan/` wins when they differ.

## What stays, what goes out, what is shared

- **Stored only on your computer:** your database and queue, and your Claude settings for this machine.
- **Sent out:** what you type to an agent, and what the agent reads, goes to Anthropic (Claude Code) or OpenAI (Codex). The chat is also saved on your computer, and the provider may keep its own copy for a time. The full list: [first-day.md, "What leaves your computer"](first-day.md#what-leaves-your-computer).
- **Shared with the team through Git:** code, documents, decisions (`docs/15-plan/DECISIONS.md`) and `ai/HANDOFF.md`, the state of the joined work.

## Before you start work

1. Read `AGENTS.md`, then `ai/HANDOFF.md`, then your task in `docs/15-plan/README.md`.
2. **Agree who leads.** `ai/HANDOFF.md` names the one agent conversation or person that plans and joins everyone's work (the "leading session"). Your agent does not write that file unless you take over the lead.
3. Agree which files are yours.

## Hand in work

- Work on a branch, never on `main`.
- Run your tests, then the checks in `AGENTS.md`, section "Checks".
- Open a pull request that says what, why and how you checked it. Someone who did not write the change reviews it. The owner merges.

Write to your agent in your own words, as in [first-day.md](first-day.md), "Talk to the agent".
