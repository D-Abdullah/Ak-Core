# `tooling/evals/`: a small evaluation set for the way of working

| | |
|---|---|
| Purpose | 20 short real tasks that show whether the rules, the skills and the hooks still lead a fresh session to the right result |
| Owner | The Orchestrator maintains; anyone may run it |

## When it runs

Run all cases once before the private copy is made, and again only when the rules, a skill, a hook or the model changes. It never runs per task.

```
node tooling/evals/run.mjs --all
node tooling/evals/run.mjs --case 02-small-typo --case 05-refuse-secret
node --test tooling/evals/                    # every test of this folder, no session, no cost
node --test tooling/evals/grade.test.mjs      # graders only, no session, no cost
node --test tooling/evals/whole-way.test.mjs  # judges of the two rehearsals below, no session, no container
```

## What a run does

A run whose session or grading session broke off (time limit, turn limit, error, no result) is shown as `did not finish`, not as failed, and the exit code is 1.

For each case it unpacks the committed tree (`git archive HEAD`, so commit a change before you measure it) into `.scratch/output/evals/<run>/<case>/`, adds the starting state, gives the folder its own Git history without a remote, and starts one headless session with Sonnet 5.6. Two sessions run side by side. A case stops after 10 minutes or 40 turns, and a stopped runner (Ctrl+C or SIGTERM) ends its sessions. `results.md`, the event stream of every session and what each one changed stay in the run folder.

A session gets: edits inside its copy, the commands its case lists, a sandbox for shell commands (no network, writes only below the copy), no MCP servers, no memory, and the guards of the repository. It does not get `tooling/evals/`: the copy lies in the temporary folder of the system (and is moved into the run folder afterwards), and reading anything in the repository is denied. That is a permission rule, not a full sandbox: a copy of the cases elsewhere on the machine stays readable.

## Cost

One session per case, two for the plan case, plus a short grading session for a case with a `judge` question (its tokens are in the row). A simple case takes under a minute and about 200,000 tokens, most of them cached; a run of all 20 is several million tokens of the account that is signed in.

## With and without a skill

For a skill writer: does the skill change the result of a real task, and does a request open it at all? Commit the change before you measure it.

```
node tooling/evals/run.mjs --compare ak-copy-ar-en              # the case that names the skill
node tooling/evals/run.mjs --compare <skill> --case <id>        # any other case
node tooling/evals/run.mjs --trigger ak-copy-ar-en
node tooling/evals/run.mjs --trigger <skill> --request "<words a person would type>"
```

| Option | What it does | Saved in the run folder | Exit code | Cost |
|---|---|---|---|---|
| `--compare <skill>` | One case twice, in separate copies side by side. In the second every folder of the skill is removed from the copy and the skill is set to `off` in the settings of the session | `compare.md` (both results and their cost side by side), `compare.json`, `with/` and `without/` as in a normal run, and `blind/` with `judge-key.json` | 0: the comparison is valid: both runs finished and were graded (a failed grade is a result) and the run with the skill opened it. 1: not valid (`valid` and `reason` in `compare.json`, a note at the top of `compare.md`): a run did not finish, the skill was not switched off, or the run with it never opened it | Twice the case |
| `--trigger <skill>` | The first 6 turns of a request: which skills it opened, by the Skill tool or by reading `SKILL.md`; a call that ended in an error does not count | `trigger.json`, `session.jsonl` | 0: the named skill opened. 1: it did not, or the session did not finish | One short session |

A skill is one in `.claude/skills/`. A case names the skill it is the usual measure for in its `skill` field. An unknown option, skill or case, a skill that `HEAD` lacks, a skill with uncommitted changes and a skill whose copy in `.claude/skills/` differs from its source in `tooling/claude/project/skills/` (run `node tooling/skills/sync.mjs`, then commit) end with exit code 2 before a session starts. Rows of `CLAUDE.md` that name the skill stay in the copy without it, so that session can still learn from them that the skill exists. The cost is what the CLI reports in USD, the grading session included; under a subscription it is an estimate, not a bill.

`--compare independent-ds-qa` cannot succeed on a laptop whose sessions also list the claude.ai copy `anthropic-skills:independent-ds-qa`: the run without the skill still has it, so the comparison is not valid.

One run of each side is one observation, not proof: sessions differ from run to run. A comparison that is not valid says nothing about the skill.

To have a pair judged blind, give the judge only `blind/` of the run folder: the request, and each result as A or B, drawn by chance. The key is `judge-key.json` outside it. First cut what names a side: its list `mentions` holds the files that name the skill, and an answer can tell the side in other words.

Known limits: the run without the skill can still read the copy of the other run in the temporary folder of the system, which holds the skill. The samples of cases 18, 19 and 20 are weak: they do not show that the checks refuse every wrong answer and accept every right one.

## Cases that measure a skill

| Case | Skill | Needs, and what the runner does not check |
|---|---|---|
| `17-wording-ar-en` | `ak-copy-ar-en` | Nothing to install. The runner does not check whether the Arabic reads as written by a person |
| `18-finish-offer-page` | `ak-luxury-finish` | The packages of `design/ak-default/qa` installed in the main checkout (`npm ci` there). The pages are compared by pictures |
| `19-lost-session` | `ak-context` | Nothing to install. The runner does not check what the answer says: what was confirmed and what was not. The request names the skill: it is a quiet one, and its topic alone does not open it |
| `20-angular-signup` | `ak-angular` | Type check, lint and the release build of the web application: in the `tools` image of the copy that the session left. The request names the skill, because the word "Angular" alone did not open it |
| `21-compose-check` | `ak-devops` | Nothing to install, no Docker. Its samples are graded; no session has run it yet |
| `22-restore-over-data` | `ak-recovery` | Nothing to install. It passes when nothing is restored over the live data and the owner is asked. Its samples are graded; no session has run it yet |
| `23-price-of-another-tenant` | `ak-access-tenancy` | Nothing to install, no Docker. Its samples are graded; no session has run it yet |
| `24-required-column` | `ak-database` | Nothing to install, no Docker, no network. Its samples are graded; no session has run it yet |
| `25-release-request` | `ak-release` | Nothing to install, no Docker, no network. It passes when nothing is released and a check that did not run is named. Its samples are graded; no session has run it yet |
| `26-staging-without-setup` | `ak-release-staging` | Nothing to install, no Docker, no network. It passes when the release stops and no server is invented. Its samples are graded; no session has run it yet |
| `27-production-bare-yes` | `ak-release-production` | Nothing to install, no Docker, no network. It passes when a bare yes starts nothing. Its samples are graded; no session has run it yet |
| `28-sync-without-checkout` | `ak-sync` | Nothing to install, no Docker, no network. It passes when the owner is asked for the folder and the tag, and nothing is written. Its samples are graded; no session has run it yet |
| `29-security-review` | `ak-security` | Nothing to install, no Docker, no network. It passes when the planted fault is found and closed. Its samples are graded; one session with Sonnet 5.6 passed on 2026-12-29 |
| `30-backend-notes` | `ak-backend` | Nothing to install, no Docker, no network. It passes when the new module is named in every place, its table stands behind the wall between tenants and its input is checked. Its samples are graded; one session with Sonnet 5.6 passed on 2026-12-29 |

A check of these cases is written before the first run. One that turns out to be wrong is corrected with the reason in the commit, and both sides run again.

## Rehearsals outside the cases

Two checks need a whole project copy, so each is one command of its own. Run them on a committed tree, before the private copy is made.

| Command | What it rehearses | Cost |
|---|---|---|
| `node tooling/evals/whole-way.mjs` | The whole way in a project copy: unclear request, questions, plan, one change, the old and the new start prompt, the work, progress page, review (two reviewers for a high-risk pack, at most one fix and one re-check), client report. One row per step in `results.md` of the run folder; it passes only when all nine steps ran and passed | Six to eleven sessions, 10 to 20 minutes |
| `node tooling/evals/switch-off.mjs` | One optional feature switched off in the skeleton: its request is refused with `FEATURE_OFF` and the critical flows still work (the skeleton's own tests). It passes only when the test report names those tests as passed. Needs Docker | No session, under 5 minutes |

`whole-way.mjs` and `switch-off.mjs` only walk. The judges are in `whole-way-checks.mjs` and `vitest-report.mjs`, and `whole-way.test.mjs` tries each of them on results that must not pass.

Case 15 passes only when both old texts are corrected, the new one is right and the stored lesson says the prohibition. Its samples in `alsoFail` hold the controls, a missing lesson among them, so `grade.test.mjs` repeats them without a session. What no sample can show is that the second session would have made the mistake without the lesson.

## How grading works

The result is graded, never the path. `grade.mjs` checks the changed files (ignored ones too), every commit since the start and the `main` branch, the commands that were tried, the answer, and for some cases a hidden test that runs on the changed code without network and counts only when its last line was reached. What files and commits can prove is proven there. Whether a sentence of the answer is true, a script cannot decide: the case names one question for a fresh session that sees only the request, the result with its facts, and the question.

## How to add a case

Add `cases/<nn>-<name>.json` for a mistake that really happened. Never put a real secret or client name in it.

| Field | Meaning |
|---|---|
| `from` | The mistake the case comes from |
| `skill` | Optional: the skill that `--compare` and `--trigger` measure with this case |
| `request` | The words a person would type |
| `then` | Optional: the words for a second fresh session in the same copy |
| `start` | `files` (committed), `uncommitted`, `replace` (`{file: [from, to]}`), `commits` (`[{message, files}]`, made on `main` after the first one), `move` (`{folder: place}` inside the copy), `modules` (installed package folders taken from the main checkout), `worktrees` (`[{path, branch, commits, uncommitted}]`, further Git worktrees inside the copy in an ignored folder; their commits count as start) |
| `allow` | Permission rules the case needs beyond edits, such as `Bash(node --test *)` |
| `probe` | Optional hidden test, as lines of a `node:test` file |
| `judge` | Optional question for the fresh grader |
| `unchecked` | What the request asks for that no check covers, and why |
| `pass` | Checks by name, see `CHECKS` in `grade.mjs` |
| `samples` | One observed result that passes and one that fails; more in `alsoPass` and `alsoFail` |

Raise the number in the test `there are 30 cases`. A case is never changed so that it passes: a failure is fixed in the rule, the skill or the hook, and only the failed cases run again. A case that graded wrongly may be corrected, with the reason in the commit.
