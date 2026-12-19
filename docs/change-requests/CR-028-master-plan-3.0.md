# CR-028 — Master Implementation Plan 3.0.0: program plan until AK-Core is ready for projects

| Field | Value |
|---|---|
| ID | CR-028 |
| Title | Plan version 3.0.0: phases before the build (tidy, settings, AK Default 1.0.1, merge pipeline, specification 3.0), the R&D work packages in the build stages, readiness for real projects, forecast; the plan reports that the forecast cannot meet the 22–26-week window and sets the checkpoint that amends it |
| Date | 2026-12-19 |
| Author (agent) | Claude (project thread "Write AK-Core master implementation plan") |
| Status | PROPOSED — written at the owner's request of 2026-12-19 03:21Z (PD-018). The new plan text exists only on the pull-request branch; nothing reaches `main` before the owner's merge. That merge is the owner's decision on this change request; after it the status is IMPLEMENTED and the decision is written as a `PD` entry in the next session. `APPROVED` is set by the owner only |
| Class | process |
| Sources | PD-018 (owner direction 2026-12-19 03:21Z, order of work); PD-019 and PD-020 (owner decision cards 2026-12-19 03:34Z and 03:35Z; plan IDs MP-D-01, MP-D-02); D-RD-065 (the plan changes at roadmap item 5), D-RD-320, D-RD-413; CONFLICT-RD-32; finding F-11; `INDEX.md` section 5 row "AK4/AK5/AK7 upper effort estimates exceed their weeks"; CONFLICT-PREP-017 |
| Impacted IDs | Plan sections 0 (new), 1, 3, 5 (D0.2, D0.4, D0.6), 6 (AK-PREP note, AK0 card, AK6 entry), 7.1, 8 (PR-10…PR-16 new), 9 (DD-07…DD-12 new), 10, 11, 12–19 (new). New IDs: task series `A0.n`, `A1.n`, `A2.n`, `A3.n`, `S1b.n`, `B0.n`, `B1`…`B8` (with `B4.1`, `B4.2`), `DS2.n`, `REF.n`; work packages WP-01…WP-16; readiness proofs RP-01…RP-16; plan conflicts MP-C-01…MP-C-09; assumptions MP-A-01…MP-A-03; decisions MP-D-01, MP-D-02; owner checkpoint CP-5. No task `T<week>.<n>` is added, changed or removed |

## 1. Reason

- The owner asked on 2026-12-19 03:21Z for the master plan that is followed until AK-Core is finished and ready to produce projects, with this order of work: tidy the files first, then confirm the global settings, then close and publish AK Default, then set up and build AK-Core.
- Plan 2.0.0 (3 December 2026) covers the build AK0–AK9 only. Its header and its truth table are stale: the body carries the change requests applied on 8 December, the table is dated 7 December, and AK-PREP is described by its original eleven phases while the remaining work follows the owner roadmap of 18 December (`ai/prep/HANDOFF.md`).
- The 24-week target no longer matches the decided scope. The owner kept all 30 modules before the first client project (D-RD-320) and put every round-2 addition inside 1.0 (D-RD-413). The upper effort of 2.0.0 already exceeded the capacity (about 133 days against about 125, plan 7.1, F-11). The R&D estimates 34–50 more days for clusters CR-RD-01…06 and gives no estimate for CR-RD-07…16 (OI-17). CONFLICT-RD-32 says the baseline changes only through a change request. This change request does not change the baseline: it makes the plan report that the forecast cannot meet the window, and it schedules the change request that amends the window in every document that states it (task B6, owner checkpoint CP-5).
- 440 answered R&D decisions are `PROPOSED` text beside a specification that describes version 2. The plan had no step that turns them into approved specification text before the build.

## 2. Changes

One file changes: `AK-Core-Master-Implementation-Plan.md`. The change is applied on the pull-request branch; the complete unified diff is the diff of that file between `main` at `5b78a3d` and the branch head, reproducible with `git diff 5b78a3d <head> -- AK-Core-Master-Implementation-Plan.md` (377 lines added, 17 lines replaced at the time of writing, measured against `main` at `d7fcd73`, where the plan file is the same as at `5b78a3d`).

Format note (deviation from `README.md` item 3): the diff is not repeated inside this file, because it would copy about 380 added lines; the replaced text is quoted below in full meaning, and nothing else was removed. The owner may ask for the embedded diff.

### 2.1 Text of version 2.0.0 that is replaced

| Location (2.0.0) | Old text | New text |
|---|---|---|
| Header, Version | `2.0.0` | `3.0.0`, superseding 2.0.0, carried by CR-028 |
| Header, Date | 3 December 2026 | 19 December 2026 |
| Header, Status | "`PLANNED` — every task below is `PLANNED` until evidence exists" | The same sentence, plus: version 3.0.0 is in force on `main` once the owner merges the carrying pull request |
| Header, Inputs | The six specification documents | The same six, plus the R&D files as non-normative inputs and the owner's direction of 19 December 2026 |
| Header, Capacity | "… optional adapters only after verification" | The same, plus: unattended runs only after the isolation ADR is accepted |
| Header, Duration | "Target **24 weeks** (range 22–26) to AK-Core `1.0.0`; R1 end of week 9, R2 end of week 14. The pre-stage AK-PREP (section 6) runs before week 0 and takes no plan week; it moves the calendar start, not the week numbers" | "Not committed in this version", with the 2.0.0 target quoted as the baseline, the statement that the 22–26-week window stays the recorded constraint (BRS CON-10) until the CP-5 change request amends it, and the pointers to the forecast (section 18) and to checkpoint CP-5. The clause "it moves the calendar start, not the week numbers" is replaced by "runs before week 0 and takes no plan week" |
| Section 1, Evidence | "every gate writes records to `ai/evidence/`" | The same, plus where records go before T4.2 and during AK-PREP (MP-C-07) |
| Section 5, D0.2 | "GitHub private repository `ak-core` created as a **template repository**" | "GitHub repository `ak-core` created as a **template repository** (public by the owner's choice D-RD-444 …)" (MP-C-06) |
| Section 5, D0.4 | "… one regional payment sandbox (OQ-05), Mailpit locally" | The same, plus the note that CR-RD-16 proposes the Paymob and Kashier sandboxes first |
| Section 5, D0.6 | "… checked against its file list (AK-CORE 14.1.1)" | The same, plus: the date has passed; A2.6 confirms the archives |
| Section 6, AK0 entry criteria | "… AK-PREP closed (`ai/PROGRESS.json` has `akBuild.stage = "AK0"`)" | The same, plus CP-5 and the isolation ADR |
| Section 6, AK0 evidence | `ai/evidence/AK-SPEC/` | `ai/evidence-staging/AK-SPEC/`, imported at T4.2 (MP-C-07) |
| Section 8 | PR-09 listed before PR-08 | PR-08 before PR-09 (same text), then PR-10…PR-16 |
| Section 11, truth table | "Implementation truth on 7 December 2026"; rows Specification, Repository, CI/CD | Date 19 December 2026; the three rows extended; four rows added (R&D, master plan, agent setup, AK Default) |

### 2.2 Text that is added

| Location | Content |
|---|---|
| Section 0 (new) | Program overview: phases A0–A3, S1b, B, C, D and track T-DS; six rules for every phase; owner decisions MP-D-01 and MP-D-02 |
| Sections 1, 3, 6, 7.1, 10 | Short version notes that point to sections 0, 13, 15, 17 and 18; AK6 entry adds "AK Default 2.0 released" |
| Section 9 | DD-07…DD-12 |
| Section 12 (new) | Phase A: quiet tree, repository tidy in two pull requests, agent settings confirmed, AK Default 1.0.1 |
| Section 13 (new) | Phase B: method, four batches for the 16 clusters, tasks B0.1–B8, owner checkpoint CP-5, PREP-10 |
| Section 14 (new) | Step 1b: merge pipeline for the AK-Core repository |
| Section 15 (new) | Work packages WP-01…WP-16 mapped to stages, with rough sizes; four build rules; internal reference project tasks REF.1–REF.3 |
| Section 16 (new) | Track T-DS: AK Default 2.0 |
| Section 17 (new) | Readiness for real projects RP-01…RP-16 |
| Section 18 (new) | Forecast components, two cases, re-baseline rules |
| Section 19 (new) | Plan-level conflicts MP-C-01…MP-C-09 and assumptions MP-A-01…MP-A-03 |

### 2.3 What is kept unchanged

Sections 2, 4 and 7, every stage card and every task table of section 6 (PREP-00…PREP-10 and T0.1…T24.4), the milestone table of section 3, the descoping order of 7.1, the risks PR-01…PR-09, the deferred decisions DD-01…DD-06 and the definition of section 10. Section numbers 1–11 keep their numbers, so existing references ("plan §6", "plan §7.1", "Plan §11") still resolve.

## 3. Impact

- **Canonical documents.** Only the plan changes. `AGENTS.md`, `CLAUDE.md` and `AK-CORE.md` are not touched; their references to the plan stay valid.
- **Baseline.** The window of 22–26 weeks (target 24; R1 week 9, R2 week 14) is also stated in documents the plan does not own: `AK-CORE-BRS.md` (CON-10, AS-07, RK-01), `AK-CORE-PRD.md` (release table), `AK-CORE-TRD.md` (TR-03), `AK-CORE.md` (Part 28 and decision D4) and `readme.md`. They are not changed here and stay the recorded constraint. The plan reports the conflict (MP-C-05) and schedules one change request at CP-5 that amends all of them together. The week numbers remain the planning baseline until then.
- **AK-PREP vocabulary.** `AK-CORE.md` and `readme.md` describe AK-PREP with checkpoints CP-1…CP-4 and task IDs `PREP-nn`. The plan adds checkpoint CP-5 and new task series inside AK-PREP; the conflict is recorded as MP-C-09 and the two documents are amended in phase B batch 1.
- **R&D.** Nothing in the R&D becomes normative through this change request. The plan only schedules the change requests that will carry the R&D (phase B).
- **Follow-up change requests named by the plan:** CR-029 (structure, alias CR-RD-13 part 1), the 16 cluster change requests of phase B, the change request that amends the no-merge rules for step 1b, the plan baseline 3.1 (task B6).
- **Records updated in the same pull request:** `STATUS.md`, `CHANGELOG.md`, `INDEX.md` (section 6), `ai/prep/DECISIONS.md` (PD-018 to PD-020), `ai/prep/HANDOFF.md` (update block), `ai/prep/CONFLICTS.md` (CONFLICT-PREP-017). **Still to align:** the R&D supplement note on step 1b (plan task B0.3).
- **Effort of this change:** done. Effort of the planned work: section 18 of the plan (labelled INFERENCE).

## 4. Risk and rollback

- Risk: the forecast of section 18 is read as a commitment. Mitigation: the header says "not committed", every number is labelled, CP-5 sets the committed range.
- Risk: the rough sizes of WP-07…WP-16 are wrong by a wide margin. Mitigation: B6 replaces them with three-point estimates before any date is committed.
- Risk: the new sections duplicate state that lives in `ai/prep/` records. Mitigation: the plan names tasks and exits; the state stays in the records and in `STATUS.md`.
- Rollback: revert the commit that applies this change request; version 2.0.0 is restored unchanged. No other file depends on the new sections yet.

## 5. Options

| Option | Content | Consequence |
|---|---|---|
| **(a) recommended** | Extend the plan in place to 3.0.0: new sections 0 and 12–19, sections 1–11 keep their numbers and their task tables | Existing references keep working; nothing of 2.0.0 is lost; the file grows to about 850 lines and is split later with the structure change request |
| (b) | Rewrite the plan from an empty file in phase order and renumber the sections | Reads top to bottom in time order, but breaks the references in `AGENTS.md` (protected), the TRD, earlier change requests, briefs and R&D files, and risks losing task detail |
| (c) | Keep 2.0.0 and put the program plan in a separate file | Two plans; the canonical file stays stale; against the rule that the plan owns the execution sequence (`AK-CORE.md` Part 0) |

## 6. Verification (after applying)

```bash
node tooling/validators/check-references.mjs          # 0 broken links; the only new unresolved ID is CR-029 (planned, not written yet)
grep -c '^| T[0-9]' AK-Core-Master-Implementation-Plan.md   # 106 task rows, same as 2.0.0
grep -c '^| PREP-' AK-Core-Master-Implementation-Plan.md    # 11 rows, same as 2.0.0
grep -n '^## ' AK-Core-Master-Implementation-Plan.md        # sections 0 to 19, sections 1-11 with their 2.0.0 titles
git diff d7fcd73 -- AGENTS.md CLAUDE.md AK-CORE.md AK-CORE-BRS.md AK-CORE-PRD.md AK-CORE-SRS.md AK-CORE-TRD.md   # empty
```

Independent review: a Claude reviewer with a fresh context reviewed the first commit (`a74c5e6`); 20 findings (1 blocker, 9 major, 10 minor), all dispositioned in `ai/prep/reviews/master-plan-3.0-claude-review-2026-12-19.md`. The fixes were not reviewed a second time. The Codex review runs on the owner's machine with `tooling/agents/run-codex-review.sh path AK-Core-Master-Implementation-Plan.md` and is pending.
