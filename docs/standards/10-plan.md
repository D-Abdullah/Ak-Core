# Working plan standard

Status `PROPOSED`, version 0.1.0. Common rules and the closing check: [README.md](README.md). The master plan of a project is [09-implementation-plan.md](09-implementation-plan.md); this standard is for every other plan.

## 1. What it is

One file that says what will be done and how each step is checked. One test for every plan: a junior developer, a senior or another agent who knows nothing of the talk can carry it out from the file alone.

- **Reader:** the owner for the first page, builders and agents for their task.
- **Where:** `.scratch/<person>/plans/<date>-<topic>.md` in a copied project; `.scratch/plans/` in AK-Core.
- **Questions first.** The plan is written when nothing important is open. The skill `ak-plan` says how to ask.

## 2. Size follows the work

| Size | For | Parts |
|---|---|---|
| no plan | a local fix | – |
| `small` | the same, when plan mode asks for one | Goal, Steps, Check |
| `normal` | one feature or change, about one page plus tasks | first page, Today, Tasks, Questions, Assumptions |
| `large` | large or high risk work | normal, plus Data and way back, Security, Errors and edge cases, Languages, Tests, After release, Terms |

A part of a large plan that does not apply says "Not needed:" and why.

## 3. Form

First lines: `# Plan: <title>` and `Version: <n> | Size: <size> | Date: <date>`. A filled example: `tooling/claude/project/skills/ak-plan/sample-plan.md`.

| Section | Must contain |
|---|---|
| Goal | Goal and result in plain words; the first line stands alone, the start prompt quotes it |
| Scope | What is in and what is out |
| Approach | The recommended way and why; the options refused |
| Risks | Each risk and what meets it |
| Your part | What the owner must decide or do |
| Phases | Numbered; each ends in something that runs and can be seen, and names its tasks. The last one brings the documents up to date and names them |
| Today | What exists, with real paths |
| Tasks | One `### T1 <title>` block per slice: `status`, `needs`, `by`, `files`, `purpose`, `steps`, `interfaces`, `check`, `done when`. Tasks whose needs are done run side by side |
| Questions | Table `ID \| Question \| Answer \| Decided`, or "No questions:" and why |
| Assumptions | Small technical choices that are easy to undo, each starting "Assumption:" |
| Log, Result | Added when there is something to say: decisions and surprises; the short result at the end |

Progress is the `status` lines of the tasks; `plan.mjs table` builds the table and the percentage from them. Whoever finishes a task sets its status at once.

## 4. Check

`node .claude/skills/ak-plan/plan.mjs check <plan.md>` refuses a missing or empty part, a section that stands twice, a question outside the table, a question without an answer, "TBD" and the like, a task with a missing line, a check without a command and a result, tasks that wait in a circle, and a last phase without documents. It cannot tell whether the plan is right.

## 5. Start prompt and version

`plan.mjs prompt <plan.md>` prints the block to paste into a new conversation. It carries the version and an id of the text. `plan.mjs verify` refuses the prompt after any change other than progress. A changed plan gets the next version and a new prompt. Pasting the prompt is the owner's approval of that version. The session that got the prompt from the owner writes it down first, as a line under `## Log` of the plan: `approved: version <n>, <id>, <date>, by the prompt of the owner`. The line does not change the id. The session that made the plan, or a subagent, never writes it.

A master plan draft has its own command: `from-draft.mjs <draft.md> --prompt` judges it without writing and prints one prompt that approves the draft and the `MASTER-PLAN` and leads to the first phase; its approval lines go into `docs/15-plan/DECISIONS.md` on the branch of the plan.

## 6. Plan mode

**End planning without starting the work (terminal):** at the approval window press Esc (no "Yes", and not Shift+Tab there), press Shift+Tab until the bottom line says auto mode, type `/clear`, paste.

| Fact | Status |
|---|---|
| Esc rejects the plan and stays in plan mode; one Shift+Tab then showed auto mode and no file was made; `/clear` kept auto mode | PARTIALLY_VERIFIED: seen 2026-12-25, Claude Code 2.1.354, in an interactive terminal driven through `tmux`; no output was stored |
| At the approval window Shift+Tab approves the plan | From the documentation, not tried: <https://code.claude.com/docs/en/permission-modes>, 2026-12-25 |
| Which mode Shift+Tab reaches depends on the modes of the session, so read the bottom line | From the same page |
| The VS Code extension and the desktop app | Not tested |
| A `PreToolUse` hook on `ExitPlanMode` receives `tool_input.plan` and `tool_input.planFilePath`; exit code 2 refuses the plan and the agent reads the message | PARTIALLY_VERIFIED, same version: the two fields were captured (local notes, not in the repository); the refusal by exit code 2 was seen and not stored |

The hook command is `node .claude/skills/ak-plan/plan.mjs hook`. Until the project settings carry it, the skill runs the check itself.

## 7. Quality checklist

| Check | Question | Who |
|---|---|---|
| WP1 | Can the first task be started from the file alone? | Fresh reader |
| WP2 | Does the reader of the start prompt name the right first step? | Fresh reader |
| WP3 | Is every answer of the owner visible in a task or in the scope? | Reviewer |
| WP4 | Is nothing asked that the code or documents already say? | Reviewer |
