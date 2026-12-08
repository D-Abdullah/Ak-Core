# AK-PREP Handoff

Resume with the owner's AK-PREP prompt (`docs/handoffs/PROMPT-claude-code-AK-PREP.md`) in `~/projects/AK-Core`, branch `agent/claude/ak-prep`.

## Done

- PREP-00: preflight recorded, backups created and verified (EVIDENCE.md EV-PREP-00), branch created, ai/prep scaffold, rollback.sh written (not run).

- Owner-requested tooling/structure inventory: `ai/prep/TOOLING-INVENTORY.md` (commit 2bddeb7).

## In progress

- CP-2 APPROVED (PD-012): CR-001…CR-027 applied (7a2354f), all checks green (`evidence/cp2-apply.txt`).
- Guardrail self-protection ACTIVE (PD-003): AGENTS.md, CLAUDE.md, .claude/settings*.json, .claude/hooks/**, governance/**,
  .github/CODEOWNERS are blocked for agent edits (`evidence/self-protection-probe.txt`). Owner edits them, or an agent
  applies an owner-approved CR with the owner present.

## Next

- PREP-06: `tooling/agents/run-codex-review.sh`, `run-codex-task.sh`, `schemas/review-findings.schema.json`, README with
  verified flags; pass `-s read-only` and `-c approval_policy="never"` explicitly (review R-08); self-tests (a)–(d) into
  `ai/prep/evidence/codex-selftest/`; then Codex-review PREP-01…05 artifacts (CONFLICT-PREP-006).
- PREP-07: AK Default 1.0.0 (renumber, 00_Guide generator, QA, Codex + Claude review loop ≤ 5 rounds → CP-3 if needed).
- Owner: SSH signing commands (PD-010) before CP-4.

## Exact next command

`cd ~/projects/AK-Core && git switch agent/claude/ak-prep && cat ai/prep/HANDOFF.md`

## Open

- BLK-002 signing setup (owner, before CP-4).
