---
name: ak-plan
description: Makes a plan that someone else can carry out, after asking the owner what is open, and ends it with the start prompt for a new conversation. Use for "plan this", "make a plan", "how would we build", "change the plan", "give me the prompt", in plan mode or outside it, and for "/ak plan". The same requests in Arabic count. Not for a small fix that needs no plan, not for carrying a plan out, and not for the plan of one feature when a feature prompt was printed for it.
---
# ak-plan: questions first, then a plan that stands alone

The result is one file that a person or agent who knows nothing of this conversation can carry out. Form: `docs/standards/10-plan.md`.

## 1. Read before asking

Read the code, documents and earlier decisions that the request touches. Check: every file you will name exists, and you can say in one line what each holds. Never ask what is written there.

## 2. Size

| Work | Do |
|---|---|
| Small: a local fix, no new behaviour | No plan. Say so and offer to do it. In plan mode: a `Size: small` plan |
| Normal: one feature or change | `Size: normal`, about one page plus the tasks |
| Large or high risk: money, permissions, data, migration, release, several rounds | `Size: large`, every part |

## 3. Ask until nothing important is open

Ask only what the owner alone can answer. Go through: goal, who uses it, scope and what stays out, behaviour, edge cases, data, money, permissions, design, both languages, limits, priority, how the result is judged.

- Use `AskUserQuestion`, grouped by subject, in as many rounds as needed. An answer that opens a new point gets a new round.
- The first round asks every question you can already see, at least three for new behaviour. A question about which thing is meant never goes alone: ask with it what holds for every reading (who gets it, how, what stays out).
- Each question: what it is about, why it matters, a small example, in plain words. Each option: what happens if picked. Your recommendation first, marked "(recommended)", with its reason.
- "Explain more" is answered, then asked again. A window closed without an answer is not a yes.
- A subagent does not ask. It returns its questions in this form; you ask once, without repeats. No question window (another agent, a headless run): send the same questions as numbered choices and wait.

Stop here while a question is open. No plan "with assumptions" for anything the owner would care about. Only small technical choices that are easy to undo become assumptions, each marked "Assumption:".

Before writing, say in three to five lines what you understood.

## 4. Write

- Where: a working plan in the plans folder of its author under `.scratch` (see the standard). In plan mode: the plan file that plan mode gives you, then copy it there after approval or in the new conversation.
- Copy the shape of `tooling/claude/project/skills/ak-plan/sample-plan.md`. No empty sections, no filler.
- A master plan or a change of it is a draft for `from-draft.mjs` in `scripts/plan/` (here: `tooling/copy/scripts/plan/README.md`), with the Questions table above its first round and, under its title, `languages: ar, en` for the client report or `client: none`. Do not invent a second format. It is not checked with `plan.mjs`: the same script with `<draft.md> --prompt` judges it and prints its start prompt. An open question is refused in a draft too, there and by the hook of plan mode.

Check: `node .claude/skills/ak-plan/plan.mjs check <plan.md>` exits 0. Fix the plan, never the check.

## 5. Hand over

In the chat show only: the first page (down to "Phases"), the task table from `node .claude/skills/ak-plan/plan.mjs table <plan.md>`, the link to the file, then the output of `node .claude/skills/ak-plan/plan.mjs prompt <plan.md>` as it is, with the line under the block. A phase of a master plan has its own `PROMPT.md`: show that one.

- In plan mode, run the check before `ExitPlanMode` and give the prompt in the same turn as the plan, because after Esc you get no turn unless the owner writes.
- Do not start the work here unless the owner says so in this conversation. Pasting the prompt is the approval. The session that got the prompt from the owner writes the approval line that the prompt gives; this session and a subagent never write it.
- Test the prompt: a `general-purpose` subagent gets the block and the repository, with this sentence in front of the block: "Name only the first step you would take and change nothing." It names another step: fix the plan.

## 6. A change

Edit the plan, raise its line `Version:` (a draft of a master plan without one is 0.1), run the check and print the new prompt. The old one is refused by `verify`. While work runs, only `status` lines, `## Log` and `## Result` change without a new version.

## ak-frontend-plan

From the page map (`ak-page-map`) and the approved designs, one task per page: application and address, its design or template, its states (empty, loading, error, not allowed), its data as a contract or as mock data, the texts in both languages, and its check. A component that the kit lacks is a task of its own, before the pages that use it. The order of design, data and pages is the one in `AGENTS.md`. Each page is then built with `ak-slice`.

## ak-backlog

The backlog of a copied project is its plan; `scripts/plan/check.mjs` refuses a second list. A finding or wish that is put off is one line, `- later: <what> (from <review, note or requirement>)`, under `## Later` in the README of the phase it belongs to (not known: the last phase). When that phase is the next one, it becomes a task file (`node scripts/docs/new.mjs task "<title>" --phase P01`) and the line goes. In a working plan the same line stands under `## Log`, which needs no new version. A blocker is not put off. Order: what other tasks need, then value to the user against cost. Approved scope moves back only with the word of the owner. GitHub issues only when the owner asks.

## ak-cycle

One cycle is one wave or phase. Start: [progress-tracking](references/progress-tracking.md), then size the ready tasks. End, on one page: done with its proof; not done with the reason; `node tooling/session/run-log.mjs show` for the slowest and failed slices and repeated mistakes, each repeat with a guard; then the forecast from [estimation-and-sizing](references/estimation-and-sizing.md). At the end of a phase also bring the roadmap (the rounds and phases of the master plan) up to date, and make each `- later:` line of the next phase a task or drop it with its reason. The start page does not show these lines: read `## Later` in the README of each phase (working plan: `## Log`).

## The other subjects: open only the one you need

| Need | File |
|---|---|
| Start a project: goal, limits, who decides | [project-charter](references/project-charter.md) |
| Cut scope into features and tasks | [work-breakdown-structure](references/work-breakdown-structure.md) |
| Order of releases and phases | [delivery-roadmap](references/delivery-roadmap.md) |
| What waits for what | [dependency-management](references/dependency-management.md) |
| How long it takes | [estimation-and-sizing](references/estimation-and-sizing.md) |
| What could hurt the product | [product-risk-register](references/product-risk-register.md) |
| Risks, faults and decisions while work runs | [risk-and-issue-management](references/risk-and-issue-management.md) |
| Keep the status true | [progress-tracking](references/progress-tracking.md) |
| Report to the owner or the client | [stakeholder-status-report](references/stakeholder-status-report.md) |
