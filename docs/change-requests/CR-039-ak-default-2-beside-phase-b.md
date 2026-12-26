# CR-039 — AK Default 2.0 leaves phase A and runs beside phase B

| Field | Value |
|---|---|
| ID | CR-039 |
| Title | AK Default 2.0 runs beside phase B; phase B starts after AK Default 1.0.1; AK6 still needs 2.0 |
| Date | 2026-12-23 |
| Author (agent) | Claude Code (Phase A) |
| Status | Approved by the owner on 2026-12-23: option a, with the proposals of the agent in section 2 (PD-136, PD-138). The diff is applied to the plan (version 3.0.4) and merged with pull request 27. CR-046 replaces its order: 2.0 comes first, phase B waits |
| Class | process |
| Sources | PD-136; replaces MP-D-03 (PD-022) and the start of phase B in MP-D-05 (PD-032) |
| Impacted IDs | Plan: sections 0, 6 (AK6 entry), 8 (PR-17, PR-18), 9 (DD-07), 12, 13, 16, 18. New: MP-D-06. No requirement ID |

## 1. Reason

The goal is what the first client project needs. AK Default 2.0 has no estimate yet, and today phase B, CP-5 and AK0 wait for all of it. The first stage that uses 2.0 is AK6.

## 2. What moves and what does not

| Item | Today | With this request |
|---|---|---|
| Start of phase B | After 2.0 and the closure report of phase A | After 1.0.1 is published and the file moves (CR-029) are merged or postponed |
| AK Default 2.0 (A4.1 to A4.6) | Last part of phase A | A track of its own beside phase B and the build. Tasks, IDs, quality rule and owner stops stay |
| AK6 | Needs 2.0 | No change |
| Closure report of phase A (A4.7) | After 2.0, before phase B | Without 2.0, before CP-5. It covers what is still open in phase A: the four skills, the AI setup, the team tools, the check of the old backup |
| Both need the same agents or the owner | — | Phase B goes first |

Proposals of the agent: the last two rows, the condition on the file moves, and the end of the early starter batch (12.4: closed before CP-5 instead of before phase B, and phase B does not wait for it, where the owner decided case by case before). The rest is the owner's.

## 3. Changes

One file, the plan. The diff is written on top of the diffs of CR-037 and CR-038. If the file moves come first, the path is written again.

**As applied on 2026-12-23:** the plan is now `docs/spec/AK-Core-Master-Implementation-Plan.md`. The rows of MP-D-04 and RP-16 and the release bar in 12.3 keep the text that came with CR-037 and CR-038; from this diff they take nothing, or only the new ID MP-D-06. The header, the list of owner decisions and the row "Master plan" in section 11 name version 3.0.4, PD-138, PD-139 and CR-039, and MP-D-05 points to limit 9 of CR-038. Three more texts of the plan are corrected with it: 12.4 names three skills (PD-138), MP-D-04 names the open known issue PRB-DS-266 as its exception instead of the fixed PRB-DS-265 (PD-113, PD-122), and A3.10 points to MP-D-06 for the time.

```diff
diff --git a/AK-Core-Master-Implementation-Plan.md b/AK-Core-Master-Implementation-Plan.md
index a9d6910..bf2225f 100644
--- a/AK-Core-Master-Implementation-Plan.md
+++ b/AK-Core-Master-Implementation-Plan.md
@@ -42,3 +42,3 @@
 
-Version 3.0.0 turns the plan into a program plan. It follows the owner's direction of 19 December 2026 (03:21Z): tidy the repository first, then confirm the global agent settings, then close and publish AK Default, then set up and build AK-Core until it is ready to produce projects. Version 3.0.1 follows the owner's decisions of 20 December 2026: AK Default 2.0 is finished inside phase A, as phase A4 (PD-022), and phase B starts after it (PD-032). Every recommendation in this plan is judged against the main goal: AK-Core is a machine that finishes and closes many projects at very high speed while keeping quality and cleanliness (owner rule D-RD-417).
+Version 3.0.0 turns the plan into a program plan. It follows the owner's direction of 19 December 2026 (03:21Z): tidy the repository first, then confirm the global agent settings, then close and publish AK Default, then set up and build AK-Core until it is ready to produce projects. Version 3.0.1 follows the owner's decisions of 20 December 2026: AK Default 2.0 is finished inside phase A, as phase A4 (PD-022), and phase B starts after it (PD-032). CR-039 replaces that order: 2.0 runs beside phase B (MP-D-06). Every recommendation in this plan is judged against the main goal: AK-Core is a machine that finishes and closes many projects at very high speed while keeping quality and cleanliness (owner rule D-RD-417).
 
@@ -54,3 +54,3 @@ This section is the map. Sections 12–19 hold the detail of the phases before t
 | A3 | AK Default 1.0.1 released and published | AK-PREP | Signed tag `ak-default-v1.0.1`, GitHub Release, design-system artifact synced (12.3) | 12.3 |
-| A4 | AK Default 2.0 released and published; roadmap step 2 closed. This was the parallel track T-DS in version 3.0.0 | AK-PREP | Signed tag `ak-default-v2.0.0`, GitHub Release, design-system artifact synced, and the owner's sign-off on the closure report of phase A (16) | 16 |
+| A4 | AK Default 2.0 released and published; roadmap step 2 closed. Runs beside phase B and is not part of phase A (CR-039) | AK-PREP or later, before AK6 | Signed tag `ak-default-v2.0.0`, GitHub Release, design-system artifact synced (16) | 16 |
 | S1b | Merge pipeline for the AK-Core repository: required checks, cross-model review check, bot merge | AK-PREP or later, before AK3 | The trial pull requests behave as specified for the mode that S1b.0 selects (14) | 14 |
@@ -61,3 +61,4 @@ This section is the map. Sections 12–19 hold the detail of the phases before t
 ```text
-A0 quiet tree → A1 tidy → A2 settings → A3 AK Default 1.0.1 → A4 AK Default 2.0 → B specification 3.0 → CP-5 → AK0 … AK9 → AK-1.0 → D → first projects
+A0 quiet tree → A1 tidy → A2 settings → A3 AK Default 1.0.1 → B specification 3.0 → CP-5 → AK0 … AK5 → AK6 … AK9 → AK-1.0 → D → first projects
+                                                                 A4 AK Default 2.0 (beside B and the build) ↗ before AK6
                                           S1b merge pipeline (starts when A2 is closed and batch 1 of B is approved)
@@ -67,3 +68,3 @@ Rules that hold in every phase:
 
-1. **Order.** A0 → A1 → A2 → A3 → A4 → B is sequential (owner direction, PD-022 and PD-032). Four tasks and one small batch are exceptions. B4.1 and B4.2 (the document standards and the Page Map standard) come first, beside phase A (CR-037); the order, the entry conditions and the gates of all other tasks stay as they are. The early starter batch (12.4, CR-035) runs beside A4 after the release of AK Default 1.0.1. A2.5 (leaked token, signing key) waits for nothing and is the first owner step of phase A. A4.0 (the decision on CR-030 and the merge of the option that the owner chooses) comes right after pull request 1 of the tidy, before A1.6: it changes the rules of tasks in A1, A2 and A3. The tasks done before it (A0.4, A1.3 to A1.5b) rest on the owner decisions PD-024, PD-026 and PD-029; A1.4 closes only after it. S1b and B may overlap each other. C starts only after CP-5 and PREP-10. S1b is not an entry criterion of AK0; it must be live before AK3, and until it is live the owner merges.
+1. **Order.** A0 → A1 → A2 → A3 → B is sequential (owner direction, PD-136). Track A4 (AK Default 2.0) runs beside B and the build and must be released before AK6; when both need the same people or agents, B goes first (CR-039). Phase A keeps open work that does not hold B back: the early starter batch, the AI setup, the team tools and the check of the old backup; its closure report (A4.7) is signed off before CP-5. Four tasks and one small batch are exceptions. B4.1 and B4.2 (the document standards and the Page Map standard) come first, beside phase A (CR-037); the order, the entry conditions and the gates of all other tasks stay as they are. The early starter batch (12.4, CR-035) runs after the release of AK Default 1.0.1. A2.5 (leaked token, signing key) waits for nothing and is the first owner step of phase A. A4.0 (the decision on CR-030 and the merge of the option that the owner chooses) comes right after pull request 1 of the tidy, before A1.6: it changes the rules of tasks in A1, A2 and A3. The tasks done before it (A0.4, A1.3 to A1.5b) rest on the owner decisions PD-024, PD-026 and PD-029; A1.4 closes only after it. S1b and B may overlap each other. C starts only after CP-5 and PREP-10. S1b is not an entry criterion of AK0; it must be live before AK3, and until it is live the owner merges.
 2. **Named owner stops.** The owner decides at the stops named in each phase (rows with executor `OW`) and nowhere else. Every stop comes with a review brief of one screen in the format of D-RD-471: what changed in three lines, what was verified with evidence, three to seven points that need the owner's eye, the risks, and the options with the recommendation first (D-RD-421).
@@ -80,5 +81,6 @@ Owner decisions already taken for this plan (19 and 20 December 2026; recorded i
 | MP-D-02 | When the 16 R&D change-request clusters are approved (card answered 03:35Z) | All of them before the build starts. The card named four batches with an exact review brief each; the content of the batches (13.2) is this plan's proposal | Section 13; DD-08 closed |
-| MP-D-03 | When AK Default 2.0 is done (PD-022, replaces MP-D-01 and PD-019) | Inside phase A, after 1.0.1, up to the signed tag `ak-default-v2.0.0`, with K-08 and the fonts. The design pipeline and the pages of AK6 stay outside phase A | Section 16; DD-07 closed again |
+| MP-D-03 | When AK Default 2.0 is done (PD-022, replaces MP-D-01 and PD-019) | Inside phase A, after 1.0.1, up to the signed tag `ak-default-v2.0.0`, with K-08 and the fonts. The design pipeline and the pages of AK6 stay outside phase A | **Replaced by MP-D-06** |
 | MP-D-04 | Release bar of AK Default 1.0.1 (PD-031) | Zero open findings, minor included. After three review rounds with a finding still open, the work stops and the owner is asked | Section 12.3; DD-12 closed |
-| MP-D-05 | When phase B starts, and when a client project may start (PD-032) | Phase B after A4 closes. No client project before all 30 modules, release 1.0 and phase D are finished. One exception, for one project, the early project of CR-038: it is planned now and built in parallel with AK-Core, in a private copy made at build time after its TRD | Sections 13 and 17 |
+| MP-D-05 | When phase B starts, and when a client project may start (PD-032; the start of phase B is **replaced by MP-D-06**) | Phase B after A4 closes. No client project before all 30 modules, release 1.0 and phase D are finished. One exception, for one project, the early project of CR-038: it is planned now and built in parallel with AK-Core, in a private copy made at build time after its TRD | Sections 13 and 17 |
+| MP-D-06 | When AK Default 2.0 is done and when phase B starts (PD-136, point 6; CR-039; replaces MP-D-03 and the start of phase B in MP-D-05) | 2.0 leaves phase A and runs beside phase B. Phase B starts after 1.0.1. AK6 still needs 2.0 | Sections 0, 13 and 16; DD-07 |
 
@@ -385,3 +387,3 @@ Since version 3.0.0 the remaining AK-PREP work is organised as phases (A0–A3 i
 
-Entry adds in version 3.0.1: AK Default 2.0 released (section 16, owner decision MP-D-03). Phase A4 meets this entry before AK0.
+Entry adds in version 3.0.1: AK Default 2.0 released (section 16, owner decision MP-D-06). Track A4 runs beside phase B and the build, so this entry can hold AK6 back (risk PR-17).
 
@@ -529,4 +531,4 @@ The 24-week target is aggressive: the upper effort ranges (≈ 133 working days)
 | PR-16 | The merge pipeline on a public repository is abused or weakens itself (forged review, edited check, fork pull request) | A negative trial of S1b.6 merges, or a check changes without the owner | Review check posted by the reviewer's own identity; checks and guardrails on the hold list; no secrets for forks; kill switch (section 14) |
-| PR-17 | Phase A4 delays phase B, CP-5 and AK0, because it is no longer parallel | The estimate of A4.1 is larger than the owner accepts, or a batch of A4.3 takes longer than its estimate | The owner sees the estimate before the build of 2.0 starts and may reduce the scope at A4.1; a batch that runs over is reported at once with options |
-| PR-18 | A phase B decision contradicts AK Default 2.0, which is released first | A cluster (CR-RD-06 mobile, CR-RD-11 motion, CR-RD-14 page map) is decided differently from the assumption in CR-031 | CR-031 lists each assumption with its trigger; a contradiction becomes a 2.x change request, not a silent edit |
+| PR-17 | Track A4 is not released when AK6 is due, so AK6 waits | At the entry of AK4 fewer than two of the three batches of A4.3 are approved, or a batch takes longer than its estimate | The owner sees the estimate before the build of 2.0 starts and may reduce the scope at A4.1; a batch that runs over is reported at once with options |
+| PR-18 | A phase B decision contradicts AK Default 2.0, which is built at the same time | A cluster (CR-RD-06 mobile, CR-RD-11 motion, CR-RD-14 page map) is decided differently from the assumption in CR-031 | CR-031 lists each assumption with its trigger; before the release of 2.0 the affected batch is corrected, also when the owner has approved it already; then its reviews, its approval and the checks of the candidate are repeated. After the release a 2.x change request follows, never a silent edit |
 
@@ -542,3 +544,3 @@ The 24-week target is aggressive: the upper effort ranges (≈ 133 working days)
 | DD-06 | Which P2/P3 specialist skills to author after 1.0 | Post-1.0 | Owner |
-| DD-07 | When AK Default 2.0 is done relative to the build | Closed 20 December 2026 (MP-D-03): 1.0.1, then 2.0, both inside phase A. Replaces the answer of 19 December 2026 (MP-D-01: 2.0 in parallel) | Owner |
+| DD-07 | When AK Default 2.0 is done relative to the build | Closed again (MP-D-06, CR-039): 1.0.1 inside phase A, 2.0 beside phase B and before AK6. Replaces MP-D-03 (2.0 inside phase A) | Owner |
 | DD-08 | When the 16 R&D change-request clusters are approved | Closed 19 December 2026 (MP-D-02): all before the build starts | Owner |
@@ -593,3 +595,3 @@ Implementation truth on 19 December 2026 (rows without a newer date are unchange
 
-Phase A is the remainder of the owner roadmap steps 1 and 2 (`ai/prep/HANDOFF.md`), in the order the owner set on 19 December 2026 (PD-018). Its last part, A4 (AK Default 2.0), is described in section 16, which keeps its number. All of it runs inside the pre-stage AK-PREP. Task IDs are `A<step>.<n>`; they are additional to the `PREP-nn` series (MP-C-09). Executors use the codes of section 2.
+Phase A is the remainder of the owner roadmap steps 1 and 2 (`ai/prep/HANDOFF.md`), in the order the owner set on 19 December 2026 (PD-018). AK Default 2.0 (A4, section 16) is no longer part of it (CR-039). All of it runs inside the pre-stage AK-PREP. Task IDs are `A<step>.<n>`; they are additional to the `PREP-nn` series (MP-C-09). Executors use the codes of section 2.
 
@@ -658,3 +660,3 @@ If the owner chooses option (c) at A1.7 (no moves now), A2.1–A2.3 run once aft
 
-**Goal.** The known issues of 1.0.0 are closed by a clean 1.0.1 release. Roadmap step 2 closes with phase A4 (MP-D-03). AK Default 1.0.0 was released on 14 December 2026 (signed tag `ak-default-v1.0.0`). The work list is `ai/prep/KNOWN-ISSUES-ak-default-1.0.1.md` and `ai/prep/PROBLEM-REGISTER.md` (design-system rows). Release bar (MP-D-04): zero open findings, minor included. A finding closes by a fix, or by evidence that it is wrong. K-05 (accepted, PD-016) and K-08 (moved to A4) are owner decisions, not open findings.
+**Goal.** The known issues of 1.0.0 are closed by a clean 1.0.1 release. Roadmap step 2 closes with track A4 (MP-D-06). AK Default 1.0.0 was released on 14 December 2026 (signed tag `ak-default-v1.0.0`). The work list is `ai/prep/KNOWN-ISSUES-ak-default-1.0.1.md` and `ai/prep/PROBLEM-REGISTER.md` (design-system rows). Release bar (MP-D-04): zero open findings, minor included. A finding closes by a fix, or by evidence that it is wrong. K-05 (accepted, PD-016) and K-08 (moved to A4) are owner decisions, not open findings.
 
@@ -673,3 +675,3 @@ If the owner chooses option (c) at A1.7 (no moves now), A2.1–A2.3 run once aft
 
-**Exit of A3.** A3.8 and A3.9 done; A3.10 stored. Phase A4 (section 16) starts. It is the last part of phase A; phase B starts after it.
+**Exit of A3.** A3.8 and A3.9 done; A3.10 stored. Track A4 (section 16) can start. Phase B starts when every entry condition of section 13 is met.
 
@@ -677,3 +679,3 @@ If the owner chooses option (c) at A1.7 (no moves now), A2.1–A2.3 run once aft
 
-**Goal.** Four workflow skills and the documentation server Context7 are in use before phase B, so that its change requests are written, reviewed and recorded the same way each time. **Entry:** CR-035 approved and the signed tag `ak-default-v1.0.1` published. It runs beside A4 and does not hold it back. **Not in it:** Serena, the TypeScript LSP plugin and the GitHub MCP server; they stay in AK3.
+**Goal.** Four workflow skills and the documentation server Context7 are in use early in phase B, so that its change requests are written, reviewed and recorded the same way each time. **Entry:** CR-035 approved and the signed tag `ak-default-v1.0.1` published. It holds back neither phase B nor A4. **Not in it:** Serena, the TypeScript LSP plugin and the GitHub MCP server; they stay in AK3.
 
@@ -686,3 +688,3 @@ If the owner chooses option (c) at A1.7 (no moves now), A2.1–A2.3 run once aft
 
-**Exit.** ES.1 to ES.4 done before phase B starts. A part that failed or was removed goes back to its original task: the threat note to T2.3, a skill to T4.6, Context7 to T4.8. If the batch is not finished when phase B could start, the owner decides whether phase B waits.
+**Exit.** Before CP-5 each of ES.1 to ES.4 is done, or its part is recorded as removed or deferred with the task that takes it; that record is enough for A4.7. A part that failed or was removed goes back to its original task: the threat note to T2.3, a skill to T4.6, Context7 to T4.8. Phase B does not wait for the batch.
 
@@ -692,3 +694,3 @@ If the owner chooses option (c) at A1.7 (no moves now), A2.1–A2.3 run once aft
 
-**Entry.** Phase A4 is closed: AK Default 2.0 is released and the owner has signed off the closure report (A4.7, MP-D-05). B4.1 and B4.2 do not wait for it (CR-037).
+**Entry.** Phase A3 is closed: AK Default 1.0.1 is published. The file moves of CR-029 are merged, or the owner has postponed them, because the clusters are written against the new files. AK Default 2.0 is not needed (MP-D-06). B4.1 and B4.2 wait for none of these conditions (CR-037).
 
@@ -732,3 +734,3 @@ The batches group the clusters by the specification Parts they edit and keep the
 
-**Exit of phase B.** CP-5 recorded and PREP-10 done. AK-PREP is closed; the build starts at AK0 with the audit of specification 3.0.
+**Exit of phase B.** The closure report of phase A is signed off (A4.7), CP-5 recorded and PREP-10 done. AK-PREP is closed; the build starts at AK0 with the audit of specification 3.0.
 
@@ -792,3 +794,3 @@ Rules for the build that this version adds to section 1:
 
-Owner decision MP-D-03: AK Default 2.0 is finished inside phase A, after 1.0.1 and before phase B. The design pipeline and the frontend kernel are then built once, on 2.0. Version 3.0.0 planned this work as the parallel track T-DS with the task IDs DS2.1 to DS2.6; A4.1 to A4.6 are the same tasks in the same order; A4.0 and A4.7 are new. The design pipeline and the pages of AK6 (T15.1 to T17.2, gate `AK-DESIGN`) are not part of phase A. Maintaining the design system is not design-track work (`AGENTS.md` rule 1), so it does not wait for `DATA_FROZEN`. The content is decided in the R&D rounds R2-34 and R2-37 (D-RD-437, D-RD-490…D-RD-502, D-RD-505, D-RD-506) and stays `PROPOSED` until the design system's own change requests are approved (CONFLICT-RD-49). CR-031 is that change request: it lists each of these decisions that 2.0 adopts, and its approval makes them binding for `design/ak-default/` only. For the rest of AK-Core they stay `PROPOSED` until phase B (rule 5 of section 0). A4.2 to A4.6 start only after that approval.
+Owner decision MP-D-06: AK Default 2.0 runs beside phase B, after 1.0.1, and is released before AK6. The design pipeline and the frontend kernel are then built once, on 2.0. Version 3.0.0 planned this work as the parallel track T-DS with the task IDs DS2.1 to DS2.6; A4.1 to A4.6 are the same tasks in the same order; A4.0 and A4.7 are new. The design pipeline and the pages of AK6 (T15.1 to T17.2, gate `AK-DESIGN`) are not part of this track. Maintaining the design system is not design-track work (`AGENTS.md` rule 1), so it does not wait for `DATA_FROZEN`. The content is decided in the R&D rounds R2-34 and R2-37 (D-RD-437, D-RD-490…D-RD-502, D-RD-505, D-RD-506) and stays `PROPOSED` until the design system's own change requests are approved (CONFLICT-RD-49). CR-031 is that change request: it lists each of these decisions that 2.0 adopts, and its approval makes them binding for `design/ak-default/` only. For the rest of AK-Core they stay `PROPOSED` until phase B (rule 5 of section 0). A4.2 to A4.6 start only after that approval.
 
@@ -803,7 +805,7 @@ Owner decision MP-D-03: AK Default 2.0 is finished inside phase A, after 1.0.1 a
 | A4.6 | Release 2.0.0: full QA gate, independent reviews, owner approval, signed tag `ak-default-v2.0.0`, GitHub Release, artifact sync with proof | OW + CC | Tag and release | The checks of A3.6 to A3.9 on every card of 2.0, with the release bar that the owner sets in A4.1. No approval, tag or publication before A4.4 has passed on the same candidate and A4.5 is done |
-| A4.7 | Closure report of phase A: every exit criterion of A0 to A4 with its evidence, the owner approvals, and what phase B takes over | CC, independent reviewer, OW signs off | Report under `ai/prep/evidence/`, `PD` entry | The reviewer finds evidence for every criterion; the owner's sign-off is recorded |
+| A4.7 | Closure report of phase A, without AK Default 2.0; it does not wait for A4.1 to A4.6: every exit criterion of A0 to A3 and of the open work of phase A (rule 1 of section 0) with its evidence, the owner approvals, and what phase B takes over | CC, independent reviewer, OW signs off | Report under `ai/prep/evidence/`, `PD` entry | The reviewer finds evidence for every criterion; the owner's sign-off is recorded |
 
-**Exit of A4 and of phase A.** A4.6 and A4.7 done; roadmap step 2 closed. Phase B starts then.
+**Exit of A4.** A4.6 done; roadmap step 2 closed. **Exit of phase A.** A4.7 done, before CP-5.
 
-**Effect on the order.** The phase is not sized yet: A4.1 gives its estimate. Until then no date of phase B, CP-5 or AK0 is stated. Each of them moves by the full length of A4, because A4 is no longer parallel (risk PR-17). The entry rule of AK6 does not change: AK6 never starts on 1.0.1.
+**Effect on the order.** The phase is not sized yet: A4.1 gives its estimate. It moves phase B, CP-5 and AK0 only as far as it takes capacity from them. It can hold AK6 back (risk PR-17). The entry rule of AK6 does not change: AK6 never starts on 1.0.1.
 
@@ -831,3 +833,3 @@ How a proof is closed: the Orchestrator runs it at the gate named in the last co
 | RP-14 | Client-facing files never say that AI produces the work and never contain development cost; the word-list check blocks a violation | D-RD-418, D-RD-467 | `AK-READY` |
-| RP-15 | Step 1: AK Default 2.0 is released and the design pipeline uses it. Step 2: the frontend kernel is built on it | MP-D-03 | Step 1 `AK-DESIGN`, step 2 `AK-FRONTEND` |
+| RP-15 | Step 1: AK Default 2.0 is released and the design pipeline uses it. Step 2: the frontend kernel is built on it | MP-D-06 | Step 1 `AK-DESIGN`, step 2 `AK-FRONTEND` |
 | RP-16 | Start rehearsal: the owner starts a new empty project from release 1.0 and takes it through intake, the foundational documents and the first deployment, using only the released tools and guides; every gap becomes a 1.0.x issue | Plan 7, item 1; D-RD-320 | After `AK-1.0`, before the first client project |
@@ -848,3 +850,3 @@ No date is promised in this version. The numbers below show the order of magnitu
 | S1b merge pipeline | 3–5 | INFERENCE; before AK3, off the critical lane |
-| Phase A4, AK Default 2.0 | Not sized | A4.1 gives the estimate. It runs before phase B, so it is not part of the build duration below, but it moves the start of AK0 |
+| Phase A4, AK Default 2.0 | Not sized | A4.1 gives the estimate. It runs beside phase B and the build, so it is not part of the build duration below; it must end before AK6 |
 
```

## 4. Impact

| Area | Effect |
|---|---|
| Phase B, CP-5, AK0 | Start earlier, by the length of A4 less the capacity that 2.0 takes |
| CR-031 (scope of 2.0) | Stays approved. Its assumptions about CR-RD-06, CR-RD-11 and CR-RD-14 can now be checked while 2.0 is built |
| Requirements, gates, prompts, schemas | None |
| First client project | Its preview uses AK Default 1.0.1. A change to 2.0 follows the migration guide (A4.5) |

## 5. Risk and rollback

| Risk | Answer |
|---|---|
| 2.0 is not ready when AK6 is due | PR-17 with a new trigger at the entry of AK4 |
| Two tracks need the owner at the same time | Phase B goes first; one review brief for each batch |
| A phase B decision changes something that 2.0 has already built | PR-18: the affected batch is corrected and approved again before the release |

Rollback: revert the diff. The old order comes back, and work on 2.0 that is done stays valid.

## 6. Options

| Option | Consequence |
|---|---|
| **a (recommended)** The text above | Phase B starts soonest |
| b 2.0 beside phase B, but phase B waits for the closure report of phase A | One phase is closed cleanly before the next; phase B waits for the team tools and the AI setup |
| c Keep the order | Phase B waits for all of 2.0 |

## 7. Verification

After the diff is applied: `node tooling/validators/check-references.mjs` reports no broken link, `grep -n MP-D-06 docs/spec/AK-Core-Master-Implementation-Plan.md` shows section 0, the AK6 entry, DD-07 and sections 13 and 16, and the plan has 106 rows that begin with `| T` and a digit, as before.
