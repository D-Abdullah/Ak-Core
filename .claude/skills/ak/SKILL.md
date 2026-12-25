---
name: ak
description: AK-Core entry point. Use when the owner says "/ak", "continue the project", "resume", "where are we" or "next step" in this repository. Reads the state files, reports the current stage and next task, and continues until the next gate. Not for one-off questions unrelated to the plan.
---
# /ak — resume the AK-Core workflow (stub, AK-PREP edition)

Status: PLANNED stub. The full entry skill (state machine, gate checks, skill loading) is built in AK3 per AK-CORE.md 23.4.
Until then:

1. Read `ai/HANDOFF.md`, then the active plan that it names. Take every task whose needs are done, within working rule 7 of
   `AGENTS.md`. A task that is not in the plan or in an owner decision (`ai/prep/DECISIONS.md`) is not started. `ai/prep/HANDOFF.md` is history.
2. Report in five lines: stage, last result with its check, next tasks, blockers, owner decisions that wait.
3. Name every open owner stop first. Do not start a task that depends on it; continue with the tasks that do not.
4. Stop at checkpoints and gates (the owner stops of the plan, CP-4, CP-5, AK-SPEC…AK-1.0) and present the AK-CORE.md 2.4
   phase summary with numbered multiple-choice questions, recommendation first. Agents never approve.
