# CR-038 — First client project only: design before the backend

| Field | Value |
|---|---|
| ID | CR-038 |
| Title | For the first client project only, the client picks a home page style and reviews the full UI/UX with mock data before the backend is built |
| Date | 2026-12-22 |
| Author (agent) | Claude Code (Phase A) |
| Status | `PROPOSED`. The owner stated the order on 2026-12-22 (PD-123) and approves this text |
| Class | process + spec-text |
| Sources | Owner message of 2026-12-22 (PD-123); D-RD-163, D-RD-164, D-RD-403; `AK-CORE.md` 2.2 |
| Impacted IDs | `AK-CORE.md` 2.2. No requirement ID. D-RD-163 stays as it is |

## 1. Reason

D-RD-163 allows no UI for the client before the whole backend is finished and verified. The owner wants the first client to see and judge the product early. One written exception keeps the rule clear for every other project.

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

1. **It is used once.** It ends when the first client project reaches `DESIGN_APPROVED`. A second project needs a new change request.
2. **Design only.** The client reviews clickable HTML pages with mock data. No production UI code is written before `BACKEND_REVIEWED` and `DESIGN_APPROVED`; that rule does not change.
3. **Marked as sample.** Every page says that its data is sample data.
4. **Mock data has a shape.** Each page lists the fields it shows, with type and limits. These lists are input for the data model, not a replacement for it.
5. **Changes go through the documents.** What the client changes is written into the PRD and SRS before the data model is frozen.
6. **A second look.** After the backend gate every page is compared with the real API. A difference is fixed in the design, or becomes a change request. `DESIGN_APPROVED` comes only after this check.
7. **The review is not the final approval.** The client still approves the built UI once (D-RD-162).
8. **It does not move the start of client projects.** That stays as decided (MP-D-05).

## 4. Changes

One rule is added to `AK-CORE.md` 2.2. The diff is **not applied**; that happens after the owner's approval.

```diff
diff --git a/AK-CORE.md b/AK-CORE.md
index 4871463..2a5be8e 100644
--- a/AK-CORE.md
+++ b/AK-CORE.md
@@ -284,2 +284,3 @@ Rules:
 - Design may begin before `BACKEND_VERIFIED` because it depends on the frozen data model, the PRD journeys and the draft API catalog — not on finished code. If a design needs an API change, it becomes a change request (P20), never a silent contract edit.
+- **Exception for the first client project only (CR-038):** the design track may start when the client has approved the features, before `DATA_FROZEN`. The client picks one of three home page styles and reviews the full UI/UX as HTML designs with mock data. Every page is compared with the finished API before `DESIGN_APPROVED`. The rule for `FRONTEND_PLAN` does not change.
 - `FRONTEND_PLAN` requires both `BACKEND_REVIEWED` (main track) and `DESIGN_APPROVED` (design track). Static, clearly-marked non-production prototypes for client demos are allowed at any time (BR-02 exception).
```

Not changed: `AGENTS.md` rule 1. It keeps the normal order. In the first project the owner's approval of this request is the written exception (`AK-CORE.md` 0.2, precedence level 1). The register row of D-RD-163 gets no edit either; CR-RD-07 cites this request when it writes the rule into the specification.

## 5. Impact

| Area | Effect |
|---|---|
| Page Map standard (B4.2) | Supports both orders; a project states its order in the first lines of its page map |
| Schedule of that project | The client sees something earlier. Some pages may be corrected after the backend gate |
| Other projects | None |

## 6. Risk and rollback

| Risk | Answer |
|---|---|
| The design shows data that the backend cannot give | Limits 4 and 6 |
| The client takes the mock-up for the finished product | Limit 3, and the PDF "How the work runs" says it |
| The review never ends | Two rounds; a third is a scope decision of the owner |
| The exception becomes a habit | Limit 1 |

Rollback: the project goes back to the normal order; finished designs stay as input.

## 7. Options

| Option | Consequence |
|---|---|
| **a (recommended)** Full UI/UX as clickable HTML designs with mock data | Early view at the lowest cost; the rule on production code stays |
| b The same as a real application with mock data (D-RD-148) before the backend | Closer to the product, but code is written on data that may change |
| c Only the home page style before the backend | Smallest exception; the client judges the pages later |

## 8. Verification

After the diff is applied: `node tooling/validators/check-references.mjs` reports no broken link, and `grep -n CR-038 AK-CORE.md` shows one line in 2.2.

## 9. Decision asked from the owner

1. Approve the exception for the first client project? **a** (recommended) · b · c · no exception
