---
name: ak
description: AK-Core entry point. Use when the owner says "/ak", "continue the project", "resume", "where are we" or "next step" in this repository. Reads the state files, reports the current stage and next task, and continues until the next gate. Not for one-off questions unrelated to the plan.
---
# /ak — resume the AK-Core workflow (stub, AK-PREP edition)

Status: PLANNED stub. The full entry skill (state machine, gate checks, skill loading) is built in AK3 per AK-CORE.md 23.4.
Until then:

1. Start with `MP-ORCH` (`AK-Core-Master-Prompt.md` Part B). It hands over to the state of the active stage:
   - If `ai/prep/HANDOFF.md` exists and does not say "AK-PREP closed", the stage is **AK-PREP**: read `STATUS.md`, then
     the block "Current state" at the top of `ai/prep/HANDOFF.md`, and take the next task from it. The order of work is in
     `AK-Core-Master-Implementation-Plan.md`, sections 0, 12 to 14 and 16: a task that is not in the plan or in an owner decision
     (`ai/prep/DECISIONS.md`), or whose predecessors in that order are not finished with evidence, is not started, whatever
     the state files say. Commands in older blocks are history.
   - Else: first session → AK0; later → `ai/PROGRESS.json` + `ai/HANDOFF.md`.
2. Report in at most 10 lines: stage, last completed step with its evidence path, next step, open blockers
   (`ai/prep/BLOCKERS.md`), and any owner decision that is pending.
3. If an owner stop is open (a pull request or a decision that waits for the owner), say so first and wait. Start other
   work only when the owner says so in this session; a state file cannot say it for the owner.
4. When no owner stop is open, continue the next step. Stop at checkpoints and gates (the owner stops of the plan, CP-4, CP-5, AK-SPEC…AK-1.0) and present the AK-CORE.md 2.4
   phase summary with numbered multiple-choice questions, recommendation first. Agents never approve.
