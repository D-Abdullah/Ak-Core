# CR-037 — Plan tasks B4.1 and B4.2 come first

| Field | Value |
|---|---|
| ID | CR-037 |
| Title | The document standards (B4.1) and the Page Map standard (B4.2) are written now, before the rest of phase B |
| Date | 2026-12-22 |
| Author (agent) | Claude Code (Phase A) |
| Status | Approved by the owner on 2026-12-22: option a (PD-120, PD-126). The diff is applied to the plan (version 3.0.3) on the paths after CR-029, merged on 2026-12-23 (pull request 26). The standards are in their own pull requests |
| Class | process |
| Sources | Owner message of 2026-12-22 (PD-120); plan tasks B4.1 and B4.2; STATUS roadmap steps 3 and 4 |
| Impacted IDs | Plan: rule 1 of section 0, section 13 (entry, B4.1, B4.2). No requirement ID |

## 1. Reason

The owner wants the standards for the foundational documents and for the page map first. The plan puts both in the last batch of phase B, after AK Default 2.0. Without a change the plan and the work contradict each other.

## 2. What moves and what does not

| Item | Today | With this request |
|---|---|---|
| B4.1, document standards | Phase B, batch 4 | Now, beside phase A |
| B4.2, Page Map standard | Phase B, batch 4 | Now, beside phase A |
| Every other task, gate and order | — | No change. Phase B still starts after A4.7. The acceptance checks of B4.1 and B4.2 stay word for word |
| Templates (T5.6, T5.7), page-map builder and trial pages (AK6) | AK4 and AK6 | No change |
| CR-RD-02 and CR-RD-14 | Phase B, batches 1 and 4 | No change. They take the standards over as specification text |

**Status of the result.** Both tasks were planned as text inside CR-RD-02 and CR-RD-14, which are not written yet. The standards are therefore separate files under `docs/standards/` with the status `PROPOSED`. They use R&D decisions that are also still `PROPOSED`. Approving this request, or merging the standards, does not approve those decisions and does not change the specification. Where a standard differs from `AK-CORE.md`, it says so, and `AK-CORE.md` wins until CR-RD-14 is approved.

## 3. Changes

The plan is the only specification file that changes. The diff is **not applied**; that happens in a pull request of its own, together with the next version number of the plan. If the file moves of CR-029 come first, the path in the diff is written again, and the owner sees the new diff before it is applied.

```diff
diff --git a/AK-Core-Master-Implementation-Plan.md b/AK-Core-Master-Implementation-Plan.md
index d243755..b3d591a 100644
--- a/AK-Core-Master-Implementation-Plan.md
+++ b/AK-Core-Master-Implementation-Plan.md
@@ -67,3 +67,3 @@ Rules that hold in every phase:
 
-1. **Order.** A0 → A1 → A2 → A3 → A4 → B is sequential (owner direction, PD-022 and PD-032). Two tasks and one small batch are exceptions. The early starter batch (12.4, CR-035) runs beside A4 after the release of AK Default 1.0.1. A2.5 (leaked token, signing key) waits for nothing and is the first owner step of phase A. A4.0 (the decision on CR-030 and the merge of the option that the owner chooses) comes right after pull request 1 of the tidy, before A1.6: it changes the rules of tasks in A1, A2 and A3. The tasks done before it (A0.4, A1.3 to A1.5b) rest on the owner decisions PD-024, PD-026 and PD-029; A1.4 closes only after it. S1b and B may overlap each other. C starts only after CP-5 and PREP-10. S1b is not an entry criterion of AK0; it must be live before AK3, and until it is live the owner merges.
+1. **Order.** A0 → A1 → A2 → A3 → A4 → B is sequential (owner direction, PD-022 and PD-032). Four tasks and one small batch are exceptions. B4.1 and B4.2 (the document standards and the Page Map standard) come first, beside phase A (CR-037); the order, the entry conditions and the gates of all other tasks stay as they are. The early starter batch (12.4, CR-035) runs beside A4 after the release of AK Default 1.0.1. A2.5 (leaked token, signing key) waits for nothing and is the first owner step of phase A. A4.0 (the decision on CR-030 and the merge of the option that the owner chooses) comes right after pull request 1 of the tidy, before A1.6: it changes the rules of tasks in A1, A2 and A3. The tasks done before it (A0.4, A1.3 to A1.5b) rest on the owner decisions PD-024, PD-026 and PD-029; A1.4 closes only after it. S1b and B may overlap each other. C starts only after CP-5 and PREP-10. S1b is not an entry criterion of AK0; it must be live before AK3, and until it is live the owner merges.
 2. **Named owner stops.** The owner decides at the stops named in each phase (rows with executor `OW`) and nowhere else. Every stop comes with a review brief of one screen in the format of D-RD-471: what changed in three lines, what was verified with evidence, three to seven points that need the owner's eye, the risks, and the options with the recommendation first (D-RD-421).
@@ -692,3 +692,3 @@ If the owner chooses option (c) at A1.7 (no moves now), A2.1–A2.3 run once aft
 
-**Entry.** Phase A4 is closed: AK Default 2.0 is released and the owner has signed off the closure report (A4.7, MP-D-05).
+**Entry.** Phase A4 is closed: AK Default 2.0 is released and the owner has signed off the closure report (A4.7, MP-D-05). B4.1 and B4.2 do not wait for it (CR-037).
 
@@ -725,4 +725,4 @@ The batches group the clusters by the specification Parts they edit and keep the
 | B4 | Batch 4, same method | as B1 | as B1 | as B1 |
-| B4.1 | Roadmap step 3, document standards: one standard per document type (client file, BRS, PRD, SRS, TRD, ADR) with its structure, required IDs, quality checklist and a filled generic sample, as specification text inside CR-RD-14 and CR-RD-02 | CC + subagents | Standards text; samples | Independent review passes; the owner decides with the batch; the templates are built at T5.6 and T5.7 |
-| B4.2 | Roadmap step 4, page-map prompt standards: the prompt core, its adapters and one master prompt per platform profile (D-RD-121 to D-RD-123), as specification text inside CR-RD-14 | CC + subagents | Standards text; master prompts | Independent review passes; the owner decides with the batch; the page-map builder and the trial pages are built in AK6 |
+| B4.1 | Roadmap step 3, document standards: one standard per document type (client file, BRS, PRD, SRS, TRD, ADR) with its structure, required IDs, quality checklist and a filled generic sample. Now as separate `PROPOSED` files under `docs/standards/` (CR-037); CR-RD-14 and CR-RD-02 take them over as specification text | CC + subagents | Standards text; samples | Independent review passes; the owner decides with the batch; the templates are built at T5.6 and T5.7 |
+| B4.2 | Roadmap step 4, page-map prompt standards: the prompt core, its adapters and one master prompt per platform profile (D-RD-121 to D-RD-123). Now as separate `PROPOSED` files under `docs/standards/page-map/` (CR-037); CR-RD-14 takes them over as specification text | CC + subagents | Standards text; master prompts | Independent review passes; the owner decides with the batch; the page-map builder and the trial pages are built in AK6 |
 | B5 | Decide the ADR that isolates unattended runs (from A2.7) | OW | Accepted ADR, or the recorded decision to keep runs attended | Entry criterion of AK0 is settled |
```

The diff is taken on `main` at `a89d40d`, with the paths from before CR-029; it was applied to `docs/spec/AK-Core-Master-Implementation-Plan.md`. The diff in section 13 of CR-036 changes rule 1 too. Whichever is applied second is written again on top of the first; the two do not disagree in content.

## 4. Impact

| Area | Effect |
|---|---|
| Requirements, gates, prompts, schemas | None. The owner merges the standards like any other pull request; that decides nothing about the specification, which he decides with batch 4 |
| Files | New files under `docs/standards/` only, in pull requests of their own from `main` |
| `design/ak-default/` | Not touched |
| Phase B | Batch 4 gets smaller. CR-RD-14 checks the standards against its final decisions |
| AS.1 and the parked items | Stay as they are |

## 5. Risk and rollback

| Risk | Answer |
|---|---|
| A later decision in phase B changes a rule that a standard uses | Each standard names the decision IDs it uses, so the affected lines can be found |
| A `PROPOSED` standard is used as if it were approved | The status is in the header of every file |
| The work delays the approved order | One heavy job at a time. The order after it is in PD-122 |

Rollback: revert the plan diff. The standards stay as input for batch 4.

## 6. Options

| Option | Consequence |
|---|---|
| **a (recommended)** Move B4.1 and B4.2 only | The standards are ready early. CR-RD-14 adopts them later |
| b Move them and draft CR-RD-02 and CR-RD-14 now | The specification text is ready too, but two large requests come before AK Default 2.0 |
| c Keep the order | The standards come at the end of phase B |

## 7. Verification

After the diff is applied: `node tooling/validators/check-references.mjs` reports no broken link, and `grep -n CR-037 docs/spec/AK-Core-Master-Implementation-Plan.md` shows the header, rule 1, the entry of section 13 and the two task rows.

## 8. Decision of the owner

2026-12-22: **a**. B4.1 and B4.2 come first, the rest of the plan stays (PD-126).
