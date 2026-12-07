# AK-PREP Handoff

Resume with the owner's AK-PREP prompt (`PROMPT-claude-code-AK-PREP.md`) in `~/projects/AK-Core`, branch `agent/claude/ak-prep`.

## Done
- PREP-00: preflight recorded, backups created and verified (EVIDENCE.md EV-PREP-00), branch created, ai/prep scaffold, rollback.sh written (not run).

- Owner-requested tooling/structure inventory: `ai/prep/TOOLING-INVENTORY.md` (commit 2bddeb7).

## In progress
- PREP-01 IMPLEMENTED, committed d9dd973. Independent review done (`ai/prep/reviews/`), dispositions recorded; re-review running → `ai/prep/reviews/PREP-01-re-review.md`.
- PREP-02 briefs: G01–G10 done (`ai/prep/briefs/`); G11 design system and G12 ai/ folder running. Reference checker `tooling/checks/check-references.mjs` written; run 1 → `ai/prep/REFERENCE-GRAPH.json` (0 broken links, 12 unresolved IDs).
- AGENTS.md committed (6234e94) to fix the broken @AGENTS.md import (G10 blocker).
- Owner unreachable since 2026-12-06T20:40Z (thread post returns "project thread is not available"); status is kept here.

## Next
- PREP-02 remaining briefs → INVENTORY.md, REFERENCE-GRAPH.json, GAPS.md, tooling/checks/check-references.mjs.
- PREP-06 note: review adapter must pass `-s read-only` and `-c approval_policy="never"` explicitly (review R-08).
- Owner items: Claude Design standalone closes 2026-12-14 (export designs); GitHub branch protection + CODEOWNERS (R-01); signing (BLK-002); env model-alias remap and exported secrets (FIND-PREP-011/012).

## Exact next command
`cd ~/projects/AK-Core && git switch agent/claude/ak-prep && cat ai/prep/HANDOFF.md`

## Open
- BLK-002 signing setup (owner, before CP-4).
