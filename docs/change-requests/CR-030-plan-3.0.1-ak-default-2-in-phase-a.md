# CR-030 — Plan 3.0.1: AK Default 2.0 inside phase A, and the corrections of the Codex review

| Field | Value |
|---|---|
| ID | CR-030 |
| Title | Plan version 3.0.1: the parallel track T-DS becomes phase A4, phase B starts after it; nine corrections from the Codex review of plan 3.0.0 |
| Date | 2026-12-20 |
| Author (agent) | Claude (Phase A session S2) |
| Status | Option (a) approved by the owner on 2026-12-22 (PD-038, the owner's words are recorded there), with the exception of task A1.4. Merged with pull request 10. Its order is replaced by CR-039 and CR-046 |
| Class | process |
| Sources | PD-022, PD-024, PD-026, PD-027, PD-029, PD-030, PD-031, PD-032 (owner decisions of 2026-12-20 in `ai/prep/DECISIONS.md`); findings MP-001 to MP-009 of `ai/prep/reviews/codex-review-20261220T045357Z-207366.json`, triaged in `ai/prep/reviews/triage-A0.4-plan-and-rd-20261220.md` |
| Impacted IDs | Plan header, sections 0, 2, 6 (T2.5, T3.2 to T3.5, T22.2, AK6 and AK7 entry), 8, 9, 11 to 19. Replaced: MP-D-01, track T-DS, DS2.1 to DS2.6, B0.2. New: phase A4 with A4.0 to A4.7, tasks A0.4, A1.5b, A2.9, decisions MP-D-03 to MP-D-05, risks PR-17 and PR-18. Closed: DD-07, DD-12 |

## 1. Reason

**Part 1, the owner's decisions.** Plan 3.0.0 puts AK Default 2.0 on a track beside phases B and C, released before AK6 (MP-D-01, PD-019). On 2026-12-20 the owner decided that AK Default is finished inside phase A (PD-022), that phase B starts after it (PD-032) and that 1.0.1 ships with zero open findings (PD-031). The plan contradicts these decisions until it changes.

**Part 2, the review.** The Codex review of plan 3.0.0 (task A0.4) found eight major problems and one minor one. All nine were checked against the plan and accepted. No blocker was found.

## 2. Changes

One document changes in substance: `AK-Core-Master-Implementation-Plan.md`. The pull request also adds this file and the review records, and updates `INDEX.md`, `CHANGELOG.md`, `STATUS.md` and `ai/prep/HANDOFF.md`. The commits name their part:

| Part | Commit subject |
|---|---|
| 1 | `docs(plan): move AK Default 2.0 into phase A (CR-030 part 1)`, `docs(plan): close the review findings on part 1 (CR-030 part 1)`, and the same subject for the second and the third review round |
| 2 | `docs(plan): apply the nine review corrections (CR-030 part 2)`, `docs(plan): close the review findings on part 2 (CR-030 part 2)`, the same subject for the second and the third review round, `docs(plan): name the stored review files in the rule on removed paths (CR-030 part 2, MP-002)` and `docs(plan): close the findings of the last check (CR-030 part 2)` |
| 1 and 2 | `docs(plan): close the findings of the second-model review (CR-030)`, and the same subject for the final review |

Format note (deviation from `README.md` item 3, as in CR-028): the diff is not repeated here, because the named commits are the diff. Every change of meaning is listed below.

### 2.1 Part 1: AK Default 2.0 becomes phase A4

| Location | 3.0.0 | 3.0.1 |
|---|---|---|
| Header | Version 3.0.0 | Version 3.0.1. The number 3.1 stays reserved for the baseline of task B6 |
| Section 0, phase table, diagram, rule 1 | T-DS beside B and C; order A0 → A1 → A2 → A3 | Phase A4 after A3; order A0 → A1 → A2 → A3 → A4 → B |
| Section 0, decisions | MP-D-01 | MP-D-01 marked as replaced; MP-D-03 (2.0 inside phase A), MP-D-04 (zero open findings), MP-D-05 (start of phase B and of client projects) added |
| AK6 entry | 2.0 released (MP-D-01) | The same rule, source MP-D-03 |
| Section 8 | — | PR-11 names the A4 batches; PR-17 (A4 delays what follows) and PR-18 (phase B contradicts 2.0) added |
| Section 9 | DD-07 closed by MP-D-01; DD-12 open | DD-07 closed by MP-D-03; DD-12 closed by MP-D-04 |
| Section 12 | — | Tasks A0.4, A1.5b and A2.9 added. They carry PD-024, PD-026 and PD-027 |
| Section 12.1 | `design/ak-default/` changes only in A3 | It changes only in A3 and A4 |
| A1.2 | 109 duplicate files | The same count, with the note that the approved list holds 31 of them (PD-029) |
| Section 13 | No entry rule for phase B | Entry: A4 closed and A4.7 signed off (MP-D-05) |
| A3.1 | Negative test with `role="button"` | Negative test with a role that the selector misses today. `design/ak-default/qa/run.ts` line 151 already contains `[role=button]`, so the old test would pass without the fix |
| A3.3, A3.7 | No critical or high finding open | No finding open. A3.7 names the owner stop after round three and what the owner can choose |
| A3.10 | The owner decides where K-08 and the fonts go | They go to A4 (PD-022) |
| B0.2 | Codex review of the R&D files; no blocker open | Replaced by A0.4, which keeps the rule: no blocker open. Each cluster answers the findings handed to it |
| Section 11 | Validators: two scripts; master plan 3.0.0 | The secret scan is listed as a third script; master plan 3.0.1 |
| Section 16 | Track T-DS, tasks DS2.1 to DS2.6 | Phase A4, tasks A4.1 to A4.6: the same tasks in the same order |
| A4.0, A4.7 | — | New: this change request, decided and merged after pull request 1 and before A1.6 (rule 1 of section 0), and the closure report of phase A that the owner signs off |
| A4.5 | Six months of fixes for 1.x without start or executor | A support statement; the support itself does not hold back the release |
| A4.4 | Scores stored | The scores of the quality rule must be reached, and A4.6 waits for that |
| A4.1 | Scope of 2.0 | Also K-08, the release bar of 2.0 and the estimate. CR-031 makes the adopted R&D decisions binding for the design system only, before phase B |
| A4.3 | Three owner review batches | The owner is named as approver of each batch |
| A4.6 | Checks of A3.8 and A3.9 | Also the full QA gate and the independent reviews (A3.6, A3.7), on every card of 2.0 |
| Sections 17, 18 | RP-15 cites MP-D-01; T-DS runs in parallel | RP-15 cites MP-D-03; A4 moves the start of AK0 |

### 2.2 Part 2: corrections of the Codex review

| Finding | Severity | Location | Correction |
|---|---|---|---|
| MP-001 | major | Rule 1 of section 0, A2.5 | The leaked token and the signing key come first and wait for nothing |
| MP-002 | major | A1.2, A1.4 | The search for removed paths leaves out the tidy records and the stored review files, which must keep those paths |
| MP-003 | major | T2.5, T3.2 to T3.5, T22.2, section 2 | The agent drafts; the owner applies the protected files. Section 2 states it as a general rule |
| MP-004 | major | S1b.4 | Agents that start by a trigger wait for the accepted isolation ADR (B5) |
| MP-005 | major | S1b.1, S1b.2, S1b.3, S1b.6, exit of section 14, phase table | A second valid exit with its own trial criteria: attended operation, when a review can run only on the owner's machine |
| MP-006 | major | AK7 entry | `BACKEND_REVIEWED` and `DESIGN_APPROVED` must exist before the frontend plan |
| MP-007 | major | RP-04, RP-15, section 15 rule 2 | RP-15 is checked in two steps. RP-04 starts with a release check; deployment follows when the staging server exists |
| MP-008 | major | Section 17 | A proof must pass. A failed proof keeps phase D open unless the owner accepts it by name |
| MP-009 | minor | Entry of section 14 | A read-only check names the leftover files; the owner removes them |

## 3. Impact

- **Order.** Phase B, CP-5 and AK0 start later, by the full length of A4. In 3.0.0 that work ran beside them.
- **Duration.** A4 is not sized. Task A4.1 gives the estimate, and the owner sees it before the build of 2.0 starts. The build forecast of section 18 does not change.
- **Phase B.** 2.0 is released before the clusters CR-RD-06, CR-RD-11 and CR-RD-14 are decided. CR-031 records the assumptions and their triggers.
- **CP-5.** It stays at B7 and keeps its content.
- **Owner stops.** Seven: A4.0 now, then A4.1, the three batches of A4.3, A4.6 and the sign-off of A4.7, which closes phase A.
- **Release bar of 2.0.** Not decided here. PD-031 covers 1.0.1 only; the owner sets the bar of 2.0 in A4.1.
- **AK6.** Its entry rule does not change. The design pipeline and the pages stay in AK6.
- **Other documents.** None of the nine specification documents names the track T-DS. CR-028 and the review of 3.0.0 name it as history and are not edited.
- **Effort of this change.** The plan text is done on the branch.

## 4. Risk and rollback

- Risk: A4 takes long and holds back everything after it (PR-17). Mitigation: the estimate comes before the build, and the owner can reduce the scope at A4.1.
- Risk: a later phase B decision contradicts 2.0 (PR-18). Mitigation: named assumptions with triggers.
- Rollback: revert the plan commits. Version 3.0.0 returns unchanged; PD-022, PD-031 and PD-032 would then contradict the plan again.

## 5. Options

| Option | Content | Consequence |
|---|---|---|
| **(a) recommended** | Both parts | The plan agrees with the owner's decisions and the known errors are corrected before anyone follows them |
| (b) | Part 1 and MP-002; the rest of part 2 waits for the baseline 3.1 (B6) | Smaller change now. MP-002 cannot wait: without it A1.4 cannot pass, so B6 is never reached. Until B6 the plan keeps the other known errors. The agent prepares this version by hand before the merge, from the tables 2.1 and 2.2, and has it reviewed. The commits cannot simply be reverted: both parts change rule 1 of section 0 |
| (c) | Neither; only the decision log records the change | The plan and the decisions disagree through the whole of phase A. A1.4 then needs its own owner decision on the exception in `ai/prep/evidence/tidy/pr1-checks.md` |

## 6. Verification (after applying)

```bash
node tooling/validators/check-references.mjs                 # 0 broken links
grep -nF "DS2." AK-Core-Master-Implementation-Plan.md        # one line: the mapping in section 16
grep -nF "T-DS" AK-Core-Master-Implementation-Plan.md        # two lines: both say what version 3.0.0 called it
grep -c "^| T[0-9]" AK-Core-Master-Implementation-Plan.md    # 106 build tasks, as in 3.0.0
```

Independent review: Codex reviews the pull request. The result is recorded in the pull request and under `ai/prep/reviews/`.
