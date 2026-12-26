# CR-038 — First client project only: design before the backend

| Field | Value |
|---|---|
| ID | CR-038 |
| Title | For the first client project only, the client picks a home page style and reviews the full UI/UX with mock data before the backend is built; the project runs in parallel with AK-Core |
| Date | 2026-12-22 |
| Author (agent) | Claude Code (Phase A) |
| Status | Approved by the owner on 2026-12-22: option a, with the limit on client demos in all other projects and with one addition of his own, the parallel start (limit 8) (PD-123, PD-127). The diffs are applied on the paths after CR-029 (plan version 3.0.3), merged on 2026-12-23 (pull request 26). The review of that text added one line that belongs to them: RP-16 of the plan, the start rehearsal, does not hold up the early project. The patch for `AGENTS.md` is now part of `CR-046-owner.patch`, merged with pull request 32. Limit 9 was added on 2026-12-23 from a decision of the owner (PD-139); CR-046 (PD-150) replaces it, except that nothing about the client enters this repository. The exception is assigned since 2026-12-23 (PD-140) |
| Class | process + spec-text |
| Sources | Owner messages of 2026-12-22 (PD-123, PD-127); D-RD-320, MP-D-05 and PD-032 (start of client projects); D-RD-163, D-RD-164, D-RD-403 (CONFLICT-RD-30), CONFLICT-RD-12; `AK-CORE.md` 2.2; `AGENTS.md` rule 1 |
| Impacted IDs | BR-02 (its exception column points to 2.2); `AK-CORE.md` 2.2; `AGENTS.md` rule 1 (owner patch); plan, MP-D-05 and section 17. Not changed: P1, FR-028, the transition map of 26.1 and prompt P11, because the design track still starts at `DATA_FROZEN`. D-RD-163 and D-RD-320 stay as they are |

## 1. Reason

D-RD-163 allows no UI for the client before the whole backend is finished and verified. The owner wants the first client to see and judge the product early. One written exception keeps the rule clear for every other project. The same project is also planned now and built beside AK-Core, while D-RD-320 lets client projects start only after AK-Core 1.0 and phase D; that needs the same kind of exception.

## 2. The two orders

| Step | Normal order (every other project) | First client project |
|---|---|---|
| 1 | Documents approved | Client approves the features |
| 2 | Backend and data, complete and verified | Page Map and three home page styles |
| 3 | Page Map and three home page styles | The client picks one style |
| 4 | The client picks one style | Full UI/UX with mock data: every page, laptop and phone |
| 5 | Every page designed | The client reviews it; the changes go into the PRD and SRS |
| 6 | UI built, client approves it | Backend and data, complete and verified |
| 7 | Connection, tests, release | Designs checked against the finished API; UI built; client approves it |
| 8 | — | Connection, tests, release |

## 3. Limits of the exception

1. **It is used once, and the owner assigns it.** Without an entry of the owner in the decision log of AK-Core (`ai/prep/DECISIONS.md`; if the log moves, its new place) nobody may use it. The entry says "the exception of CR-038 is assigned", with the date and without a name; which project it is stands only in the private records of the owner and in the project's own repository. A copy of the template does not carry the exception with it.
   - The project's own approval record holds the same assignment. An agent that finds only one of the two records treats the project as one without the exception.
   - The entry stays open for that project until its `DESIGN_APPROVED`, then the owner closes it. Two open entries at the same time are not possible.
   - The first entry uses the exception up for good. Cancelling the project, going back to the normal order or closing the entry does not free it again.
   - Any other project needs a new change request.
2. **A preview, and in this order.** The client reviews clickable HTML prototypes with mock data. In the state file the design track stays `NOT_STARTED`; the preview is recorded as documents and files of the requirements phase and ends before `DOCS-REVIEW` is requested. So the gates that exist keep the backend waiting, and the gate engine needs no change. Its prompts are those of the Page Map standard (B4.2); P11 and P31 to P34 stay in the design track. When the data model is frozen, the design track starts as usual and takes the pages as input. The backend starts after the review and not beside it. No production UI code is written before `BACKEND_REVIEWED` and `DESIGN_APPROVED`; that rule does not change.
3. **Marked as sample.** Every page says that its data is sample data.
4. **Mock data has a shape.** Each page lists the fields it shows, with type and limits. These lists are input for the data model, not a replacement for it.
5. **Changes go through the documents.** What the client changes is written into the PRD and SRS before the data model is frozen.
6. **A second look.** After the backend gate every page is compared with the real API. A difference is fixed in the design, or becomes a change request that is decided. `DESIGN_APPROVED` comes only when no difference is open.
7. **The review is not the final approval.** The client still approves the built UI once (D-RD-162).
8. **It starts early, and only this one.** The first client project is planned now and built in parallel with AK-Core, in a private copy that is made at build time, after its TRD. D-RD-320 and MP-D-05 stay for every other project: none starts before AK-Core 1.0 and phase D.
   - AK-Core stays public: no name, data or rule of the client comes into it. Until the private copy exists, the documents, the preview and the approval record of the project are kept in a private place outside AK-Core; then they move into the copy.
   - The rule on the golden reference does not change: it is the first new client project after 1.0 (`AK-CORE.md` D1, BRS CON-07 and AS-04), so not this one.
   - Planning may go on now. The preview (steps 2 to 5) also needs the two records of limit 1.
9. **General work is done in AK-Core first (owner, 2026-12-23, PD-139).**
   - A general feature that the project needs and AK-Core lacks is built and released in AK-Core first, by the normal rules of AK-Core.
   - The private copy has AK-Core as its upstream remote. It merges that release on a branch of its own; the tests run, then the owner merges. This is plain Git until `ak sync` exists.
   - What is only for the client stays in the private copy, in a folder of its own. Files of AK-Core are never edited there.
   - Design comes first: the TRD is not written now, and the copy is made after it.
   - For this project this replaces the order of `AK-CORE.md` 10.1 and Part 28, where a pack is built in the project and harvested later (CONFLICT-PREP-032). For every other project that order stays.

## 4. Changes

One rule is added to `AK-CORE.md` 2.2, and the exception column of BR-02 points to it. The plan gets the early start in MP-D-05 and in section 17. The diff is **not applied**; that happens in a pull request of its own. If the file moves of CR-029 come first, the paths in the diff are written again, and the owner sees the new diff before it is applied.

```diff
diff --git a/AK-CORE-BRS.md b/AK-CORE-BRS.md
index d6ac6bf..aff041d 100644
--- a/AK-CORE-BRS.md
+++ b/AK-CORE-BRS.md
@@ -151,3 +151,3 @@ Capability packs (`AK-CORE.md` Part 10): multi-tenancy activation, booking, tick
 | BR-01 | AK-Core stays project-agnostic and market-neutral; nothing specific to a client project is stored in AK-Core | A payment adapter is generic; a client's price list is not | None |
-| BR-02 | Backend and data first: no production UI work (`FRONTEND_PLAN` onward) before `BACKEND_REVIEWED` (owner-approved `BACKEND_VERIFIED`) and `DESIGN_APPROVED`; design work starts once the data model is frozen | Design track runs in parallel with backend build after `DATA_FROZEN` | Static, clearly-marked non-production prototypes for client demos |
+| BR-02 | Backend and data first: no production UI work (`FRONTEND_PLAN` onward) before `BACKEND_REVIEWED` (owner-approved `BACKEND_VERIFIED`) and `DESIGN_APPROVED`; design work starts once the data model is frozen | Design track runs in parallel with backend build after `DATA_FROZEN` | Static, clearly-marked non-production prototypes for client demos, with the content that `AK-CORE.md` 2.2 allows |
 | BR-03 | Every significant change is reviewed by a different agent or human than its author | Codex reviews a Claude Code backend diff | Trivial formatting changes |
diff --git a/AK-CORE.md b/AK-CORE.md
index 4871463..8e6bd1f 100644
--- a/AK-CORE.md
+++ b/AK-CORE.md
@@ -284,3 +284,4 @@ Rules:
 - Design may begin before `BACKEND_VERIFIED` because it depends on the frozen data model, the PRD journeys and the draft API catalog — not on finished code. If a design needs an API change, it becomes a change request (P20), never a silent contract edit.
-- `FRONTEND_PLAN` requires both `BACKEND_REVIEWED` (main track) and `DESIGN_APPROVED` (design track). Static, clearly-marked non-production prototypes for client demos are allowed at any time (BR-02 exception).
+- **Exception for one project, the first client project (CR-038): a client preview before the backend.** It is valid only while two records exist: an open entry in the owner's decision log of AK-Core, and the same assignment in the project's own approval record; without both, a project counts as having no entry. The order is then fixed: (1) the client approves the features; (2) Page Map and three home page styles; (3) the client picks one style; (4) the full UI/UX as static, clearly marked HTML prototypes with mock data, each page with a field list; (5) the client reviews all of it, and the changes go into the PRD and SRS; (6) only then the backend starts, with data modeling. Steps 1 to 5 end before `DOCS-REVIEW` is requested, so the gates of the main track keep this order. Steps 2 to 5 follow the Page Map standard; prompts P11 and P31 to P34 run only inside the design track. The steps are prototypes for a client demo (BR-02) and not the design track: that track stays `NOT_STARTED` until `DATA_FROZEN`, then takes these pages as its input and passes each of its gates. They are not the approval of the product, and no production UI code is written in them. After `BACKEND_REVIEWED` every page is compared with the finished API; `DESIGN_APPROVED` needs that comparison with no difference open: the design is corrected, or a change request (P20) is decided. The first entry uses the exception up. Every project without an open entry, also this one before its entry or after a rollback, shows its client no page of the product before `BACKEND_REVIEWED` (D-RD-163). Until then a client demo shows the generic AK Default showcase only (D-RD-403).
+- `FRONTEND_PLAN` requires both `BACKEND_REVIEWED` (main track) and `DESIGN_APPROVED` (design track). Static, clearly-marked non-production prototypes for client demos are allowed at any time (BR-02 exception), with the content that the rule above allows.
 - Parallel work is allowed inside a state (e.g., backend modules in parallel worktrees), never across a gate.
diff --git a/AK-Core-Master-Implementation-Plan.md b/AK-Core-Master-Implementation-Plan.md
index d243755..96ff121 100644
--- a/AK-Core-Master-Implementation-Plan.md
+++ b/AK-Core-Master-Implementation-Plan.md
@@ -82,3 +82,3 @@ Owner decisions already taken for this plan (19 and 20 December 2026; recorded i
 | MP-D-04 | Release bar of AK Default 1.0.1 (PD-031) | Zero open findings, minor included. After three review rounds with a finding still open, the work stops and the owner is asked | Section 12.3; DD-12 closed |
-| MP-D-05 | When phase B starts, and when a client project may start (PD-032) | Phase B after A4 closes. No client project before all 30 modules, release 1.0 and phase D are finished | Sections 13 and 17 |
+| MP-D-05 | When phase B starts, and when a client project may start (PD-032) | Phase B after A4 closes. No client project before all 30 modules, release 1.0 and phase D are finished. One exception, for one project, the early project of CR-038: it is planned now and built in parallel with AK-Core, in a private copy made at build time after its TRD | Sections 13 and 17 |
 
@@ -834,3 +834,3 @@ How a proof is closed: the Orchestrator runs it at the gate named in the last co
 
-After phase D the first client project starts from the release (D-RD-320). A module is called field-proven only after a project reached production with it (D-RD-328); that label is earned in client projects and is not a condition of phase D.
+After phase D the first new client project starts from the release (D-RD-320). It is the golden reference; the early project of CR-038 (MP-D-05) is not. A module is called field-proven only after a project reached production with it (D-RD-328); that label is earned in client projects and is not a condition of phase D.
 
```

The register rows of D-RD-163 and D-RD-320 get no edit; CR-RD-07 cites this request when it writes the rule into the specification.

**How it fits with the other rules.** Three texts speak about early design today, and they do not say the same:

| Text | Says today | In the project with an open entry | In every project without one |
|---|---|---|---|
| `AK-CORE.md` 2.2 and 26.1, FR-028, `AGENTS.md` rule 1 | The design track starts at `DATA_FROZEN` | The same. Steps 2 to 5 are a preview before it and not part of the track | No change by this request. CR-RD-07 moves the start to the backend gate (CONFLICT-RD-12) |
| D-RD-163, `PROPOSED` | No UI for the client before the whole backend is verified | Does not apply to steps 2 to 5 | Stays |
| BR-02 and `AK-CORE.md` 2.2, "prototypes for client demos are allowed at any time" | Demos at any time | The preview is such a prototype, with a fixed order and a second look | A demo shows the generic AK Default showcase and no page of the project (D-RD-403, CONFLICT-RD-30). The end of the new rule says so, because the sentence on demos would otherwise be a way around D-RD-163 |

`AGENTS.md` is a protected file, so no agent edits it. The agent prepares a patch that the owner applies. Sentence at the end of rule 1:

> A client preview before `DATA_FROZEN` is allowed for one project only, under `AK-CORE.md` 2.2, "Exception for one project": it needs an open entry of the owner (CR-038).

The patch is `docs/change-requests/CR-038-owner.patch`. It has one more sentence, at the end of rule 10, because the owner decided it on the same day (PD-130): "Arabic sentences are allowed in test data and samples only." It touches no line of `CR-029-owner.patch`, so the order of the two does not matter.

## 5. Impact

| Area | Effect |
|---|---|
| Page Map standard (B4.2) | Supports both orders; a project states its order in the first lines of its page map |
| Schedule of that project | The client sees something earlier. Some pages may be corrected after the backend gate |
| AK-Core | The parallel work takes capacity from it. The forecast at checkpoint CP-5 counts that |
| Other projects | None |

## 6. Risk and rollback

| Risk | Answer |
|---|---|
| The design shows data that the backend cannot give | Limits 4 and 6 |
| The client takes the mock-up for the finished product | Limit 3, and the PDF "How the work runs" says it |
| The review never ends | Two rounds; a third is a scope decision of the owner |
| The private copy is made before AK-Core is finished, so modules and the gate engine can be missing in it | Missing general parts: limit 9, they are built and released in AK-Core first, so the project can have to wait for a release. Still open, a proposal of the agent: the owner checks a gate by hand while no engine checks it; he decides on this before the copy is made |
| Client data comes back into the public repository | Limits 8 and 9 and BR-01. General work is written in AK-Core from the start, without client data; nothing is copied back from the private copy |
| The exception becomes a habit, or two projects call themselves the first | Limit 1: without the entry of the owner there is no preview. The early start (limit 8) is for this one project only |

**What the approval also puts into force:** D-RD-163 and D-RD-403 are `PROPOSED` in the register, and the end of the new rule makes both valid before CR-RD-07. For D-RD-163 that follows the owner's words "the rule stays for every other project". The limit on demos (D-RD-403) was a proposal of the agent; the owner approved it (PD-127). It ends for a project at `BACKEND_REVIEWED`, the owner's gate. CR-RD-07 can still write both out in full.

Rollback: the owner closes the entry and the project goes back to the normal order; finished designs stay as input. The exception stays used up. The early start (limit 8) is a decision of its own and stays until the owner changes it.

## 7. Options

| Option | Consequence |
|---|---|
| **a (recommended)** Full UI/UX as clickable HTML designs with mock data | Early view at the lowest cost; the rule on production code stays |
| b The same as a real application with mock data (D-RD-148) before the backend | Closer to the product, but production code is written on data that may change. The text above does not allow it: this option needs a new version of this request |
| c Only the home page style before the backend | Smallest exception; the client judges the pages later |

## 8. Verification

After the diff is applied: `node tooling/validators/check-references.mjs` reports no broken link, `grep -n CR-038 docs/spec/core/part-02-lifecycle.md` shows one line in 2.2, the exception column of BR-02 names 2.2, `grep -n CR-038 docs/spec/AK-Core-Master-Implementation-Plan.md` shows the header, MP-D-05 and section 17, and after the owner's patch `grep -n CR-038 AGENTS.md` shows one line in rule 1.

## 9. Decision of the owner

2026-12-22: **a**, clickable HTML prototypes with mock data, with the limit on client demos in all other projects, and with the addition in limit 8 (PD-127). The entry that assigns the preview (limit 1) is a separate step and is not made yet; the planning does not wait for it. The first paragraph of limit 8 sums up the owner's decision, and "AK-Core stays public" with no client name or data is his too. That the decision also changes MP-D-05 and section 17 of the plan, and the other sentences under limit 8, are the agent's application of it; the owner reads them before the merge.
