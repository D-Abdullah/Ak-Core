# Sample: TRD

Invented client, product and numbers. Standard: [../05-trd.md](../05-trd.md). It follows the [SRS sample](04-srs.sample.md) and shows the parts around "Reserve a tool". Rows that repeat a pattern are cut and say so.

```markdown example
# Technical Requirements Document: Toolshelf

Version 1.0 · 12 February 2027 · Owner: project owner · Status: reviewed · Follows: SRS 1.0

## 0. Decision digest

1. Kernel defaults everywhere, except the lines below.
2. The database itself refuses overlapping items (ADR-0001). One-way door: no.
3. Gated kernel modules switched on: Localization, Files & Media, Notifications (email only), Realtime, Web Push
   & PWA (only installation and the offline page).
4. Not switched on: Payments, Search, CMS, AI.
5. Extra infrastructure: none.
6. Effect on running cost: none, inside the range of the client file.
7. Open: the backup restore has not been tried yet; date in section 14.

## 2. Quality goals

| Rank | From | Scenario |
|---|---|---|
| 1 | FR-003 | Two members send a reservation for one tool in the same moment, in normal operation; one is stored, one is refused; 100 of 100 tries |
| 2 | SEC-01 | A member asks for a foreign item; the API answers as for an unknown one; every operation, every role |
| 3 | NFR-01 | 50 requests a second at the opening; p95 at most 300 ms |
| 4 | NFR-02 | One container stops; the next one answers; at most 3.6 hours lost in a month of 30 days |
| 5 | CON-02 | A page is opened in Arabic; layout, days and messages are right-to-left; every page |

## 3. Context

Member and visitor → public site and web app → API → database.
Desk staff → admin app → API. Worker → email service.
The email service is the only outside system (IR-02).

## 5. Building blocks

| Part | Owns | Needed by |
|---|---|---|
| MOD-01 catalog | Tools, photos, state of a tool | FEAT-01 |
| MOD-02 lending | Items, free days, lending rules | FEAT-02, FEAT-03, FEAT-05 |
| K09 Localization | Languages, translated content | CON-02 |
| K10 Files & Media | Tool photos | FEAT-01 |
| K11 Notifications | Emails, tries, templates | FEAT-04, IR-02 |
| K15 Realtime, Web Push & PWA | Installation, offline page | PRD section 8 |

Core kernel modules are on by default and are not listed. MOD-02 asks MOD-01 "is this tool on the shelf?" through
its public interface and never reads its tables (ARCH-01).

| ID | Rule | Guard |
|---|---|---|
| ARCH-01 | A module does not read the tables of another module | Import and query check in the pipeline |
| ARCH-02 | All days are computed in one place with the workshop's time zone | Lint rule: no other use of the system clock in MOD-02 |

## 6. Runtime: two members, one tool

1. Web app of A and web app of B send "reserve" with their own request keys.
2. The API checks the decision table of FR-002 for each. Both see "free".
3. Both write the item in a transaction.
4. The database accepts the first. The second write fails on the rule of ADR-0001.
5. The API turns that failure into ERR-RSV-TAKEN and looks up the next pick-up day.
6. The web app of B shows the message and the next day; B's choice of tool is kept.

Failing branch: if the connection breaks after step 4, the app sends the same request key again. The winner gets the
reservation that was made, after sign-in and rights are checked again. The loser is checked again from the start, because a refusal is not remembered. The request key
is stored in the same transaction as the item, with caller, tool, day and member.

## 7. Data

ENT-02 items · owner MOD-02 · from DR-01

| Column | Type | Note |
|---|---|---|
| id | uuid (version 7) | |
| tenant_id | uuid | Kernel rule |
| tool_id | uuid | Reference to MOD-01 by ID |
| member_id | uuid, can be empty | Empty only when the state is returned, cancelled or released (check). Emptied 24 months after the end, or when the account is deleted |
| pickup_day, due_day | date | The promise. An early return does not change them |
| held_days | daterange | What is really blocked: pick-up day to last held day, both included |
| handed_out_at, returned_at | timestamptz, can be empty | Real times; FR-010, FR-011 |
| state | text with a check on the five states | reserved, on_loan, returned, cancelled, released |
| extended | boolean | One extension at most |

| Must always hold | Enforced by | Not covered there |
|---|---|---|
| No two members hold one tool on one day (FR-003) | Database rule, ADR-0001 | A tool that is still out after its due day: FR-007, checked by the API |
| At most three open items; up to five for a course leader with a recorded exception (BR-02) | API, with a lock on the member's row in the same transaction | — |

Early return (FR-011): one transaction sets state, returned_at and the new end of held_days. The rule of ADR-0001 looks at
held_days, so the days after the return are free at once, and due_day still says what was agreed.

Closing a day (FR-005) and a paper loan (FR-010) lock the same row of that desk day. So a paper loan is saved before the
day is closed, or refused after it. A reserved item keeps its days and its member until then.

Growth: 1,200 loans a month in the busy case is 43,200 items in three years. No partitions.

## 8. API

| ID | Operation | Role | Request key | Errors | From |
|---|---|---|---|---|---|
| API-01 | GET /api/v1/tools/{id}/free-days | Everybody | — | ERR-TOOL-UNKNOWN | FR-001, FR-007 |
| API-02 | POST /api/v1/items | Member (own), staff, manager | Required | Decision table of FR-002 | FR-002, FR-003, SEC-02 |
| API-03 | GET /api/v1/items/{id} | Member (own), staff, manager | — | ERR-ITEM-UNKNOWN | SEC-01 |
| API-04 | POST /api/v1/items/{id}/return | Staff, manager | Not needed: the second call changes nothing | ERR-ITEM-STATE, ERR-ITEM-UNKNOWN | FR-011 |
| API-05 | POST /api/v1/items/{id}/paper-loan | Staff, manager | Not needed: the second call changes nothing | ERR-ITEM-STATE, ERR-ITEM-UNKNOWN | FR-010 |
| API-06 | POST /api/v1/desk-days/{day}/close | Staff, manager | Not needed: the second call changes nothing | ERR-DAY-OPEN | FR-005 |

(Cancel, extend, move and hand out follow the same pattern and are cut.)

## 9. Web front end

| App | Rendering | Offline and installation |
|---|---|---|
| Public site | On the server, for search engines | Not installed |
| Web app | In the browser after sign-in | Can be installed. Offline shows "My tools" as last seen, with the time, and no button that needs the network |
| Admin | In the browser | Needs the network; staff use paper when it is down (client file, "What if") |

## 11. Outside services

| Service | Time limit | Tries | When it is down | Way out |
|---|---|---|---|---|
| Email | 5 seconds | Growing pauses: a receipt for 24 hours, a reminder until 18:00 of the same day; delivery reports are read until then | Reservation stays valid; a reminder without the report "delivered" goes to the list "Please call" | Another adapter of K11 |

## 13. Performance

Load on the opening day: ASSUMPTION 300 members in the first hour, 10 requests each = 3,000 an hour, on average 0.83 a
second. Busiest second: ASSUMPTION six times the average = 5 requests, all kinds together. The target of 50
a second in NFR-01 is ten times that, and the test sends only reservations, the most expensive kind. A tool has room for
eight reservations in 61 days, so 30,000 successful ones need at least 3,750 tools; the test has 5,000.
Budget of FR-002 (p95): network inside the server 10 ms, checks 60 ms, write 50 ms, answer 30 ms = 150 ms of 300 ms.

## 14. Reliability

Kernel backup. Values for this project: at most 15 minutes of data lost, back within 4 hours.
Restore test: planned for 20 April 2027, NOT RUN.

## 16. Testing

| ID | Level | Proves |
|---|---|---|
| TST-01 | API test with a real database | ACC-01, ACC-07 |
| TST-02 | API test | ACC-02, ACC-04, ACC-05, ACC-08, ACC-09, ACC-12 to ACC-16, ACC-18 |
| TST-03 | API test with two connections, 100 rounds | ACC-03 |
| TST-05 | Worker test with a set clock | ACC-10, ACC-11, ACC-17 |
| TST-06 | Load test | NFR-01 |
| TST-07 | Property test: random items, no day held twice | "Must always hold" of FR-003 |

## 17. Delivery

Environments: local, staging, production. Way back: the previous image is kept; migrations of the first release
only add.

## 18. AI

Not used in the product.

## 19. Versions

| Part | Version | Source and date |
|---|---|---|
| Database | Exact version set at the start of the project | Official release page, UNVERIFIED until then |

(The full table is written when the project starts. A sample does not guess versions.)

## 21. Trace (part)

| Requirement | Module | Data | API | Test |
|---|---|---|---|---|
| FR-001 | MOD-02 | ENT-02 | API-01 | TST-01 |
| FR-002 | MOD-02 | ENT-02 | API-02 | TST-02 |
| FR-003 | MOD-02 | ENT-02, ADR-0001 | API-02 | TST-03, TST-07 |
| FR-005 | MOD-02 | ENT-02 | API-06 | TST-02 |
| FR-007 | MOD-02 | ENT-02 | API-01 | TST-01 |
| FR-008 | MOD-02, K11 | ENT-02 | — (worker) | TST-05 |
| FR-010 | MOD-02 | ENT-02 | API-05 | TST-02 |
| FR-011 | MOD-02 | ENT-02 | API-04 | TST-02 |
| SEC-01 | MOD-02 | ENT-02 | API-03 | TST-02 |
| SEC-02 | MOD-02, K13 audit | — | API-02 | TST-02 |
| SEC-03 | MOD-02, accounts of the kernel | — | API-02 | TST-02 |
| NFR-01 | MOD-02 | — | API-02 | TST-06 |

Approval of the architecture: ____________ (owner only)   Date: ______
```

## What this sample shows

| Point | Where |
|---|---|
| The table "Must always hold" also says what the chosen place does not cover | Section 7 |
| A check that has not run says `NOT RUN` with a date | Section 14 |
| Unknown versions stay open instead of being invented | Section 19 |
