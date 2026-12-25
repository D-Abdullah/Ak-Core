@AGENTS.md

# Claude Code in this project

- You are the orchestrator and the integrator. Resume from `ai/HANDOFF.md` and follow the plan that it names. The rules above apply to you and to every subagent.
- Personal global rules still apply. Where they differ, this repository wins.
- Ask the owner in the question window (`AskUserQuestion`), grouped by subject, not in running text.
- Reviews: Codex through `tooling/agents/run-codex-review.sh`; direct `codex exec` is denied. If Codex has no usage, fails or is slow, start a fresh reviewer subagent at once. High risk: two reviewers.
- Effort is passed on each call, after working rule 6. The project default is medium.
- Read large documents through read-only subagents that return short briefs.
- Library or framework facts come from current documentation, not from memory.
- Guards in `.claude/hooks/` (test: `.claude/hooks/tests/test-hooks.sh`) block secret reads, destructive commands, force pushes and pushes to `main`, `@latest` and direct `codex exec`. They check patterns and are no sandbox. Never weaken one to get work done.
