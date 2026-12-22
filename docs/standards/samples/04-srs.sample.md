# Sample: SRS

Invented client, product and numbers. Standard: [../04-srs.md](../04-srs.md). It follows the [PRD sample](03-prd.sample.md) and shows the feature "Reserve a tool" and its neighbours. Rows that repeat a pattern are cut and say so.

```markdown example
# Software Requirements Specification: Toolshelf

Version 1.0 · 8 February 2027 · Owner: project owner · Status: reviewed · Follows: BRS 1.0, PRD 1.0

## 0. Decision brief

- In this sample: 8 functional, 3 quality, 2 security rows.
- From the kernel packs without change: sign-in, sessions, roles, audit, jobs, email.
- Hardest: FR-003 (two members in the same second), FR-007 (a tool that is still out).
- Open: nothing that touches a Must row.

## 1. Conventions

Subjects: the API, the web app, the admin app, the worker.
Workshop time: the time zone set for the workshop. "Today" and all days are days in workshop time.
Item: a reservation or a loan. Open item: state reserved or on_loan (BR-02).

## 3. Functional requirements

### CAP-02 Reserve and keep track

FR-001 Free days
- Statement: When a person asks for the free days of a tool, the API shall return, for each day from today to
  today plus 60, whether the tool is free on that day.
- Rationale: The member chooses a day without a call.
- Trace: FEAT-01, FEAT-02, BR-01 · Priority: Must@R1 · Owner: STK-03 · Status: reviewed
- Who: everybody. The answer never says who holds the tool.
- At the edge: day 60 is in the answer, day 61 is not.
- Twice, at once, trace left: not needed, nothing changes.
- Time: workshop time.
- When it fails: ERR-TOOL-UNKNOWN.
- Verification: test, ACC-01

FR-002 Make a reservation
- Statement: When a member asks to reserve a tool from a pick-up day and row 7 of the decision table applies,
  the API shall create a reservation with the due day seven days after the pick-up day.
- Rationale: The core of the product.
- Trace: FEAT-02, BR-01, BR-02, BR-03, BR-05 · Priority: Must@R1 · Owner: STK-02 · Status: reviewed
- Who: a member for himself or herself; desk staff for any member.
- At the edge: pick-up today is allowed until the desk closes; pick-up on day 60 is allowed, day 61 is not.
- Twice: the same request key within 24 hours returns the first answer and creates nothing.
- At once: see FR-003.
- Time: workshop time.
- When it fails: the error of the row that applies. Nothing is kept.
- Trace left: audit entry; receipt by email (FEAT-02); event reservation_made.
- Verification: test, ACC-02

Decision table for FR-002, checked from top to bottom, the first match decides:

| Row | Condition | Result |
|---|---|---|
| 1 | The tool does not exist or is off the shelf | ERR-TOOL-UNKNOWN |
| 2 | The pick-up day is before today, or today after closing, or after day 60 | ERR-RSV-DAY |
| 3 | The desk is closed on the pick-up day | ERR-RSV-CLOSED |
| 4 | The member has a late loan and staff gave no exception | ERR-RSV-LATE |
| 5 | The member has 3 open items and no exception; or 5 open items | ERR-RSV-LIMIT |
| 6 | One of the days from pick-up to due day is not free | ERR-RSV-TAKEN |
| 7 | None of the above | Reservation is made |

FR-003 Never two members
- Statement: If two requests ask for the same tool on overlapping days at the same time, then the API shall
  accept one and refuse the other with ERR-RSV-TAKEN and the next free pick-up day.
- Rationale: Double promises are the problem the client wants to end.
- Trace: BR-01, CP-02 through FEAT-02 · Priority: Must@R1 · Owner: STK-02 · Status: reviewed
- Who: as FR-002.
- At the edge: due day 10 May and pick-up day 10 May overlap; pick-up day 11 May does not.
- Twice: as FR-002. At once: this row. Time: as FR-002.
- When it fails: ERR-RSV-TAKEN. Trace left: none for the refused request.
- Must always hold: at no time do two members hold the same tool on the same day.
- Verification: test, ACC-03

FR-005 Not collected
- Statement: When the desk closes and a reservation of that pick-up day is not collected, the worker shall set
  it to released within 5 minutes.
- Rationale: The tool should not wait.
- Trace: BR-04 · Priority: Must@R1 · Owner: STK-03 · Status: reviewed
- Who: the worker.
- At the edge: collected at 17:59 stays; at 18:00 staff can no longer hand it out on this reservation.
- Twice: a second run changes nothing. At once: a hand-out that was recorded before closing wins.
- Time: closing time of that day, workshop time.
- When it fails: the run is repeated; an alert after 15 minutes.
- Trace left: audit entry; email to the member.
- Verification: test, ACC-05

FR-007 Still out
- Statement: While a loan is late, the API shall treat today as not free for that tool.
- Rationale: The plan says free, the shelf is empty.
- Trace: BR-01, PRD message "Tool still out" · Priority: Must@R1 · Owner: STK-03 · Status: reviewed
- Who: everybody. At the edge: late starts at closing time of the due day (BR-05).
- Twice, at once: not needed, nothing changes. Time: workshop time.
- When it fails: not needed. Trace left: none; the message to the next member is FR-008.
- Verification: test, ACC-07

(FR-004 cancel, FR-006 extend and FR-008 messages follow the same pattern and are cut.)

State table of an item:

| State | Event | New state | Condition | What else happens |
|---|---|---|---|---|
| — | reserve | reserved | FR-002 | Receipt |
| reserved | cancel | cancelled | By the member or staff | All its days are free |
| reserved | desk closes on pick-up day | released | Not collected | Its days are free from the next day |
| reserved | hand out | on_loan | On the pick-up day, before closing | loan_started |
| on_loan | extend | on_loan | FR-006 | Due day plus 7, once |
| on_loan | take back | returned | — | Held days end today if the due day is later; loan_returned with days late |

Every other pair is refused with ERR-ITEM-STATE.

## 4. Data

DR-01 Item

| Field | Type and range | Class | Kept | Changed by |
|---|---|---|---|---|
| tool | Reference, required | Internal | 24 months | Nobody |
| member | Reference, required | Personal | 24 months, then removed; the item stays without it | Nobody |
| pick-up day, due day | Day; due day is 7 or 14 days after pick-up | Internal | 24 months | Extension only |
| state | One of the six states above | Internal | 24 months | API, worker |

## 5. Interfaces

| ID | Boundary | When it is down |
|---|---|---|
| IR-01 | Web app page "Tool" (page map: the tool page) shows FR-001 and starts FR-002 | — |
| IR-02 | Email service sends receipts and reminders | The reservation stays valid; the message is tried again for 24 hours, then staff see it in a list |

## 6. Quality

| ID | Characteristic | Statement | Metric and threshold | Method | Environment and data | Trace |
|---|---|---|---|---|---|---|
| NFR-01 | Performance efficiency | Reserving stays quick at the opening | p95 of FR-002 at most 300 ms at 50 requests a second (ASSUMPTION: ten times the expected peak) | Load test, 10 minutes | Staging; 2,000 tools, 20,000 items | BG-02 |
| NFR-02 | Reliability | The shelf is there | At least 99.5% of minutes in a month, maintenance included | Outside check every minute | Production | BG-02 |
| NFR-03 | Interaction capability | A new member can reserve | 4 of 5 test persons finish without help in 3 minutes | Usability round | Staging, own phone | BG-02 |

Kernel defaults apply without change to: functional suitability, compatibility, security, maintainability,
flexibility. Safety: not needed, a wrong reservation harms nobody.

## 7. Security

SEC-01 Own items only · ASVS 5.0 chapter V8 (authorization) · FEAT-03
If a member asks for an item of another member, then the API shall answer as if it did not exist. ACC-08

SEC-02 Staff exception · PRD, abuse case of the reservation journey
When staff allow an exception to BR-02 or BR-05, the API shall record who, when, for whom and the reason. ACC-09

Permission matrix (part):

| Action | Visitor | Member | Desk staff | Manager |
|---|---|---|---|---|
| Free days | Yes | Yes | Yes | Yes |
| Reserve | No | Own | All | All |
| Exception to BR-02, BR-05 | No | No | Yes, with reason | Yes, with reason |
| Change lending rules | No | No | No | Yes |

## 12. Acceptance and errors

Data set "May": today is 1 May 2027. Member A holds the drill from 3 to 10 May. Member B has two open items,
member C has three.

| ID | Proves | Given | When | Then |
|---|---|---|---|---|
| ACC-01 | FR-001 | Data set May | a visitor asks for the free days of the drill | 3 to 10 May are taken, 2 and 11 May are free, the answer holds no member |
| ACC-02 | FR-002 | Data set May | B reserves the drill from 11 May | B has a reservation with due day 18 May and three open items |
| ACC-03 | FR-003 | Data set May, saw is free | B and another member reserve the saw from 11 May in the same moment, 100 times with new data | each time exactly one reservation exists and the other answer is ERR-RSV-TAKEN with 19 May |
| ACC-04 | FR-002 row 5 | Data set May | C reserves the saw | ERR-RSV-LIMIT, still three open items |
| ACC-05 | FR-005 | A reservation for 3 May, not collected | it is 18:05 on 3 May | its state is released and 4 May is free |
| ACC-07 | FR-007 | A has not returned the drill, it is 9:00 on 11 May | a member asks for the free days | 11 May is taken |
| ACC-08 | SEC-01 | Data set May | B asks for the item of A | the same answer as for an unknown item |
| ACC-09 | SEC-02 | Data set May | staff reserve a fourth item for C with a reason | the item exists and the audit entry has staff, time, member and reason |

Errors (part). Every text exists in Arabic and English:

| Error | User reads | What the user can do |
|---|---|---|
| ERR-RSV-TAKEN | "Someone was faster. This tool is free again from 19 May." | Take that day, or see similar tools |
| ERR-RSV-LIMIT | "You already have three tools. Bring one back or cancel a reservation first." | Open "My tools" |
| ERR-RSV-LATE | "A tool is late. Bring it back to reserve again." | Open "My tools" |

## 13. Trace (part)

| Parent | Requirement | Case |
|---|---|---|
| BR-01 | FR-001, FR-003, FR-007 | ACC-01, ACC-03, ACC-07 |
| BR-02 | FR-002, SEC-02 | ACC-02, ACC-04, ACC-09 |
| BR-04 | FR-005 | ACC-05 |
| FEAT-02 | FR-002, FR-003, NFR-01 | ACC-02, ACC-03, load test |

Approval: ____________ (owner only)   Date: ______
```

## What this sample shows

| Point | Where |
|---|---|
| Seven conditions became a table with a fixed order, not one long sentence | Decision table |
| "At once" is a requirement with its own test, not a hope | The row "Never two members" |
| The edge of BR-01 (due day and pick-up day on the same date) is in the rule, the requirement and the test data | Rows 1 and 3, data set May |
