# Your first day

**First step:** open a terminal in the project folder and run `docker compose version`. If it prints a version, go to step 2. If not, start at step 1.

This project is a copy of AK-Core, a template for new projects. You get a small starter application, document folders, a design system and rules for AI coding agents. From now on it is your project, and you may change every file.

## See the page run

1. **Install Docker with Compose v2** ([how to install](https://docs.docker.com/compose/install/)). You need nothing else to see the page.
2. **Start everything** from the root of the project:

   ```bash
   docker compose up --build --wait
   ```

   It builds and starts the database, the queue, the API, the worker and the web page. The first start downloads images and packages, so it takes longer than later ones. You need no settings file.
3. **Open** <http://127.0.0.1:47810>. The page starts in Arabic; choose English at the top. Type a name and press "Run check". The check should change to "Done". That means the page, the API, the database, the queue and the worker all work together.
4. **Stop** with `docker compose down`. Your data stays. Do not add `--volumes` unless you want to delete the data.

If it says `port is already allocated`, another program uses the port. Start with `WEB_PORT=47820 docker compose up --build --wait` and open that port. Other faults: `apps/README.md`, "Common faults".

To check the running page automatically, run `bash scripts/app/flow-test.sh` while the project runs. It needs bash and curl. The first time, it also downloads a browser, a few hundred megabytes. It adds one row to your local database. If you changed the port, run `export WEB_PORT=47820` first.

## Get ready to work

Install these next:

| Tool | What it is for | Check it with |
|---|---|---|
| Git | History of the code | `git --version` |
| Node 24.23.0 or a later 24 (`.nvmrc` names it) | The project's own checks and scripts | `node --version` |
| `jq` | The guards that block risky agent commands. Without it they block every command | `jq --version` |
| GitHub command line tool `gh` | Pull requests | `gh --version` |
| Claude Code ([install](https://code.claude.com/docs/en/setup)) | The main AI agent | `claude --version` |
| Codex, if you want a second model | Reviews and single tasks | `codex --version` |

Then:

1. Run `git status`. If it says that this is not a Git repository, run `git init -b main`.
2. Work through `README.md`, section "First day", in its order. It covers the names to fill in, the private GitHub repository, the push guard and the licence. Some of these steps only a person can do.
3. Keep passwords and keys out of files and out of the chat.

## Talk to the agent

Run `claude` in the project folder and sign in. Type `/ak`. It tells you where the work stands and what it needs from you.

You do not need to know any command or skill name. (A skill is a set of instructions that the agent opens for one kind of work.) Say what you want in your own words, in English or Arabic. For example:

- "Where do we stand, and what do you need from me?"
- "I met the client. Here are my notes. What is still unclear?"
- "I want a page where staff see the list of requests."
- "Make something I can click through on my phone."
- "The page is slow." or "I got an error. The page showed this ID: …"

Good requests say who the thing is for, what should happen, and how you will know that it works. A short request is fine too: the agent says what it understood and asks when two readings differ a lot.

Expect questions before plans. You approve the pages, shown with sample data, before the database is designed. The agent does not merge or release. You do.

Claude Code may ask whether to use the tool servers listed in `.mcp.json`. Read that file before you say yes.

## What costs money

| Item | Cost |
|---|---|
| Claude Code | Needs a paid Claude plan or a Console account with usage billing; the free plan does not include it ([setup page](https://code.claude.com/docs/en/setup), read 2026-12-28) |
| Codex (optional) | Included in ChatGPT plans, with limits on the free ones, or billed per use with an API key ([pricing](https://learn.chatgpt.com/docs/pricing), read 2026-12-28) |
| Docker Desktop | Free for a business with fewer than 250 employees and less than 10 million US dollars of yearly revenue; larger ones and government bodies pay ([licence](https://docs.docker.com/subscription/desktop-license/), read 2026-12-28) |
| GitHub | A private repository works on the free plan, but without protected branches. Check [the plans](https://docs.github.com/en/get-started/learning-about-github/githubs-plans) before you rely on a paid feature |
| Hosting | Nothing yet: the project runs only on your computer |

Prices and terms change. Check the pages before you decide.

## What leaves your computer

| When | What goes out, and to whom |
|---|---|
| Building and starting | Requests for images and packages, to the image and package registries. The build switches off the usage reports of Nx Cloud and Angular |
| Running the page | The web page is open to your computer only (`127.0.0.1`). Errors that the page records go to your own API |
| Using Claude Code | What you type and what the agent reads, such as files and command output, goes to Anthropic |
| Using Codex | The same kind of content goes to OpenAI. When Codex is installed, the review step may send it your changes without a separate request. If that is not allowed for this code, do not set Codex up |
| Looking up library documentation with Context7 | The text of the question that the agent writes. No files ([security page](https://context7.com/docs/security), read 2026-12-28) |
| `git push` and pull requests | Your commits, to GitHub |

Before you give an agent real client data or secrets, ask whether it may leave your computer. Agents must not read secrets, but the guards only match patterns and are not a lock.

## What is not there yet

- **No sign-in and no permissions.** Every request is served.
- **No phone application and no desktop application** that is finished.
- **No production setup:** no TLS (the lock in the browser), no hosting, no deployment. Do not put this on a network that others can reach.
- The starter page only shows that the parts work together. It is not your product.

The full list is in `apps/README.md`, "Not set up yet". A second person joining the project reads [second-developer.md](second-developer.md).

The Docker and browser commands on this page have not yet been run on a fresh computer. They are taken from the project's own files. The times of the steps have not been measured.
