# CR-038 — First client project only: design before the backend

| Field | Value |
|---|---|
| ID | CR-038 |
| Title | For the first client project only, the client picks a home page style and reviews the full UI/UX with mock data before the backend is built |
| Date | 2026-12-22 |
| Author (agent) | Claude Code (Phase A) |
| Status | `PROPOSED`. The owner stated the order on 2026-12-22 (PD-123). His approval of this text is open |
| Class | process + spec-text |
| Sources | Owner message of 2026-12-22 (PD-123); D-RD-163, D-RD-164, D-RD-403 (CONFLICT-RD-30), CONFLICT-RD-12; `AK-CORE.md` 2.2; `AGENTS.md` rule 1 |
| Impacted IDs | `AK-CORE.md` 2.2; `AGENTS.md` rule 1 (owner patch). No requirement ID. D-RD-163 stays as it is |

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

1. **It is used once, and the owner assigns it.** Without an entry of the owner in `ai/prep/DECISIONS.md` (later the approval record of the project) nobody may use it. The entry says "the exception of CR-038 is assigned", with the date and without a name; which project it is stands only in the private records of the owner and in the project's own repository. A copy of the template does not carry the exception with it.
   - The entry stays open for that project until its `DESIGN_APPROVED`, then the owner closes it. Two open entries at the same time are not possible.
   - The first entry uses the exception up for good. Cancelling the project, going back to the normal order or closing the entry does not free it again.
   - Any other project needs a new change request.
2. **Design only, and in this order.** The client reviews clickable HTML prototypes with mock data. The backend starts after that review and not beside it. No production UI code is written before `BACKEND_REVIEWED` and `DESIGN_APPROVED`; that rule does not change.
3. **Marked as sample.** Every page says that its data is sample data.
4. **Mock data has a shape.** Each page lists the fields it shows, with type and limits. These lists are input for the data model, not a replacement for it.
5. **Changes go through the documents.** What the client changes is written into the PRD and SRS before the data model is frozen.
6. **A second look.** After the backend gate every page is compared with the real API. A difference is fixed in the design, or becomes a change request that is decided. `DESIGN_APPROVED` comes only when no difference is open.
7. **The review is not the final approval.** The client still approves the built UI once (D-RD-162).
8. **It does not move the start of client projects.** That stays as decided (MP-D-05).

## 4. Changes

One rule is added to `AK-CORE.md` 2.2. The diff is **not applied**; that happens after the owner's approval.

```diff
diff --git a/AK-CORE.md b/AK-CORE.md
index 4871463..6b19cd1 100644
--- a/AK-CORE.md
+++ b/AK-CORE.md
@@ -284,2 +284,3 @@ Rules:
 - Design may begin before `BACKEND_VERIFIED` because it depends on the frozen data model, the PRD journeys and the draft API catalog — not on finished code. If a design needs an API change, it becomes a change request (P20), never a silent contract edit.
+- **Exception for one project, the first client project (CR-038).** It is valid only while the owner's decision log holds an open entry that assigns it to that project. The order is then fixed: (1) the client approves the features; (2) Page Map and three home page styles; (3) the client picks one style; (4) the full UI/UX as clearly marked HTML prototypes with mock data, each page with a field list; (5) the client reviews all of it, and the changes go into the PRD and SRS; (6) only then the backend starts, with data modeling. Steps 2 to 5 run before `DATA_FROZEN` and are not the approval of the product. No production UI code is written before `BACKEND_REVIEWED` and `DESIGN_APPROVED`. After `BACKEND_REVIEWED` every page is compared with the finished API; `DESIGN_APPROVED` needs that comparison with no difference open: the design is corrected, or a change request (P20) is decided. The first entry uses the exception up. Every project without an open entry, also this one before its entry or after a rollback, shows its client no page of the product before the whole backend is verified (D-RD-163). Until then a client demo shows the generic AK Default showcase only (D-RD-403), also under the BR-02 exception in the next rule.
 - `FRONTEND_PLAN` requires both `BACKEND_REVIEWED` (main track) and `DESIGN_APPROVED` (design track). Static, clearly-marked non-production prototypes for client demos are allowed at any time (BR-02 exception).
```

The register row of D-RD-163 gets no edit; CR-RD-07 cites this request when it writes the rule into the specification.

**How it fits with the other rules.** Three texts speak about early design today, and they do not say the same:

| Text | Says today | In the project with an open entry | In every project without one |
|---|---|---|---|
| `AK-CORE.md` 2.2 and `AGENTS.md` rule 1 | The design track starts at `DATA_FROZEN` | Steps 2 to 5 run before it | No change by this request. CR-RD-07 moves the start to the backend gate (CONFLICT-RD-12) |
| D-RD-163, `PROPOSED` | No UI for the client before the whole backend is verified | Does not apply to steps 2 to 5 | Stays |
| `AK-CORE.md` 2.2, "prototypes for client demos are allowed at any time" | Demos at any time | Not needed, the exception covers it | A demo shows the generic AK Default showcase and no page of the project (D-RD-403, CONFLICT-RD-30). The end of the new rule says so, because the sentence on demos would otherwise be a way around D-RD-163 |

`AGENTS.md` is a protected file, so no agent edits it. If the owner approves this request, the agent prepares a patch that he applies. Proposed sentence at the end of rule 1:

> The one exception is `AK-CORE.md` 2.2, "Exception for one project": it needs an open entry of the owner (CR-038).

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
| The exception becomes a habit, or two projects call themselves the first | Limit 1: no entry of the owner, no exception |

**One point to know before approving:** D-RD-163 and D-RD-403 are `PROPOSED` in the register, and the end of the new rule puts both into force before CR-RD-07. For D-RD-163 that follows the owner's words "the rule stays for every other project". The limit on demos (D-RD-403) is a proposal of the agent and needs the owner's approval: without it the sentence on demos stays open as a way around the rule. It ends for a project when its backend is verified. CR-RD-07 can still write both out in full.

Rollback: the owner closes the entry and the project goes back to the normal order; finished designs stay as input. The exception stays used up.

## 7. Options

| Option | Consequence |
|---|---|
| **a (recommended)** Full UI/UX as clickable HTML designs with mock data | Early view at the lowest cost; the rule on production code stays |
| b The same as a real application with mock data (D-RD-148) before the backend | Closer to the product, but production code is written on data that may change. The text above does not allow it: this option needs a new version of this request |
| c Only the home page style before the backend | Smallest exception; the client judges the pages later |

## 8. Verification

After the diff is applied: `node tooling/validators/check-references.mjs` reports no broken link, `grep -n CR-038 AK-CORE.md` shows one line in 2.2, and after the owner's patch `grep -n CR-038 AGENTS.md` shows one line in rule 1.

## 9. Decision asked from the owner

1. Approve the exception for the first client project, with the limit on client demos in all other projects (section 6)? **a** (recommended) · b · c · no exception
