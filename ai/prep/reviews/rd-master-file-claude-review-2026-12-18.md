# Independent review — docs/rd/AK-CORE-RD.md v0.1.0

- Reviewer: fresh-context Claude subagent `rd-reviewer` (read-only; writer ≠ reviewer). Codex review: PENDING (adapter runs on the owner's machine only).
- Date: 2026-12-18. Spot checks: 26 claims against annexes, 23 matched.
- Verdict on v0.1.0: FAIL (2 blockers). Dispositions applied in v0.2.0 on the same branch.

| ID | Severity | Finding (short) | Disposition in v0.2.0 |
|---|---|---|---|
| RV-01 | blocker | D-RD-018 (automated REVIEWED gates) contradicts D-RD-030 (owner-only REVIEWED approvals) | Recorded as CONFLICT-RD-10; owner decision card posted; CR-RD-02 blocked until decided |
| RV-02 | blocker | Automated gates let agents effectively approve gates (AGENTS.md rule 4) | §6.1 safety conditions: CI writes gate record from hashed raw reviews, non-Claude reviewer required, fixed rubric, mechanical identity check |
| RV-03 | major | §15 dates did not follow from the numbers | Recomputed with stated method |
| RV-04 | major | Option A deferred gate inputs and misplaced CSRF/passwords | Option A redefined: keeps QB-060..068, KA-014/016/020 |
| RV-05 | major | Fast lane could bypass verification after VERIFICATION_REVIEWED | Forbidden unless affected gates re-run; critical paths by manifest globs |
| RV-06 | major | ASVS tier mapping changed silently | CONFLICT-RD-11 |
| RV-07 | major | Decisions not mapped to clusters | §14.1 decision-to-cluster map |
| RV-08 | major | Run end condition inconsistent | AIC-003 rewritten |
| RV-09 | minor | Decision count | 69 records stated |
| RV-10 | minor | Wrong conflict reference | Fixed |
| RV-11 | minor | Codex truncation wording | Fixed ("with only a warning") |
| RV-12 | minor | Duplicate decisions | Marked as confirmations |
| RV-13 | minor | Market/language hard-coding | Reworded to per-project languages and enabled market profiles |
| RV-14 | minor | USD cap not measurable on flat plans | AIC-001 units clarified |
| RV-15 | minor | Untestable thresholds | Numbers added or OI-05/08/09/10 opened |
| RV-16 | minor | Line-count rule mismatch with annex | Warning-only rule aligned |
| RV-17 | minor | iOS saving double-counted | Removed |
| RV-18 | minor | Overlap with CR-SD-09 §4.5 | Noted in CONFLICT-RD-02 and HANDOFF |
| RV-19 | minor | VERIFIED claim from a file not in repo | Wording states the source is a project file not yet committed |
| RV-20 | minor | Wrong checker path | Fixed to tooling/validators/check-references.mjs |
| RV-21 | minor | CR numbering | Next CR-0nn numbers with RD aliases |
| RV-22 | minor | No owner-time metric | AIC-007 + OI-11 |
| RV-23 | nit | Approval count basis | Stated |
