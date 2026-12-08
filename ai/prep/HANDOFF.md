# AK-PREP Handoff

Resume with the owner's AK-PREP prompt (`docs/handoffs/PROMPT-claude-code-AK-PREP.md`) in `~/projects/AK-Core`, branch `agent/claude/ak-prep`.

## Done

- PREP-00: preflight recorded, backups created and verified (EVIDENCE.md EV-PREP-00), branch created, ai/prep scaffold, rollback.sh written (not run).

- Owner-requested tooling/structure inventory: `ai/prep/TOOLING-INVENTORY.md` (commit 2bddeb7).

## In progress

- PREP-06 DONE (EV-PREP-06): Codex adapters + schema + self-tests 5/5 at 0b3ab74; four review rounds closed;
  residual read-confinement risk accepted (PD-013). Guardrail files stay protected; every protected edit so far was
  owner-approved and logged in OPERATIONS-LOG.

## Next

- PREP-07 AK Default 1.0.0 (`design/ak-default/`):
  1. Renumber (D-08): VERSION in `source/model.ts:5` = 1.0.0; history map rc.1–rc.10 → 0.1.0–0.10.0, 1.0.0 → 0.11.0,
     1.0.1 → 0.11.1, 1.1.0 → 0.12.0, 1.1.1 → 0.12.1, 1.2.0 → 0.13.0, 1.2.1 → 0.13.1, 1.3.0 → 0.14.0, 1.4.0 → 0.15.0
     (order preserved; patch semantics kept). Change via `source/templates/gov.md.tpl` and source; hand-maintained:
     README.md:3, governance/migration.md, governance/qa-report.md (add "renumbered on <date>" note, keep claims),
     platforms/README.md:1, components/Cover/preview.html:44. Rebuild with `node source/build.ts`.
  2. 00_Guide generator (C-06, governance.md lines 146–160: 11 files per platform) → `design/ak-default/guides/<Web|APP|Admin>/00_Guide/`
     (CONFLICT-PREP-009), wired into build + QA.
  3. Reproduce in a scratch copy: build, `qa/` `npm ci`, playwright chromium from lockfile, typecheck, platforms, qa; logs
     to `ai/prep/evidence/ds-1.0.0/round-0/`; regenerate `design/ak-default/SHA256SUMS`.
  4. Codex audit via `tooling/agents/run-codex-review.sh path …` with the audit prompt in
     `docs/handoffs/2026-12-05-cowork/codex-prompt-ak-default-1.4.0-audit.txt` (update paths/version, keep 10 areas);
     plus ds-tech-auditor + ds-design-auditor; fix loop ≤ 5 rounds → CP-3 if findings remain (D-10).
- Owner: SSH signing commands (PD-010) before CP-4.

## Exact next command

`cd ~/projects/AK-Core && git switch agent/claude/ak-prep && cat ai/prep/HANDOFF.md`

## Open

- BLK-002 signing setup (owner, before CP-4).
