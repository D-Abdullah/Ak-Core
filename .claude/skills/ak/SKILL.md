---
name: ak
description: AK-Core entry point. Use when the owner says "/ak", "continue the project", "resume", "where are we" or "next step" in this repository. Reads the state files, reports the current stage and next task, and continues until the next gate. Not for one-off questions unrelated to the plan.
---
# /ak — resume the AK-Core workflow (stub, AK-PREP edition)

Status: PLANNED stub. The full entry skill (state machine, gate checks, skill loading) is built in AK3 per AK-CORE.md 23.4.
Until then:

1. Determine the active stage:
   - If `ai/prep/HANDOFF.md` exists and does not say "AK-PREP closed", the stage is **AK-PREP**: follow the owner's
     AK-PREP prompt (`docs/handoffs/PROMPT-claude-code-AK-PREP.md`) from the phase named under "Next" in `ai/prep/HANDOFF.md`.
   - Else follow `MP-ORCH` (`AK-Core-Master-Prompt.md` Part B): first session → AK0; later → `ai/PROGRESS.json` + `ai/HANDOFF.md`.
2. Report in at most 10 lines: stage, last completed step with its evidence path, next step, open blockers
   (`ai/prep/BLOCKERS.md`), and any owner decision that is pending.
3. Continue the next step. Stop at checkpoints and gates (CP-1…CP-4, AK-SPEC…AK-1.0) and present the AK-CORE.md 2.4
   phase summary with numbered multiple-choice questions, recommendation first. Agents never approve.
