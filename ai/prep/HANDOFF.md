# AK-PREP Handoff

Resume with the owner's AK-PREP prompt (`docs/handoffs/PROMPT-claude-code-AK-PREP.md`) in `~/projects/AK-Core`, branch `agent/claude/ak-prep`.

## Done

- PREP-00: preflight recorded, backups created and verified (EVIDENCE.md EV-PREP-00), branch created, ai/prep scaffold, rollback.sh written (not run).

- Owner-requested tooling/structure inventory: `ai/prep/TOOLING-INVENTORY.md` (commit 2bddeb7).

## In progress

- CP-1 APPROVED (PD-007). PREP-04 DONE (EV-PREP-04): design system in `design/ak-default/`, 526/526 checksums, rebuild OK,
  0 broken links. PREP-05: CR-001…CR-025 drafted (docs/change-requests/); independent review of the CR set running; then CP-2.
- PREP-01 final review pass and Codex review of PREP-01…05 artifacts are still due (Codex after PREP-06 adapters).

## Next

- PREP-05: write `docs/change-requests/CR-nnn-<slug>.md` (P20 format, exact diffs) for the list in `ai/prep/CP-1.md` plus
  CR-021 (tooling layout), CR-022 (token source of truth), CR-023 (format-only markdownlint fixes in spec docs + AGENTS.md).
- Owner: run the SSH signing commands (PD-010) before CP-4.

## Exact next command

`cd ~/projects/AK-Core && git switch agent/claude/ak-prep && cat ai/prep/HANDOFF.md`

## Open

- BLK-002 signing setup (owner, before CP-4).
