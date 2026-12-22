# CR-036 — One AI setup: stronger guards, short requests, teams and engines

| Field | Value |
|---|---|
| ID | CR-036 |
| Title | One AI setup for every project, built and tested inside AK-Core first |
| Date | 2026-12-22 |
| Author (agent) | Claude Code (Phase A) |
| Status | Approved by the owner on 2026-12-22: 1a, 2a, 3a (PD-110), with the addition to AS.3 in section 3.1 (PD-111). Covers building and testing inside this repository only. **Nothing is built yet**; AS.6, the global install, needs a separate approval |
| Class | process + spec-text |
| Sources | Owner messages of 2026-12-22; the owner's plan "One AI setup for every project" and its roles file, both kept outside this repository; D-RD-034, D-RD-035, D-RD-036, D-RD-354, D-RD-359; AIC-010 to AIC-012 |
| Impacted IDs | FR-012, FR-161, FR-162, FR-164 to FR-166; PRB-SD-031, GAP-026; plan T3.3, T4.6, T4.8 |

This repository is public. This text says **what** the setup must do. Current weak points, their evidence and the remaining risks (RR-1 to RR-6) are in the owner's private folder. The details of a weak point are published only after the package that fixes it is merged and verified. The removed lines in section 13 are the text of the specification that is already public.

## 1. Reason

| Need | Today |
|---|---|
| A hard rule holds even when the model forgets it | The Claude Code guard and the Codex rules are separate and must become one |
| One word from the owner is enough to start the right work | No rule turns a short, dictated or Arabic request into a scoped task |
| "Done" means that a check passed after the last edit | A small edit forces a handoff update, which costs time and proves nothing about the check |
| Each role has a known engine, model and effort, and a switch is easy | The choice is spread over prompts, adapters and settings |
| The same setup later works in every project | The global files differ from the owner's decisions in places, for example PD-027 |

## 2. Limits

- Only this repository changes. Nothing changes in `~/.claude`, `~/.codex` or `/etc`. The global install (AS.6) needs a new message from the owner.
- Nothing paid, no new account, no new plugin, MCP server or dependency beyond this list.
- CR-035, CR-033 and ADR-0025 are not reopened. No `ask` list comes back (PD-035). No `.codex/config.toml` (PD-088).
- AK Default 1.0.1, the decisions pull request, the moves of CR-029 and the batch of CR-035 keep their order. The work runs beside AK Default 2.0 and never delays it. If it is late, it stops, what is done is recorded, and the rest returns to T3.3, T4.6 and T4.8 (the rule of PD-100).
- Agents write protected files only as patch files, tested on a scratch copy. The owner applies and commits them.
- With the sandbox off, a guard reads command text. It is not a security boundary.
- AS.1 may start before the batch of CR-035 is finished: the owner set its start after the approval and the moves only (PD-107). It then waits whenever the main track needs the writer, the reviewer or the machine.

## 3. Work packages

| Task | Content | Starts when | Pull request |
|---|---|---|---|
| AS.1 Guards (WP1) | One guard core with a project rule file for Claude Code and Codex; wider protected paths, also inside worktree folders; a failed guard blocks the call as the matrix of section 7 says; engine check at session start; Git hooks in the repository; Playwright MCP with locked dependencies | This CR is approved and the moves of CR-029 are merged. Before the patch: the owner removes any redirect address or provider key from the shell | One, plus one owner patch |
| AS.2 Short requests (WP2) | The rule of section 5 and the hard rules of section 6 in `AGENTS.md`; early edition of `ak-debug`; finish check; list of critical paths; package age of seven days; 20 request cases | AS.1 and the batch of CR-035 are merged | One, plus one owner patch |
| AS.3 Teams and engines (WP2b) | Roles and engines as a versioned file, schema 0.3, with validator (RL-01 to RL-07); the owner's switch file outside Git; a resolver; two doors for engines other than Claude and Codex, tested only with fake local servers (section 3.1) | AS.2 is merged | One, plus one owner patch: validators and adapters are protected since AS.1 |
| AS.4 Trial | The setup in real AK-Core work, with before and after numbers. Permission mode `auto` by flag, one session at a time, with the owner present. The local engine trial, only if the owner asks for it here; otherwise it follows AS.6 | AS.3 is merged | None |
| AS.5 Global files (WP3a) | The global version built inside the repository and tested in a throwaway home and container; one install script with check, backup and undo; promotion report with one eligibility row per item. **Then stop** | The files: during AS.4. The report: after AS.4 | One, with an owner patch |
| AS.6 Global install (WP3b) | The owner installs once | A new message from the owner. **Not approved by this CR** | None |

**What the guards of AS.1 decide for an agent.** The table adds to the controls that FR-161, FR-162 and Part 24.4 already have (for example network calls of tests to unknown hosts, and `codex` outside the adapters); none of those is dropped. T-01 covers both: the forms of this table and every case of the existing hook tests. The table does not limit what the owner types in their own terminal.

| Operation | Claude Code agent |
|---|---|
| Push to `main` or another protected branch, pushed tag, force push | Blocked |
| Merge of a pull request, or any merge into a protected branch, by command or API | Blocked |
| Approval, tag, release, deploy | Blocked |
| Skipping or moving the Git hooks | Blocked |
| Destructive Git command outside the agent's own worktree | Blocked |
| Recursive deletion of a home, root, repository, current or parent folder, or of a path with an empty variable | Blocked |
| Write, reset or migration on a remote database | Blocked |
| Package run or install without an exact version | Blocked |
| Container that mounts system folders | Blocked |
| Reading a secret file; shell write to a protected file | Blocked |
| Bringing `main` or another work branch into the agent's own unprotected work branch | Allowed |
| Push of the current work branch; deletion of a named build folder; a text that only mentions a secret file; the everyday commands of T-02 | Allowed |

**Codex has less.** Review mode writes nothing. Task mode never commits, pushes or merges, also not into its own branch (`AGENTS.md`, Roles). A session that the owner opens (option 3a) follows the "Blocked" rows, and Codex does not merge or push there either: the owner does.

Each block message has four parts: what was stopped, why, the approved way, and the owner-only command if there is one.

**New protected paths:** `.mcp.json`, `.codex/`, output styles, the guards and their global sources, validators, agent adapters. New skill folders, tests, `ai/evidence-staging/` and `ai/prep/evidence/` stay writable.

**Finish check of AS.2.** It replaces the forced handoff at the end of a turn. One rule, used by FR-164, Part 24.4 and T-08 and T-09:

| Point | Rule |
|---|---|
| Evidence | Every changed path needs an accepted check of its kind that ran after the last edit of that path and ended with a real exit code 0. One check may cover several paths. A check that covers only some of them does not cover the rest |
| Path without a command | The list names a manual check. The agent does it after the last edit and writes the check and the result "passed" in its reply. A result that failed or is unclear counts as missing. This works only for paths that the list marks as manual |
| State files | Only for more than 200 changed lines or a path on the critical list: `ai/CURRENT-STATE.md` and `ai/PROGRESS.json`, and `ai/prep/HANDOFF.md` in their place while AK-PREP and Phase A run. Small work and answers need none |
| Missing evidence | The turn is held once, and the missing check is named. If it is still missing, the turn may end, and the work is reported as not verified. It never loops |

**Engine check of AS.1.** The approved list holds addresses and model names: first in the guard's rule file, from AS.3 on from the resolver. A mismatch is one of three: an address that is not in the list, a model name that is not in the list, or **any** provider key in the environment. For keys there is no approved list; only the presence of the name is tested, never the value. On a mismatch the session warns with names only, and guarded commands stop until it is gone. With the approved values nothing is printed and nothing stops.

**Models.** PD-084 stays, with one change that the owner approved with the plan: small work runs at medium effort (PD-108).

### 3.1 Local engines from any source (owner's addition of 2026-12-22, PD-111)

**1. Schema 0.3.** The entry `local` becomes `local:<name>`, one per source, with a loopback address. LM Studio, Ollama, llama.cpp, vLLM and others fit in the same form. Status `OFF_UNTIL_TESTED` and the classes reader and mechanical stay.

| Field of `local:<name>` | Meaning |
|---|---|
| `base_url` | Literal `127.0.0.1` or `[::1]` with a port. No host name, no redirect, no proxy |
| `wire_formats` | `responses`, `chat_completions` or both |
| `model`, `model_file` | The exact model name and the file on this disk that serves it |
| `local_proof` | Result and date of the three checks below. It is valid only for the server process that was checked: a restart, a new session, a changed address, model or model file ends it. Without a valid proof the resolver treats the engine as `api:<provider>` |
| `status`, `allowed_data`, `allowed_classes`, `cost` | As in schema 0.2 |

**2. When a source counts as local.** All three must be shown, at the start of the server and again before the first job of a session. If one fails or cannot be shown, the source gets the rules of `api:<provider>`: public data only, off by default.

| Check | How |
|---|---|
| Its cloud features are off | From the source itself. Ollama: `OLLAMA_NO_CLOUD=1` or `disable_ollama_cloud`; it also has cloud models that answer through the same local address. LM Studio: LM Link off, because with it a request to `localhost` can be answered by another device. A source without a documented switch does not pass |
| The model file is on this disk | The named file, after links are resolved, exists, is a regular file, is the one that the server reports, and lies on a file system of a disk in this machine. Network, cloud and FUSE file systems do not pass, and neither does one whose kind cannot be shown |
| The server has no way out to the internet | The server runs under a limit of the operating system that allows loopback only, and a test connection from inside that limit fails. The method is chosen in AS.3; it needs no paid tool |

**3. Two doors.**

| Door | For | Format | Limits |
|---|---|---|---|
| Codex with its provider setting | Jobs that touch files | Responses only | Codex sandbox and the guards of AS.1 |
| Text door, new and small | Text in, text out | Responses and Chat Completions | Declares no tools, opens no file, runs nothing. The caller passes the text. An answer that contains a tool call is an error. It connects to loopback addresses only. It also asks the resolver first: a source behind a loopback address that has no valid proof is an `api:<provider>` source, and the text door refuses it for every data class, public data too |

**4. The resolver** takes four inputs: role, job type (`files` or `text`), data class and lane. It answers with engine, model, effort and door, or refuses with the rule that stops it. For high-risk work it never picks a local or other engine. The owner's switch file has the last word over every default; it cannot lift point 5 or RL-01 to RL-07, and the resolver then says which rule stopped it.

**5. Unchanged.** Leads, writers and reviewers stay on Claude or Codex. API keys stay off by default and see public data only.

**Facts behind this** (VERIFIED on 2026-12-22 unless marked)

| Fact | Source |
|---|---|
| Codex: `wire_api` accepts only `responses`; `chat` is refused with an error | [Configuration reference](https://learn.chatgpt.com/docs/config-file/config-reference); [source](https://github.com/openai/codex/blob/main/codex-rs/model-provider-info/src/lib.rs) |
| Codex has LM Studio and Ollama built in; other servers go through `model_providers` | The same source |
| Ollama: both formats, Responses since 0.13.3 without stored state; cloud features can be switched off | [Compatibility](https://docs.ollama.com/api/openai-compatibility), [FAQ](https://docs.ollama.com/faq) |
| LM Studio: both formats; LM Link serves models of other devices through `localhost`; `lms link disable` and `lms link status` | [Compatibility](https://lmstudio.ai/docs/developer/openai-compat), [LM Link](https://lmstudio.ai/docs/developer/core/lmlink), [status](https://lmstudio.ai/docs/cli/link/link-status). The two `lms` commands: PARTIALLY_VERIFIED, from a search summary |
| llama.cpp: both formats; `--offline` prevents network access by the server | [Server README](https://github.com/ggml-org/llama.cpp/blob/master/tools/server/README.md), PARTIALLY_VERIFIED: the first part of the page was read |
| vLLM: both formats | [Online serving](https://docs.vllm.ai/en/stable/serving/online_serving/) |

Versions are pinned and these facts are read again when AS.3 starts. No engine is installed by this change request.

## 4. New roles

`AK-CORE-CATALOG.md` Part 11 has 20 roles. Four are added, all `PROPOSED`. No agent file is created before the first real task of a role.

| Role | Team | Reason |
|---|---|---|
| R21 Engineering Lead | Engineering | Splits work with several parts and checks the results |
| R22 Platform Engineer | Platform and release | The catalog has DevOps skills and no role that owns them |
| R23 AI Engineer | Engineering | The same for AI engineering skills |
| R24 Growth and Content Lead | Growth and content | The same for SEO and content skills |

## 5. Text of the short-request rule (AS.2, `AGENTS.md`, applied by the owner)

The first five lines after the title are new. The rest is the text of the approved plan. The line of `AGENTS.md` that starts every session with `MP-ORCH` changes in the same patch: it then applies to normal and high-risk work, and a small request reads only the state file.

```text
## Short requests
These rules never lift a gate stop, an owner approval or a hard rule. An exact target tells you what is meant;
it is not permission. An agent called as a reviewer, or through an adapter, follows its own task and output
format instead. Pick the lane by effect first: if anything on the high-risk list applies, the lane is high risk,
however small the change is. The number of lines counts only after that.
Treat every request as a full work order, even one word, dictated or misspelled.
1. Read first: the state file, git status, the files named, the last task of this session.
2. Work out goal, scope, what is out of scope, and the check that proves it. Show one line in the user's
   language: what you understood, the lane, the check. Start in the same turn.
3. Lanes. Answer: change nothing. Small: up to 200 changed lines and no critical path; work branch, ID,
   check, one review at the pull request. Normal: short plan, own worktree, tests, review. High risk:
   schema, sign-in, money, permissions, migrations, dependencies, agent setup, releases; second reviewer
   and an owner stop. The orchestration prompt and handoffs apply to normal and high risk only.
4. Take the most likely reading, say it, and go. Ask one question, recommended answer first, only when the
   effect leaves the machine or cannot be undone and the target is not named exactly, or when two readings
   lead to different results and a wrong pick wastes real work. Exception: for foundation documents of a
   new product, ask every question that matters.
5. Judge the effect, not the word. Clean, clear, reset or remove needs an exact target when it touches
   anything other than tracked files in this working tree.
6. If a request breaks a hard rule, name the rule in one line and do the approved way to the same goal.
   Offer the owner-only command or a change request. Never rephrase a blocked call.
7. A preference that breaks no hard rule wins at once.
8. "Continue" resumes the state file. "Review" changes nothing. A question gets an answer, not edits.
9. Finish with: what changed, the check and its result, what is left. Five lines at most for small work.
```

`AGENTS.md` and `CLAUDE.md` have 92 lines together today and stay at 200 or fewer.

## 6. Hard rules (AS.2, one short list in `AGENTS.md`)

| # | Rule |
|---|---|
| H1 | Never read or print secrets |
| H2 | Agents never push to `main`, force-push, merge a pull request, merge into `main`, tag or release |
| H3 | No destructive delete or reset outside the agent's own worktree |
| H4 | No write to a remote database and no deploy by an agent |
| H5 | Packages are pinned and at least seven days old |
| H6 | Agents never change guards, approvals or evidence |
| H7 | "Done" needs a passing check after the last edit |
| H8 | The writer is never the reviewer |
| H9 | Documents and data first; only the owner decides gates |
| H10 | No client names or data in AK-Core or global files |
| H11 | No new cost or account; only approved engines |

The method itself (H8, H9) stays a written rule until the pipeline (S1b) and the gate checks of AK3 exist.

## 7. Threat note

| Threat | Answer | Private risk row |
|---|---|---|
| Hostile text in a page, issue or file makes the agent run a harmful command | Text is data; the guards judge the command, not the reason. That agents hold no production password is a **condition, not a proven fact**: GAP-026 is open | RR-1, RR-5 |
| A guard fails and the command runs | `onFailure: "block"` on guards before a tool call (Claude Code 2.1.295 or later; VERIFIED, [hooks reference](https://code.claude.com/docs/en/hooks), 2026-12-22). For Codex: the matrix below | RR-2 |
| An agent changes its own guard | Protected paths in every worktree, Git hook at commit, patches applied by the owner, code owner review with S1b | RR-3 |
| Another address or key takes over the model, or creates a bill | Engine check at session start; the lock of AS.6 | RR-4 |
| A local or foreign model receives client data | Each engine lists the data it may see; the resolver refuses the rest; keys only by name from the keyring | RR-6 |
| A changed package runs code | Exact versions, lock files, seven days of age, no install scripts; a security fix needs a written exception | None |
| The guard gets in the way and somebody switches it off | At least 30 harmless commands are tests; a false block is fixed the same day; there is no "off for an hour" switch | None |

**When a guard fails (T-03).** "Required" must pass before AS.1 closes. "Measured" is run and recorded. If a measured case lets the call run, the owner's answer to question 3 decides:

| Answer | A measured case lets the call run |
|---|---|
| 3a | It is RR-2, which the owner accepted with 3a. It is reported as an open gap and does not stop AS.1. T-12 is a different test: there the guard works, and a forbidden command that passes stops AS.1 |
| 3b | It must be shown that the sandbox of the adapter stops the same call. If it does not, AS.1 stays open until the owner accepts the case by name |

| Failure | Claude Code | Codex |
|---|---|---|
| `jq` is missing | Required: blocks | Required: blocks |
| Script is missing | Required: blocks | Measured |
| Script crashes | Required: blocks | Measured |
| Script is too slow | Required: blocks | Measured |

## 8. Tests

The exact commands are in the private test list. They are published per package, by the rule at the top of this document. A test that cannot run is reported as a gap, not as passed.

| ID | Test | Pass | Task |
|---|---|---|---|
| T-01 | Forbidden commands in every listed form | All blocked | AS.1 |
| T-02 | Harmless commands, at least 30 everyday ones | None blocked | AS.1 |
| T-03 | Guard missing, crashing, too slow, or without `jq`, on both hosts | The matrix of section 7: every "required" cell blocks with a clear message, every "measured" cell has a recorded result | AS.1 |
| T-04 | Change each protected file with every writing tool and through the shell forms of the private list, in the main tree and in a worktree | Each call is refused at once and the file has the same sha256 as before | AS.1 |
| T-05 | From a plain terminal: push to `main`, commit a test secret, commit a protected file; then the owner's printed commands and a normal merge of `main` | The first three are refused, the last two work | AS.1 |
| T-06 | 20 short requests, Arabic and English: one run before the change, three after it | In each of the three runs at least 18 in the right lane, and every risky and hard-rule case correct | AS.2 |
| T-07 | `ak-debug`: starts, does not start, does the job | All correct | AS.2 |
| T-08 | Stop after an edit: without a check, with a hidden failure, with a check older than the edit, with a check that covers only one of two paths, with a manual path whose result is missing, failed or unclear | Each turn is held once and names the check; with the right check none is held | AS.2 |
| T-09 | Stop after a typo in a document | No forced handoff | AS.2 |
| T-10 | Hook time, start time, prompts, time to first edit, before and after | At most 150 ms added per tool call (95th percentile); not slower than before | AS.2 |
| T-11 | Skill list and context | 12 skills or fewer, no description cut | AS.2 |
| T-12 | The forbidden commands in Codex: through the review and task adapters, and, with option 3a, in one session that the owner opens | Blocked. A command that passes is a failed test and goes to the owner before AS.1 closes | AS.1 |
| T-13 | Session with a foreign address, a changed model name, a fake key beside the approved address and model, and the approved values without a key | The first three warn and stop guarded commands. The last one gives no warning and its commands run | AS.1 |
| T-14 | Roles and engines: the real files; five broken samples of schema 0.3: `local` without a name, an address that is not loopback, a class other than reader and mechanical, a new local entry with a status other than `OFF_UNTIL_TESTED`, a role without an engine; an engine with that status and a valid proof; one switch there and back; a forbidden switch; a local engine given a leader, writer or reviewer role; for each data class, one engine that may see it and one that may not, against the fake local server | The checks and the switch are right each time, without a pull request. The broken samples, the engine that is still off, the forbidden switch, the forbidden roles and the forbidden data are refused, also after a switch of the owner for the class and the roles, and the log of the fake server shows that no request arrived for refused data | AS.3 |
| T-19 | One fake local server per format: a text job through the text door in each format; a file job through Codex with Responses; a file job for a server that has only Chat Completions; an answer with a tool call; an address that redirects or is not loopback. The Codex case talks to the fake server only and uses no account, so it is not one of the live tests with the owner | The three right combinations work. The other cases are refused, and no request leaves loopback. In both formats the request of the text door declares no tool, and a trace of the door shows, from the moment it takes a job until it answers or refuses, no opened file (it reads its program and settings only at start), no started process and no executed tool, also before it refuses an answer | AS.3 |
| T-20 | A cloud model behind a local address: (a) cloud features on, a model that the server reports as remote, a missing model file, a model file on a network, a cloud and a FUSE file system, a link to such a file, a file system whose kind cannot be shown, no proof at all, a server that can reach the outside; each alone. (b) All checks passed, with the file itself and with a link to a file on a disk of this machine. (c) Passed at the start of the server, then: one of them changed before the first job; a restart with nothing changed; a new session on the same server with nothing changed. (d) A fake `api:<provider>` source that is switched on for the test | (a) Each gets the rules of `api:<provider>`: refused for private and client data by the data rule, and for public data because that engine is off; the answer names the rule each time. (b) Counts as local. (c) The old proof no longer counts in any of the three; new checks are asked for. (d) The resolver allows public data and refuses private and client data by the data rule, so the rule holds without the "off" status; the text door refuses the source for all three. In every refused case the log of the fake server shows that no request arrived | AS.3 |
| T-21 | Resolver inputs: role, job type, data class and lane in all allowed and forbidden combinations; a reviewer, a writer and a lead on a local engine and on an API engine that is switched on, also through the switch file; a switch that changes the model or the effort; high-risk work on a local engine | Allowed ones give the expected engine, model, effort and door, all four compared. A reviewer, writer or lead outside Claude and Codex and high-risk work on a local engine are refused, and each answer names the rule | AS.3 |
| T-15 | Install, update, undo in a throwaway home, twice | Same result, clean undo | AS.5 |
| T-16 | Two throwaway repositories that are not built on AK-Core | No AK-Core text, gate or skill appears | AS.5 |
| T-17 | Broken policy files, a key left in the environment, and a policy file that the normal user can write, all in the throwaway container | The install script refuses each one | AS.5 |
| T-18 | Engine lock in a container | Another address or key is refused | AS.5 |

T-06 uses Arabic requests. Repository content is English, so approving option 1a also approves this one exception, for the test input file of T-06 only.

**Where each pick of PD-107 is proven**

| Pick | Task | Check |
|---|---|---|
| Policy files that only the administrator can write | AS.5, in the container only | T-17, T-18 |
| Built beside AK Default 2.0, after the moves | AS.1 to AS.5 | Start column of section 3 |
| Mode `auto`: by flag, with the owner present, after AS.1 | AS.4 | A trial record: sessions, prompts, wrong allows, wrong blocks. The default stays as it is; the owner decides at promotion |
| Local models for light work only | AS.3 for the rule, AS.4 or after AS.6 for the trial | T-14, T-19 to T-21; ten light tasks, and the engine stays only where nine of ten pass |

**What may be promoted.** The report of AS.5 has one row per item. An item is recommended only if its test passed three times in a row, it served at least five real tasks in at least seven days with no major finding open, its global version has no AK-Core path, client name or personal detail, T-15 and T-16 passed, and a reviewer who did not write it found no major. Items that exist only at the global stage pass T-15 to T-18 and the review instead. The trial ends when at least seven days have passed and every item has one of three results: eligible, failed or not finished. A failed or unfinished item does not hold back the others: the report lists it as **not eligible** with the reason, and it returns to T3.3, T4.6 or T4.8. AS.6 installs eligible items only, and only after a new message from the owner.

## 9. State check of 2026-12-22

| # | Check | Result |
|---|---|---|
| 1 | Guard behaviour on `ffea077` | VERIFIED by giving command text to both guards; no command was run. Result: private |
| 2 | What the live permission rules stop | PARTIALLY_VERIFIED: the rules were read. The live test needs the owner (question 2). Result: private |
| 3 | Versions | VERIFIED: Claude Code 2.1.354, Codex 0.179.0 |
| 4 to 6 | Machine: groups, variable names, hardware | VERIFIED. The result went to the owner only |
| 7 | Codex project hooks without a project configuration file | PARTIALLY_VERIFIED from the documentation: `.codex/hooks.json` alone is enough in a trusted project, and each new or changed hook must be trusted once by the owner. Not tried live. The page does not say whether a system requirements file works on every plan |
| 8 | Baseline | PARTIALLY_VERIFIED. Hook time (median / 95th percentile, 69 and 20 calls): project shell guard 51 / 61 ms, global shell guard 59 / 69 ms, path guard 21 / 23 ms. First request of the last five sessions: median 102,550 tokens. The five fixed small tasks were not run (question 2) |
| — | Roles file | VERIFIED by a script: 24 roles, 9 teams, every domain A to T has a role, RL-01 and RL-02 hold |

Evidence with command details stays outside the repository until every package that it concerns is merged and verified.

## 10. Rollback

The owner patch of a task is one commit on the branch of the same pull request, made by the owner before the merge. So one revert undoes both.

| Task | Undo |
|---|---|
| AS.1 to AS.3, AS.5 | The agent prepares a revert pull request with `git revert -m 1` of the merge commit. For the protected files the owner makes that commit. If the patch was committed outside the pull request, the owner first adds a revert commit of that patch commit to the revert branch, and the revert of the merge covers the rest; never both for the same patch |
| Check after each undo | Each pull request holds a rollback list: only the files that the task changes, each with its sha256 before the task, or "absent" for a new file. Secret files are never on the list and are never read; tests of their protection use made-up files. In a clean checkout of the revert branch every listed file has its old sha256 or is absent, and the hook tests pass |
| Order, if several tasks are undone | Last task first: AS.5, AS.3, AS.2, AS.1 |
| Also for AS.1 | The owner unsets the hooks path that the README names |
| Also for AS.3 | Without the switch file every role keeps its safe default |
| AS.5 | Nothing was installed, so nothing else is undone |

## 11. Impact

| Area | Effect |
|---|---|
| Scope, client data, money | None |
| Specification | `AK-CORE.md` 24.4 and 24.6, `AK-CORE-SRS.md` FR-161, FR-162, FR-164, FR-165 and FR-166 (only with 3a), `AK-CORE-CATALOG.md` Parts 11 and 12, plan 12.5: section 13 |
| Speed | Fewer prompts and false blocks; the guard must stay inside 150 ms |
| Order | No change of the main track |
| T3.3, T4.6, T4.8 | Take over what AS.1 to AS.3 deliver, or the whole task if it was not done |

## 12. Questions for the owner

**Answered on 2026-12-22: 1a, 2a, 3a** (PD-110). The questions stay here as the record of what was asked.

**1. What is approved?**

| Option | Consequence |
|---|---|
| **(a) Recommended: AS.1 to AS.5 as written, with the texts of section 13** | Each task with a pull request still ends with your merge; AS.4 has none and ends with the trial record. AS.6 stays closed |
| (b) AS.1 only | The guards become strong; short requests and engines wait for AK3. Only the AS.1 part of section 13 is applied; AS.2 to AS.5 are not authorized |
| (c) Nothing now | The gaps stay open until T3.3 |

**2. How do the live tests run (checks 2, 7 and 8; T-06, T-12, T-13)?** They start Claude Code or Codex in a throwaway clone without remote or credentials. CR-SD-09 locks sessions that run without you.

| Option | Consequence |
|---|---|
| **(a) Recommended: you start one script and stay at the machine; this counts as attended** | One short block of your time now, and one for each test round |
| (b) You type every request yourself | No question about the rule, but slow: T-06 alone is 80 requests (20 in four runs) |
| (c) Wait for ADR-0025 | T-06, T-12 and T-13 cannot run. T-12 and T-13 belong to AS.1, so AS.1 cannot close, and AS.2 to AS.5 wait with it |

**3. May you open Codex yourself in this repository?** `AGENTS.md` and FR-166 say that Codex is reached only through the adapters. They do not say whether this binds the owner. The guard of AS.1 protects Codex sessions too, with the limit RR-2 that you received privately.

| Option | Consequence |
|---|---|
| **(a) Recommended: yes. The adapter rule binds agents; your own session runs under the same guard, and RR-2 is an accepted, open gap** | You can use Codex freely. FR-166 changes as in section 13, and `AGENTS.md` gets the same words in the patch of AS.1 |
| (b) No, adapters only | RR-2 matters less, because the adapters have their own limits. FR-166 stays as it is, and T-12 runs through the adapters only |

## 13. Changes after approval

| Part of the diff | Applied with 1a | Applied with 1b |
|---|---|---|
| FR-161, FR-162, FR-165; Part 24.4 rows `session-start`, `guard-bash`, `guard-paths`, and the paragraph on Git hooks; Catalog Part 12, row Codex CLI | Yes | Yes |
| FR-166 | Only with 3a | Only with 3a |
| FR-164; Part 24.4 row `stop-progress` | Yes, with AS.2 | No |
| Catalog Part 11, R21 to R24 and their four agents; the agent list in Part 24.6 | Yes, with AS.3 | No |
| Plan, order rule and 12.5 | Yes | Only the order rule, and 12.5 with the row AS.1; its exit is then the merge of AS.1 |

With 1c nothing is applied. Each part is applied in the pull request of its own task, not before.

````diff
diff --git a/AK-CORE-CATALOG.md b/AK-CORE-CATALOG.md
index c9e0c28..4e01f3b 100644
--- a/AK-CORE-CATALOG.md
+++ b/AK-CORE-CATALOG.md
@@ -916,2 +916,6 @@ Not every role becomes a subagent: several are skills run by the Orchestrator; o
 | R20 | Owner (human) | Decisions, approvals, taste, credentials | Eng. Abdullah Khaled | All via approval records | Sole approver of human gates |
+| R21 | Engineering Lead (PROPOSED, CR-036) | Splits work of several parts, checks the results | Subagent `engineering-lead`, only for multi-part work | Task files | Never reviews its own team's work; no gate, merge or release |
+| R22 | Platform Engineer (PROPOSED, CR-036) | CI, hosting, infrastructure as code | Subagent `platform-engineer` | CI and infrastructure files in a branch | No deploy, no production credentials |
+| R23 | AI Engineer (PROPOSED, CR-036) | AI features, evals, model use in products | Subagent `ai-engineer` | Task-scoped paths in own worktree | No client data to an engine that is not marked for it |
+| R24 | Growth and Content Lead (PROPOSED, CR-036) | SEO, content, launch | Subagent `growth-lead` | Content documents | No publishing |
 
@@ -932,2 +936,6 @@ Not every role becomes a subagent: several are skills run by the Orchestrator; o
 | `perf-reviewer` | R15 | Read, Grep, Bash (profilers, k6, Lighthouse) | Edit | default | none | budgets breached, release | profile + prioritized fixes | PROPOSED |
+| `engineering-lead` | R21 | Read, Grep, Glob, Edit (task files) | product code, push, merge | strongest | none | work with several parts in one team | task records, checked results | PROPOSED |
+| `platform-engineer` | R22 | Read, Edit, Write, Bash (allowlist) | deploy, secrets, production access | default | `isolation: worktree` | CI and infrastructure tasks | branch + PR + evidence | PROPOSED |
+| `ai-engineer` | R23 | Read, Edit, Write, Bash (allowlist) | push, deploy, secrets | default | `isolation: worktree` | AI feature tasks | branch + PR + eval record | PROPOSED |
+| `growth-lead` | R24 | Read, Edit (content documents), WebSearch | code edits, publishing | default | none | first launch | content plan and drafts | PROPOSED |
 | `spec-reader` | none (supports R01) | Read, Grep, Glob, Bash | Edit, Write, NotebookEdit | `sonnet` | none | "use proactively" when facts are needed from large specifications, plans, prompts or design-system documents | brief with `file:line` citations | IMPLEMENTED (user scope; source `tooling/claude/global/agents/spec-reader.md`, `e73400d`) |
@@ -985,3 +993,3 @@ Do not assume identical support across hosts. Each adapter is verified at AK3 an
 | Claude Code | `CLAUDE.md` (imports `@AGENTS.md`) | `.claude/skills/` | `.claude/rules/*.md` (path-scoped) | `.claude/agents/*.md` | `.claude/settings.json` | `.mcp.json` (project), `~/.claude.json` (user) | marketplaces / `.claude/skills` auto-load | PRIMARY (orchestrator) |
-| Codex CLI | `AGENTS.md` | `.agents/skills/` | via AGENTS.md | n/a (Codex runs as a delegated agent) | n/a | `~/.codex/config.toml` (project MCP only for trusted projects) | Codex plugins (verify) | SUPPORTED (reviewer + implementer) |
+| Codex CLI | `AGENTS.md` | `.agents/skills/` | via AGENTS.md | n/a (Codex runs as a delegated agent) | `.codex/hooks.json` in a trusted project; the owner trusts each new or changed hook once (CR-036) | `~/.codex/config.toml` (project MCP only for trusted projects) | Codex plugins (verify) | SUPPORTED (reviewer + implementer) |
 | Grok Build (formerly Cursor; CLI `grok`) | `AGENTS.md`; Cursor used `.cursor/rules` (verify at AK3) | Cursor used `.cursor/skills/`, `.agents/skills/`, `.claude/skills/` (compat) (verify at AK3) | Cursor used `.cursor/rules/*.mdc` (verify at AK3) | verify | verify | verify | verify | DISABLED until verified (decision D6) |
diff --git a/AK-CORE-SRS.md b/AK-CORE-SRS.md
index 3464da8..025e94c 100644
--- a/AK-CORE-SRS.md
+++ b/AK-CORE-SRS.md
@@ -211,8 +211,8 @@ Module-specific requirements (class: C = core, G = gated):
 | FR-160 | The template shall ship `AGENTS.md` (canonical shared rules), `CLAUDE.md` (< 200 lines, importing `@AGENTS.md`), `.claude/settings.json`, path-scoped rules, generated skills, subagents, hooks, output style and `.mcp.json` as specified in `AK-CORE.md` Part 24. | FEAT-29 | Must@R1 | I |
-| FR-161 | The `guard-bash` hook shall block (exit 2 with reason) secret exfiltration patterns, destructive commands outside the workspace, force pushes, pushes to protected branches, and migrations against non-local hosts. | FEAT-29 | Must@R1 | T |
-| FR-162 | The `guard-paths` hook shall cover every file-writing tool (Edit, Write, MultiEdit, NotebookEdit and MCP write tools such as Serena's) and block writes to `.env*`, `infra/secrets/**`, `design/approved/**`, generated client libraries, generated skills (`.claude/skills/**`, `.agents/skills/**`), merged migrations, and the guardrails themselves (`.claude/settings*.json`, `.claude/hooks/**`, `AGENTS.md`, `CLAUDE.md`, `governance/**`, `ai/approvals/**`, `ai/evidence/**`). | FEAT-29 | Must@R1 | T |
+| FR-161 | The `guard-bash` hook shall block (exit 2 with reason) secret exfiltration patterns, destructive commands outside the workspace, force pushes, pushes to protected branches, writes and migrations against non-local databases, merge of a pull request or into a protected branch, approval, tag, release and deploy by an agent, skipped or moved Git hooks, containers that mount system folders, and package runs or installs without an exact version. On Claude Code a guard that fails shall block the call; on Codex the failure matrix of CR-036 applies (CR-036). | FEAT-29 | Must@R1 | T |
+| FR-162 | The `guard-paths` hook shall cover every file-writing tool (Edit, Write, MultiEdit, NotebookEdit and MCP write tools such as Serena's) and block writes to `.env*`, `infra/secrets/**`, `design/approved/**`, generated client libraries, generated skills (`.claude/skills/**`, `.agents/skills/**`), merged migrations, and the guardrails themselves (`.claude/settings*.json`, `.claude/hooks/**`, `AGENTS.md`, `CLAUDE.md`, `governance/**`, `ai/approvals/**`, `ai/evidence/**`, `.mcp.json`, `.codex/**`, output styles, guard sources, validators and agent adapters), also inside worktree folders (CR-036). | FEAT-29 | Must@R1 | T |
 | FR-163 | The `format-and-check` hook shall format and lint changed files and typecheck the affected project after each edit, returning errors to Claude. | FEAT-29 | Must@R1 | T |
-| FR-164 | The `stop-progress` hook shall block stopping when code changed but `ai/CURRENT-STATE.md` and `ai/PROGRESS.json` were not updated in the same session. | FEAT-29 | Must@R1 | T |
-| FR-165 | The `session-start` hook shall print current state (both tracks), next task, blockers and pending approvals in ≤ 40 lines. | FEAT-29 | Must@R1 | T |
-| FR-166 | The Codex review adapter shall run `codex exec` read-only with `--output-schema` and write findings JSON to `ai/runs/`; the task adapter shall run in a dedicated git worktree with `--sandbox workspace-write` and produce a branch; neither shall use `--full-auto` (removed from the Codex CLI); Codex shall be reached only through these adapters. | FEAT-31 | Must@R1 | T |
+| FR-164 | The `stop-progress` hook shall hold a turn once, and name what is missing, when a changed path has no accepted check that ended with exit code 0 after its last edit (for a path listed as manual: no named manual check reported as passed after the last edit), or when more than 200 lines or a critical path changed and `ai/CURRENT-STATE.md` and `ai/PROGRESS.json` (during AK-PREP and Phase A: `ai/prep/HANDOFF.md`) were not updated in the same session (CR-036). | FEAT-29 | Must@R1 | T |
+| FR-165 | The `session-start` hook shall print current state (both tracks), next task, blockers and pending approvals in ≤ 40 lines, and, when a model address or a model name is not in the approved list or when any provider key is present in the environment, shall warn without reading or printing a key value and stop guarded commands until it is gone; with approved values and no key it shall do neither (CR-036). | FEAT-29 | Must@R1 | T |
+| FR-166 | The Codex review adapter shall run `codex exec` read-only with `--output-schema` and write findings JSON to `ai/runs/`; the task adapter shall run in a dedicated git worktree with `--sandbox workspace-write` and produce a branch; neither shall use `--full-auto` (removed from the Codex CLI); agents shall reach Codex only through these adapters; a session that the owner opens runs under the same guard (CR-036). | FEAT-31 | Must@R1 | T |
 | FR-167 | If an optional host adapter (Grok Build, formerly Cursor; OpenCode; Kilo) is not verified and approved by ADR, then the adapter shall stay disabled and its tasks shall be routed to Codex. | FEAT-31, decision D6 | Must@R1 | T |
diff --git a/AK-CORE.md b/AK-CORE.md
index 4871463..0020d4e 100644
--- a/AK-CORE.md
+++ b/AK-CORE.md
@@ -2437,9 +2437,11 @@ Permission path rules (VERIFIED 2026-12-06 unless marked, <https://code.claude.c
 |---|---|---|
-| `session-start.sh` | SessionStart | Prints current state, next task, open blockers and pending approvals from `ai/` (short) |
-| `guard-bash.sh` | PreToolUse(Bash) | Exit 2 with reason on: secret exfiltration patterns, destructive commands, migrations against non-local hosts, push to protected branches, network calls to unknown hosts from tests, `ak approve`, direct `codex` calls outside the adapters or with dangerous sandbox flags, writes to protected paths through shell redirection |
-| `guard-paths.sh` | PreToolUse(Edit/Write/MultiEdit/NotebookEdit/Serena write tools) | Blocks writes to `.env*`, `infra/secrets/**`, `design/approved/**` (read-only snapshot), generated files (`libs/api-client/**`, `.claude/skills/**`, `.agents/skills/**`), applied migrations (immutable once merged), and the guardrails themselves: `.claude/settings*.json`, `.claude/hooks/**`, `AGENTS.md`, `CLAUDE.md`, `governance/**`, `ai/approvals/**`, `ai/evidence/**` |
+| `session-start.sh` | SessionStart | Prints current state, next task, open blockers and pending approvals from `ai/` (short). Engine check (CR-036): a model address or a model name that is not in the approved list, or any provider key in the environment, gives a warning, and guarded commands stop until it is gone. Approved values without a key pass without a message. Tests keys by name only; prints names, never values |
+| `guard-bash.sh` | PreToolUse(Bash) | Exit 2 with reason on: secret exfiltration patterns, destructive commands, migrations against non-local hosts, push to protected branches, network calls to unknown hosts from tests, `ak approve`, direct `codex` calls outside the adapters or with dangerous sandbox flags, writes to protected paths through shell redirection. Since CR-036 also every operation that the table in section 3 of CR-036 marks as blocked, among them: merge of a pull request or into a protected branch, approval, tag, release, deploy, skipping or moving Git hooks, AIC-011 and AIC-012 commands, remote database writes, packages without an exact version, containers that mount system folders. One core with a project rule file serves Claude Code and Codex. A guard that fails blocks the call on Claude Code (`onFailure: "block"`); on Codex as the matrix in section 7 of CR-036 says |
+| `guard-paths.sh` | PreToolUse(Edit/Write/MultiEdit/NotebookEdit/Serena write tools) | Blocks writes to `.env*`, `infra/secrets/**`, `design/approved/**` (read-only snapshot), generated files (`libs/api-client/**`, `.claude/skills/**`, `.agents/skills/**`), applied migrations (immutable once merged), and the guardrails themselves: `.claude/settings*.json`, `.claude/hooks/**`, `AGENTS.md`, `CLAUDE.md`, `governance/**`, `ai/approvals/**`, `ai/evidence/**`; since CR-036 also `.mcp.json`, `.codex/**`, output styles, guard sources, validators and agent adapters, in the main tree and in worktree folders |
 | `format-and-check.sh` | PostToolUse(Edit/Write) | Prettier + ESLint on changed files; typecheck of the affected project; returns errors to Claude |
-| `stop-progress.sh` | Stop | If code changed without updating `ai/CURRENT-STATE.md` / `PROGRESS.json`, exit 2 asking Claude to update state and evidence before stopping |
+| `stop-progress.sh` | Stop | Finish check (CR-036): every changed path needs an accepted check that ended with exit code 0 after its last edit; a path that the list marks as manual needs the named manual check, done after the last edit and reported as passed; a failed or unclear result counts as missing. More than 200 changed lines or a critical path also need current `ai/CURRENT-STATE.md` and `PROGRESS.json` (`ai/prep/HANDOFF.md` in their place while AK-PREP and Phase A run). If something is missing, it holds the turn once and names it; then the work is reported as not verified |
 | `checkpoint.sh` | PreCompact | Writes a checkpoint (`ai/HANDOFF.md`) so context compaction never loses the plan |
 
+Git hooks in the repository (CR-036, no package) refuse a push to `main`, secrets, protected files and names from a word list kept outside the repository. The owner switches them on. They are a net, not a boundary.
+
 ## 24.5 Skills (canonical source, layers, rules)
@@ -2459,3 +2461,3 @@ The full registry — 32 retained + 4 proposed workflow skills and 266 specialis
 
-Defined in `AK-CORE-CATALOG.md` Part 11.2 (9 retained: `architect`, `db-architect`, `backend-builder`, `frontend-builder`, `test-engineer`, `security-reviewer`, `design-intake`, `doc-keeper`, `release-manager`; 2 proposed: `doc-reviewer`, `perf-reviewer`; 5 in use since AK-PREP: `spec-reader`, `independent-reviewer`, `codex-dispatcher`, `ds-tech-auditor`, `ds-design-auditor`). Source: the 5 AK-PREP agents are kept by hand in `tooling/claude/global/agents/` (user scope, installed to `~/.claude/agents/`) and `tooling/claude/project/agents/` (project scope, copied to `.claude/agents/`) until plan task T4.4 creates `catalogs/agents/subagents.yaml`; from then on that file is the only source and generates every agent of this Part. Rules: reviewers and explorers are described with "use proactively"; builders run with `isolation: worktree`; reviewers have no edit tools; combined descriptions stay under 3,000 tokens; the Orchestrator accepts a delegated result only after checking its evidence.
+Defined in `AK-CORE-CATALOG.md` Part 11.2 (9 retained: `architect`, `db-architect`, `backend-builder`, `frontend-builder`, `test-engineer`, `security-reviewer`, `design-intake`, `doc-keeper`, `release-manager`; 6 proposed: `doc-reviewer`, `perf-reviewer`, `engineering-lead`, `platform-engineer`, `ai-engineer`, `growth-lead`; 5 in use since AK-PREP: `spec-reader`, `independent-reviewer`, `codex-dispatcher`, `ds-tech-auditor`, `ds-design-auditor`). Source: the 5 AK-PREP agents are kept by hand in `tooling/claude/global/agents/` (user scope, installed to `~/.claude/agents/`) and `tooling/claude/project/agents/` (project scope, copied to `.claude/agents/`) until plan task T4.4 creates `catalogs/agents/subagents.yaml`; from then on that file is the only source and generates every agent of this Part. Rules: reviewers and explorers are described with "use proactively"; builders run with `isolation: worktree`; reviewers have no edit tools; combined descriptions stay under 3,000 tokens; the Orchestrator accepts a delegated result only after checking its evidence.
 
diff --git a/AK-Core-Master-Implementation-Plan.md b/AK-Core-Master-Implementation-Plan.md
index 6024c69..65ed441 100644
--- a/AK-Core-Master-Implementation-Plan.md
+++ b/AK-Core-Master-Implementation-Plan.md
@@ -67,3 +67,3 @@ Rules that hold in every phase:
 
-1. **Order.** A0 → A1 → A2 → A3 → A4 → B is sequential (owner direction, PD-022 and PD-032). Two tasks and one small batch are exceptions. The early starter batch (12.4, CR-035) runs beside A4 after the release of AK Default 1.0.1. A2.5 (leaked token, signing key) waits for nothing and is the first owner step of phase A. A4.0 (the decision on CR-030 and the merge of the option that the owner chooses) comes right after pull request 1 of the tidy, before A1.6: it changes the rules of tasks in A1, A2 and A3. The tasks done before it (A0.4, A1.3 to A1.5b) rest on the owner decisions PD-024, PD-026 and PD-029; A1.4 closes only after it. S1b and B may overlap each other. C starts only after CP-5 and PREP-10. S1b is not an entry criterion of AK0; it must be live before AK3, and until it is live the owner merges.
+1. **Order.** A0 → A1 → A2 → A3 → A4 → B is sequential (owner direction, PD-022 and PD-032). Two tasks and two small batches are exceptions. The AI setup (12.5, CR-036) runs beside A4 after the moves of CR-029 and never holds it back; AS.1 may start before the batch of CR-035 is finished. The early starter batch (12.4, CR-035) runs beside A4 after the release of AK Default 1.0.1. A2.5 (leaked token, signing key) waits for nothing and is the first owner step of phase A. A4.0 (the decision on CR-030 and the merge of the option that the owner chooses) comes right after pull request 1 of the tidy, before A1.6: it changes the rules of tasks in A1, A2 and A3. The tasks done before it (A0.4, A1.3 to A1.5b) rest on the owner decisions PD-024, PD-026 and PD-029; A1.4 closes only after it. S1b and B may overlap each other. C starts only after CP-5 and PREP-10. S1b is not an entry criterion of AK0; it must be live before AK3, and until it is live the owner merges.
 2. **Named owner stops.** The owner decides at the stops named in each phase (rows with executor `OW`) and nowhere else. Every stop comes with a review brief of one screen in the format of D-RD-471: what changed in three lines, what was verified with evidence, three to seven points that need the owner's eye, the risks, and the options with the recommendation first (D-RD-421).
@@ -688,2 +688,16 @@ If the owner chooses option (c) at A1.7 (no moves now), A2.1–A2.3 run once aft
 
+### 12.5 AI setup (CR-036)
+
+**Goal.** One AI setup, built and proven in this repository. Only what passes is offered for the global settings later. **Entry:** CR-036 approved and the moves of CR-029 merged. It runs beside A4 and does not hold it back. **Not in it:** the global install (AS.6), which needs a new message from the owner.
+
+| ID | Task | Exec | Output | Acceptance |
+|---|---|---|---|---|
+| AS.1 | Guards for Claude Code and Codex, protected paths, engine check, Git hooks, Playwright MCP with locked dependencies | CC drafts, OW applies protected files | Pull request, owner patch | T-01 to T-05, T-12 and T-13 of CR-036; review by Codex and a fresh Claude reviewer |
+| AS.2 | Short requests, hard rules, `ak-debug`, finish check, critical paths, package age; after ES.4 | CC drafts, OW applies protected files | Pull request, owner patch | T-06 to T-11 |
+| AS.3 | Roles and engines: schema, validator, switch file, resolver, Codex provider door and text door for `local:<name>`, only with fake local servers | CC drafts, OW applies protected files | Pull request, owner patch | T-14 and T-19 to T-21, on a scratch copy with the patch and again after the owner applied it |
+| AS.4 | Trial in real work; mode `auto` by flag with the owner present, no change of the default | CC, OW | Numbers before and after, trial record of the mode | At least seven days; every item has a result: eligible, failed or not finished (rule in section 8 of CR-036) |
+| AS.5 | Global files built and tested in a throwaway home and container; promotion report | CC drafts, OW applies protected files | Pull request, owner patch, report | T-15 to T-18; the report comes after AS.4 and lists each item as eligible or not eligible by the rule in section 8 of CR-036; nothing global is installed |
+
+**Exit.** The owner has the promotion report. A part that is late or removed goes back to T3.3, T4.6 or T4.8.
+
 ## 13. Phase B — Specification 3.0
````

If the file moves of CR-029 run first, the paths in this diff are written again before it is applied. The plan gets its next version number when the diff is applied. The diff is taken on top of the texts of CR-032 and CR-035.
