# Your first day

This project is a copy of AK-Core, a template for new projects: a small starter application, document folders, a design system and rules for AI coding agents. It is now yours to change.

The commands are for a bash-style terminal, the usual one on Linux and macOS. The project's pages name no operating system, and nothing here was tried on Windows.

## See the page run

1. **First step:** open a terminal, go into the project folder (the one that holds `README.md`) with `cd <path to the folder>`, and run `docker compose version`. If it prints no version, [install Docker with Compose v2](https://docs.docker.com/compose/install/). Nothing else is needed to see the page.
2. **Start everything:**

   ```bash
   docker compose up --build --wait
   ```

   This builds and starts the database, the queue (a waiting line for background jobs), the API (the server), the worker (which does those jobs) and the web page. The first start downloads a lot, so it is the slowest. If it says it cannot connect to Docker, Docker is installed but not running: start it.
3. **Open** <http://127.0.0.1:47810>. The page starts in Arabic; choose English at the top. Type a name and press "Run check". The check should change to "Done": all the parts work together.
4. **Stop** with `docker compose down`. Your data stays. Adding `--volumes` deletes it.

If it says `port is already allocated` or `address already in use`, something else holds the port. It can be for a moment only (Linux also hands out this number to outgoing connections), so first run the same command again. If the message stays, run `WEB_PORT=47820 docker compose up --build --wait` and open that port. Other faults: `apps/README.md`, "Common faults".

To check automatically, run `bash scripts/app/flow-test.sh` while the project runs (`export WEB_PORT=47820` first if you changed the port). It needs bash and curl, downloads a browser the first time (a few hundred megabytes) and adds one row to your local database. When all is right, the last line is `flow test passed`.

## Get ready to work

| Tool | What it is for | Check it with |
|---|---|---|
| [Git](https://git-scm.com/downloads) | History of the code | `git --version` |
| [Node](https://nodejs.org/en/download) 24, at least 24.23.0 | The project's checks and scripts | `node --version` |
| [jq](https://jqlang.org/download/) | Guards that block risky agent commands; without it they block all | `jq --version` |
| [GitHub CLI](https://cli.github.com/) `gh` | Pull requests | `gh --version` |
| [Claude Code](https://code.claude.com/docs/en/setup) | The main AI agent | `claude --version` |
| Codex (optional) | A second model, for reviews and single tasks | `codex --version` |

Then:

1. Run `git status`. If this is not yet a Git repository, run `git init -b main`.
2. The project's `README.md` has its own list, also headed "First day": the one-time setup of the project (names to fill in, private GitHub repository, push guard, licence). Work through it in order. Some steps only a person can do.
3. Keep passwords and keys out of files and out of the chat.

## Talk to the agent

Run `claude` in the project folder and sign in. `/ak` is the short way in: it says where the work stands and what it needs from you. A sentence such as "where are we?" does the same.

You need no command or skill names (a skill is a set of instructions the agent opens for one kind of work). Use your own words, in English or Arabic:

- "I met the client. Here are my notes. What is still unclear?"
- "I want a page where staff see the list of requests."
- "Make something I can click through on my phone."
- "I got an error. The page showed this ID: …"

Say who it is for, what should happen and how you will know it works. A short request is fine too: the agent says what it understood and asks when two readings differ a lot.

Expect questions before plans. You approve the pages, shown with sample data, before the database is designed. The agent does not merge or release; you do.

Claude Code may ask whether to use the tool servers listed in `.mcp.json`. The project uses Context7 to look up the documentation of its libraries, and Playwright to open pages in a browser. Look at that list before you say yes.

## What costs money

| Item | Cost |
|---|---|
| Claude Code | A paid Claude plan, or a Console account billed by use; not in the free plan ([setup](https://code.claude.com/docs/en/setup), read 2026-12-28) |
| Codex (optional) | In ChatGPT plans (limited on the free ones), or billed by use with an API key ([pricing](https://learn.chatgpt.com/docs/pricing), read 2026-12-28) |
| Docker Desktop | Free for a business with fewer than 250 employees and under 10 million US dollars of yearly revenue; larger ones and government bodies pay ([licence](https://docs.docker.com/subscription/desktop-license/), read 2026-12-28) |
| GitHub | Private repositories work on the free plan, without protected branches ([plans](https://docs.github.com/en/get-started/learning-about-github/githubs-plans)) |
| Hosting | Nothing yet: the project runs only on your computer |

Prices and terms change, so check before you decide.

## What leaves your computer

| When | What goes out, and to whom |
|---|---|
| Building and starting | Requests for images and packages, to their registries. The build switches off the usage reports of Nx Cloud and Angular |
| Running the page | The page is open to your computer only. Errors it records go to your own API |
| Using Claude Code | What you type and what the agent reads, such as files and command output, goes to Anthropic |
| Using Codex | The same kind of content, to OpenAI. Once Codex is installed, the review step may send it your changes unasked. If this code must not go there, do not set Codex up |
| Looking up library documentation with Context7 | A search query. The project's research instructions tell the agent to put no name, path, code, data or error text of yours in it. The service says it receives search queries ([security](https://context7.com/docs/security), read 2026-12-28) |
| `git push` and pull requests | Your commits, to GitHub |

Before an agent gets real client data or secrets, ask whether they may leave your computer. Agents must not read secrets, but the guards only match patterns and are not a lock.

## What is not there yet

- **No sign-in and no permissions.** Every request is served.
- **No finished phone or desktop application.**
- **No production setup:** no TLS (the browser's lock), hosting or deployment. Do not put this on a network others can reach.
- The starter page only shows that the parts work together. It is not your product.

The full list: `apps/README.md`, "Not set up yet". A second person joining reads [second-developer.md](second-developer.md).

## Time and space, as measured once

On one Linux laptop, on 2026-12-28, with a package registry answering at 2 to 3 MB per second. The four base images of Docker were already there, so a new computer downloads more and takes longer.

| Step | Time | Space and download |
|---|---|---|
| First start: build with no cache, then start | 2 minutes, then half a minute | About 2 GB of disk |
| Lint, types and tests with the `tools` service, after the first build | 140 seconds | Not measured |
| Start a second copy, after the first was built (its build steps came from the cache; its data is its own) | 8 seconds | Not measured |
| First flow test: build the browser image with no cache, then test | 7 minutes, then just over 1 minute | 110 MB of system packages, plus the browser (size not measured); the image is 1.95 GB, partly shared |

Installing Docker and the tools under "Get ready to work" was not measured.

Run on that laptop: the commands under "See the page run", the flow test, and lint, types and tests with `docker compose run --rm --build tools`. Not run: a computer without the base images, macOS, Windows, talking to the agent, and the checks on GitHub (`ci.yml` and `pull-request-text.yml` in `.github/workflows/`), which have never run there.
