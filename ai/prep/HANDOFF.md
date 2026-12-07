# AK-PREP Handoff

Resume with the owner's AK-PREP prompt (`PROMPT-claude-code-AK-PREP.md`) in `~/projects/AK-Core`, branch `agent/claude/ak-prep`.

## Done
- PREP-00: preflight recorded, backups created and verified (EVIDENCE.md EV-PREP-00), branch created, ai/prep scaffold, rollback.sh written (not run).

- Owner-requested tooling/structure inventory: `ai/prep/TOOLING-INVENTORY.md` (commit 2bddeb7).

## In progress
- **STOPPED at CP-1** (2026-12-07): waiting for the owner's decision on `ai/prep/CP-1.md` (6 numbered questions).
- PREP-01 IMPLEMENTED (re-review round 2 fixes committed c1e5388; a final review pass is still due before VERIFIED).
- PREP-02 DONE: briefs G01–G12, INVENTORY.md, inventory.json, REFERENCE-GRAPH.json, GAPS.md (40), CONFLICTS.md (9).
- PREP-03 DONE: MIGRATION-MAP.md (Option A = AK-CORE 3.1); CP-1 package independently reviewed (`reviews/CP-1-package-review.md`).
- Owner unreachable through the project thread since 2026-12-06T20:40Z ("project thread is not available").

## Next (after CP-1 approval)
- PREP-04 per MIGRATION-MAP §3 (order fixed). Then PREP-05 CRs CR-001…CR-022 for CP-2.
- PREP-06 note: adapter must pass `-s read-only` and `-c approval_policy="never"` (review R-08); Codex-review all PREP-01…05 artifacts once the adapter exists (CONFLICT-PREP-006).
- Owner items: Claude Design export before 2026-12-14 (GAP-001); signing, branch protection, CODEOWNERS (GAP-027); env alias remap + exported secrets (GAP-026); confirm DS folder rename (BLK-003).

## Exact next command
`cd ~/projects/AK-Core && git switch agent/claude/ak-prep && cat ai/prep/HANDOFF.md`

## Open
- BLK-002 signing setup (owner, before CP-4).
