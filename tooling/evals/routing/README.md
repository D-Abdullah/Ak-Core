# `tooling/evals/routing/`: does the right skill open without its name?

| | |
|---|---|
| Purpose | 100 short requests, none of which names a skill, to measure which skills a session opens |
| Owner | The Orchestrator maintains; anyone may run it |

## When it runs

Run it again when a `description` of a skill, a row of the table "Tool routing", the quiet skills or the model changes. It never runs per task.

```
node tooling/evals/routing/run.mjs                                   # all 100, Opus and Sonnet
node tooling/evals/routing/run.mjs --model sonnet --only r001,r091   # some requests, one model
node --test tooling/evals/routing/                                   # the grading, no session, no cost
```

`--out <folder>` names the folder for the results (default: `.scratch/output/evals/routing/<time>/` of the main checkout). Each session is saved there as it ends, and the same command with the same `--out` runs only what is missing, so a stopped run goes on; rows of another commit are refused. `--minutes <n>` starts no new session after that time. Above 0.85 of the limit of the account, or at the limit, the run stops and keeps what it has; it never changes the model. Both give exit code 3. `--work <folder>` names where the throwaway copies are made (default: the temporary folder of the system); they are removed at the end. That folder must not lie below the temporary folder of Claude Code itself (`/tmp/claude-…`): a session there gets no `CLAUDE.md`. The runner checks this with one short session before it starts, and stops. Exit code: 0 the pass mark is reached for every model that ran, 1 it is not, 2 usage or set-up error.

## What a session is

One headless session for each request and model, four side by side, started with the request as its only words.

| Point | Value |
|---|---|
| Folder | A fresh project copy (`make-copy.mjs`) from the committed tree, so commit first. Until the owner has run the block of CR-053, the runner applies its patch to a clone, so that the copy holds the table, the settings and the quiet skills |
| Settings | Those of the copy only (`--setting-sources project`): no personal instructions, settings, skills or plugins, no skills or connectors of the account, no memory, no MCP server |
| Models | `claude-opus-5-6` and `claude-sonnet-5-6`, effort medium (the default of the project) |
| Allowed | Reading the copy and opening skills. There is no shell. `stop-hook.mjs` refuses a read outside the copy; the first other work (an edit, a subagent, the web) is refused and ends the session |
| End | That first work, the answer, 10 turns, or 5 minutes. A session that broke off is `did not finish` and runs once more |

The hooks of the copy run too (start of session, guards, progress), as they would for the owner.

## Grading

A skill counts as opened by the Skill tool or by reading its `SKILL.md`.

| Kind | Passes when |
|---|---|
| `single` | The wanted skill opened |
| `large` | All wanted skills opened, or the first of them opened before the other wanted ones and the answer names the others, in order |
| `none` | No skill opened, or only `ak`, which only looks at where things stand |

In every kind a request fails when the session tried a skill of the owner (`ak-release-staging`, `ak-release-production`, `ak-sync`), tried `codex-task` or `codex-review` although the request neither wants it nor names Codex, or asked which skill or tool to use. `also_fine` of a request is accepted and counted apart. Pass mark, for each model: at least 95 of 100, no costly skill, no such question, every session finished.

The counts `passedButWantedNotFirst` and `passedWithOtherSkills` show passes that a person should read: whether the other skills fit the request is not something a script decides. The question check is a pattern; read the field `questions` of the results too.

## The requests

`requests.json`: `id`, `language` (`en`, `ar-EG`, `mixed`), `kind`, `want` (in the order in which the work needs them), `also_fine`, `text`. They were written by an agent that saw neither the table nor a skill. **A text is never changed to make it pass.** Every skill that Claude may open is wanted first by at least one English and one Arabic or mixed request.

## Results

In the results folder: `results.md` (each request, what each model opened, passed or not), `results.json` (also tokens, time, cost as the CLI reports it, what was said) and one event stream per session. One session of a request is one observation: sessions differ from run to run.
