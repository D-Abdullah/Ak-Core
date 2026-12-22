# Sample: SRS

Invented client, product and numbers. Standard: [../04-srs.md](../04-srs.md). It follows the [PRD sample](03-prd.sample.md) and shows the feature "Reserve a tool" and its neighbours. Rows that repeat a pattern are cut and say so.

```markdown example
# Software Requirements Specification: Toolshelf

Version 1.0 · 8 February 2027 · Owner: project owner · Status: reviewed · Follows: BRS 1.0, PRD 1.0

## 0. Decision brief

- In this sample: 12 functional, 3 quality, 3 security rows. Written out: 7 functional; the other 5 follow the pattern.
  FR-010 is retired and not counted.
- From the kernel packs without change: sign-in, sessions, roles, audit, jobs, email.
- Hardest: FR-003 (two members in the same second), FR-007 (a tool that is still out).
- Answered since the BRS: OQ-01, on 1 February 2027. Loans keep the member for 24 months (DR-01).
- Open: nothing that touches a Must row.

## 1. Conventions

Subjects: the API, the web app, the admin app, the worker.
Workshop time: the time zone set for the workshop. "Today" and all days are days in workshop time.
Item: a reservation or a loan. Open item: state reserved or on_loan (BR-02).
Pick-up day: a day from which a tool can be reserved. The desk is open on it, it lies between today and today plus
60, and the tool is free on it and on the seven days after it. From closing time on, today is no pick-up day.
A free day alone is not yet a pick-up day.
Next pick-up day: in the free days (FR-001) the first pick-up day, counted from today. In a refusal (FR-003) the
first pick-up day after the day that was asked for.
Active membership: staff opened it for this person after the fee was paid, and it has not ended. A person has one.
Closing time: 18:00.

## 3. Functional requirements

### CAP-02 Reserve and keep track

FR-001 Free days
- Statement: When a person asks for the free days of a tool, the API shall return, for each day from today to
  today plus 60, whether the tool is free and whether it is a pick-up day, and the next pick-up day or "none".
- Rationale: The member chooses a day without a call.
- Trace: FEAT-01, FEAT-02, BR-01 · Priority: Must@R1 · Owner: STK-03 · Status: reviewed
- Who: everybody. The answer never says who holds the tool.
- At the edge: day 60 is in the answer, day 61 is not. A loan that starts on day 60 may end on day 67; the API checks
  those days too.
- Twice, at once, trace left: not needed, nothing changes.
- Time: workshop time.
- When it fails: ERR-TOOL-UNKNOWN.
- Verification: test, ACC-01, ACC-19

FR-002 Make a reservation
- Statement: When a member asks to reserve a tool from a day and row 9 of the decision table applies,
  the API shall create a reservation with the due day seven days after the pick-up day.
- Rationale: The core of the product.
- Trace: FEAT-02, BR-01, BR-02, BR-03, BR-05 · Priority: Must@R1 · Owner: STK-02 · Status: reviewed
- Who: members for themselves; desk staff and the manager for any member (rows 1 and 2).
- At the edge: pick-up today is allowed until the desk closes; pick-up on day 60 is allowed, day 61 is not.
- Twice: when the same caller sends the same request key for the same tool, day and member again within 24 hours, the API
  checks rows 1 and 2 with the rights of now, then returns the reservation that was made and creates nothing. Rows 3 to 8 are
  not looked at. Only a success is remembered. A refused request is checked again from the start, because its answer may have changed.
  After rows 1 and 2 and before row 3, a remembered key with another tool, day or member is refused with
  ERR-REQUEST-KEY and creates nothing.
- At once: see FR-003.
- Time: workshop time.
- When it fails: the error of the row that applies. No item and no request key is kept.
- Trace left: audit entry; receipt by email (FEAT-02); event reservation_made.
- Verification: test, ACC-02, ACC-04, ACC-15, ACC-16, ACC-18, ACC-20, ACC-21, ACC-22, ACC-24, ACC-25

Decision table for FR-002, checked from top to bottom, the first match decides. The request key is looked at between rows 2 and 3:

| Row | Condition | Result |
|---|---|---|
| 1 | The caller is not signed in | ERR-SIGN-IN |
| 2 | The caller is neither desk staff nor manager and asks for someone else; or the member for whom the tool is asked has no active membership (SEC-03) | ERR-RSV-NOT-ALLOWED |
| 3 | The tool does not exist or is off the shelf | ERR-TOOL-UNKNOWN |
| 4 | The day is before today, or today after closing, or after day 60 | ERR-RSV-DAY |
| 5 | The desk is closed on that day | ERR-RSV-CLOSED |
| 6 | The member has a late loan and staff recorded no exception for this request (BR-05) | ERR-RSV-LATE |
| 7 | The member has 5 or more open items; or 3 or 4, and staff recorded no exception for a course leader (BR-02) | ERR-RSV-LIMIT |
| 8 | One of the days from the pick-up day to the due day is not free | ERR-RSV-TAKEN |
| 9 | None of the above | Reservation is made |

FR-003 Never two members
- Statement: If two requests for two different members ask for the same free tool on overlapping days at the same
  time, and each alone would reach row 9 of FR-002, then the API shall accept one and refuse the other with
  ERR-RSV-TAKEN and the next pick-up day or "no later one until <day 60>".
- Rationale: Double promises are the problem the client wants to end.
- Trace: BR-01, CP-02 through FEAT-02 · Priority: Must@R1 · Owner: STK-02 · Status: reviewed
- Who: as FR-002.
- At the edge: due day 10 May and pick-up day 10 May overlap; pick-up day 11 May does not.
- Twice: as FR-002; a repeated key is a repeat and never a rival. Two requests for the same member run one after the other,
  and the table answers the second one (row 7 or row 8). At once: this row. Time: as FR-002.
- When it fails: ERR-RSV-TAKEN. Trace left: none for the refused request.
- Must always hold: at no time do two members hold the same tool on the same day.
- Verification: test, ACC-03

FR-005 Not collected
- Statement: When the desk closes and a reservation of that pick-up day is not collected, the worker shall set
  it to released within 5 minutes.
- Rationale: The tool should not wait.
- Trace: BR-04 · Priority: Must@R1 · Owner: STK-03 · Status: reviewed
- Who: the worker.
- At the edge: collected at 17:59 stays; from 18:00 on staff can no longer hand it out on this reservation.
- Twice: a second run changes nothing. At once: a hand-out that was recorded before 18:00 wins.
- Time: closing time of that day, workshop time.
- When it fails: the run is repeated; an alert after 15 minutes. Until it has run, the tool stays held. A desk without
  a network does not stop the release: the item is released, and nothing is reserved
  automatically. The member or staff make a new reservation (FR-002, IR-03).
- Trace left: audit entry; email to the member.
- Verification: test, ACC-05

(FR-004 cancel, FR-006 extend, FR-009 move the pick-up day, FR-012 put the web app on the home screen and FR-013
show "My tools" as last seen when offline (both CP-05, FEAT-06) follow the same pattern and are cut.)

FR-010 Loans on paper · Status: retired. It made BR-01 impossible to keep. ACC-12 is retired with it.

FR-007 Still out
- Statement: While a loan is late, the API shall treat today as not free for that tool.
- Rationale: The plan says free, the shelf is empty.
- Trace: BR-01, PRD message "Tool still out" · Priority: Must@R1 · Owner: STK-03 · Status: reviewed
- Who: everybody. At the edge: late starts at closing time of the due day (BR-05).
- Twice, at once: not needed, nothing changes. Time: workshop time.
- When it fails: not needed. Trace left: none; the message to the next member follows the pattern
  of FR-008 and is cut.
- Verification: test, ACC-07

FR-008 Reminder
- Statement: When it is 9:00 on the day before the due day of a loan and the member has an email address, the worker
  shall hand the reminder to the email service.
- Rationale: People forget.
- Trace: FEAT-04, CP-03 · Priority: Must@R1 · Owner: STK-03 · Status: reviewed
- Who: the worker. At the edge: a loan returned or extended at 8:59 gets no reminder for the old due day.
- Twice: one reminder for one due day; an extended loan gets a new one. At once: not needed, one worker run at a time.
- Time: workshop time.
- When it fails: the email service refuses: tried again until 18:00 that day. At 18:00 every loan that is still out with
  the same due day and whose reminder has no report "delivered" (refused, bounced or still waiting) stands on the desk
  list "Please call"; a member without an address stands there at once. A tool that came back is never on the list.
- Trace left: time of hand-over and the last report of the email service.
- Verification: test, ACC-10, ACC-11, ACC-17, ACC-26

FR-011 Take back
- Statement: When staff take back a tool, the API shall record the time of return, set the item to returned and
  record whether it was late and by how many days.
- Rationale: KPI-01 is counted from these records.
- Trace: FEAT-05, BR-05, KPI-01 · Priority: Must@R1 · Owner: STK-03 · Status: reviewed
- Who: desk staff, manager.
- At the edge: returned on the due day before closing: not late. After closing on the due day: late, 0 days. On the next
  day: late, 1 day. An early return frees the days after the return day; the due day itself stays recorded.
- Twice: the second time answers with the first return; its time, "late" and the event stay as they were. At once: the
  first one counts.
- Time: workshop time. The time of the record counts, also when the network was down before (IR-03). When it fails: ERR-ITEM-STATE.
- Trace left: audit entry; event loan_returned with late yes or no and days late.
- Verification: test, ACC-13, ACC-14

State table of an item:

| State | Event | New state | Condition | What else happens |
|---|---|---|---|---|
| — | reserve | reserved | FR-002 | Receipt |
| reserved | cancel | cancelled | By the member or staff | All its days are free |
| reserved | desk closes on the pick-up day | released | FR-005: not collected | Its days are free from the next day; email to the member |
| reserved | move the pick-up day | reserved | FR-009: by staff because the member asked for it, before 18:00 on the old pick-up day; rows 3 to 8 of FR-002 without this item | New due day; email to the member |
| reserved | hand out | on_loan | On the pick-up day, before 18:00 | loan_started |
| on_loan | extend | on_loan | FR-006 | Due day plus 7, once |
| on_loan | take back | returned | FR-011 | If the due day is later, the days after today are free; loan_returned |

A repeated event whose requirement says so under "Twice" (take back) gets the first answer and changes nothing. Every other pair is refused with ERR-ITEM-STATE.

## 4. Data (part)

Cut: DR-02 reminders with the time of hand-over and the last report (FR-008); DR-03 memberships with person, account (unique), start and end (SEC-03). The reason of an exception is in the audit entry of the kernel (SEC-02).

DR-01 Item

| Field | Type and range | Class | Kept | Changed by |
|---|---|---|---|---|
| tool | Reference, required | Internal | As long as the item | Nobody |
| member | Reference, required while the item is open | Personal | Until 24 months after the item ended, or until the account is deleted, whichever is first; the item stays without it | Worker; account deletion |
| pick-up day, due day | Day; due day is 7 or 14 days after pick-up | Internal | As long as the item | FR-006, FR-009 |
| last held day | Day; the due day, or the return day if that is earlier | Internal | As long as the item | FR-006, FR-009, FR-011 |
| handed out, returned | Date and time | Internal | As long as the item | FR-011, hand-out |
| days late | Whole number from 0, or empty when the return was not late | Internal | As long as the item | FR-011 |
| extended | Yes or no | Internal | As long as the item | FR-006 |
| state | reserved, on_loan, returned, cancelled or released | Internal | As long as the item | API, worker |

Deleting an account: possible when the member has no open item. Name, email and phone are deleted at once and the member
is removed from all items.

## 5. Interfaces

| ID | Boundary | When it is down |
|---|---|---|
| IR-01 | Web app page "Tool" (page map: the tool page) shows FR-001 and starts FR-002 | — |
| IR-02 | Email service sends receipts and reminders | The reservation stays valid; a receipt is tried again for 24 hours, a reminder until 18:00 of the same day; then FR-008 decides who stands on the list "Please call" |
| IR-03 | Admin app on the tablet at the desk, over the network of the workshop, or the mobile network if the client gives the tablet one (AS-02) | Hand-out and take-back wait; the page says so. The release at closing time runs all the same. A return that waited counts from its record, so it can be late in KPI-01 by the length of the failure |

## 6. Quality

| ID | Characteristic | Statement | Metric and threshold | Method | Environment and data | Trace |
|---|---|---|---|---|---|---|
| NFR-01 | Performance efficiency | Reserving stays quick at the opening | p95 of FR-002 at most 300 ms at 50 requests a second (ASSUMPTION: ten times the busiest second we expect, which is 5) | Load test, 10 minutes, only reservations; it counts only if at least 99% of them are made and not refused | Staging; 5,000 tools without items, 10,000 members, a fixed list of 30,000 requests that do not overlap, three per member | BG-02 |
| NFR-02 | Reliability | The shelf is there | At least 99.5% of minutes in a month, maintenance included | Outside check every minute | Production | BG-02 |
| NFR-03 | Interaction capability | A new member can reserve | 4 of 5 test persons finish without help in 3 minutes | Usability round | Staging, own phone | BG-02 |

Kernel defaults apply without change to: functional suitability, compatibility, security, maintainability,
flexibility. Safety: not needed, a wrong reservation harms nobody.

## 7. Security

SEC-01 Own items only · ASVS 5.0 chapter V8 (authorization) · FEAT-03
If a member asks for an item of another member, then the API shall answer as if it did not exist. ACC-08

SEC-02 Staff exception · ASVS 5.0 chapter V16 (logging) · BR-02, BR-05
When staff allow an exception to BR-02 or BR-05, the API shall record who, when, for whom and the reason. ACC-09, ACC-22

SEC-03 One membership, one account · ASVS 5.0 chapter V2 (business logic) · PRD, abuse case of the reservation journey
The API shall accept reservations only for an account that is linked to an active membership, and a membership shall have
one account. So BR-02 cannot be passed with a second account. ACC-15, ACC-23

Permission matrix (part):

| Action | Visitor | Member | Desk staff | Manager |
|---|---|---|---|---|
| Free days | Yes | Yes | Yes | Yes |
| Reserve, cancel, extend | No | Own | All | All |
| Move, hand out, take back | No | No | All | All |
| Exception to BR-02 (course leaders only), BR-05 | No | No | Yes, with reason | Yes, with reason |
| Change lending rules | No | No | No | Yes |

## 12. Acceptance and errors

Data set "May": today is 1 May 2027, 10:00. The desk is open every day in May. The saw is free on every day. Member A holds the drill from 3 to 10 May.
Member B has two open items. Member C has three and leads a course. Member D has none. Nobody is late.
ACC-22 was split from ACC-09, ACC-23 from ACC-15, ACC-24 and ACC-25 from ACC-16. ACC-06 is not used.

| ID | Proves | Given | When | Then |
|---|---|---|---|---|
| ACC-01 | FR-001 | Data set May | a visitor asks for the free days of the drill | 3 to 10 May are taken; 2 May is free but not a pick-up day; the next pick-up day is 11 May; the answer holds no member |
| ACC-02 | FR-002 | Data set May | B reserves the drill from 11 May | B has a reservation with due day 18 May and three open items |
| ACC-03 | FR-003 | Data set May | B and D reserve the saw from 11 May in the same moment, 100 times with new data | each time exactly one reservation exists and the other answer is ERR-RSV-TAKEN with 19 May |
| ACC-04 | FR-002 row 7 | Data set May | C reserves the saw, staff recorded no exception | ERR-RSV-LIMIT, still three open items |
| ACC-05 | FR-005 | A reservation for 3 May, not collected | it is 18:05 on 3 May | its state is released and 4 May is free |
| ACC-07 | FR-007 | A has not returned the drill, it is 9:00 on 11 May | a member asks for the free days | 11 May is taken |
| ACC-08 | SEC-01 | Data set May | B asks for the item of A | the same answer as for an unknown item |
| ACC-09 | SEC-02 | Data set May | staff reserve the saw from 11 May as a fourth item for C, with the reason "course" | it exists; the audit entry holds staff, time, member and reason |
| ACC-10 | FR-008 | A has an email address and the drill is due on 10 May | it is 9:00 on 9 May | one reminder is handed to the email service |
| ACC-11 | FR-008 | As ACC-10, A has no email address | it is 9:00 on 9 May | no email; the loan stands on the list "Please call" |
| ACC-12 | FR-010 | retired | | |
| ACC-13 | FR-011 | A returns the drill | it is 6 May, 12:00 | 7 to 10 May are free, the due day is still 10 May, not late |
| ACC-14 | FR-011 | A returns the drill | it is 10 May, 18:05 | late, 0 days; it counts as late in KPI-01 |
| ACC-15 | SEC-03, FR-002 row 2 | D's membership has ended | D reserves the saw | ERR-RSV-NOT-ALLOWED |
| ACC-16 | FR-002 row 1 | Data set May | a visitor reserves the saw | ERR-SIGN-IN |
| ACC-17 | FR-008 | As ACC-10; the email service took the reminder at 9:00 and reported nothing since | it is 18:00 on 9 May | the loan stands on the list "Please call" |
| ACC-18 | FR-002 row 2, "Twice" | Staff member S reserved the saw for D with key 1. S is no longer staff and has no membership | S sends the same request with key 1 again | ERR-RSV-NOT-ALLOWED; the reservation stays |
| ACC-19 | FR-001, closing time | Data set May, but it is 18:05 | a visitor asks for the free days of the saw | 1 May is no pick-up day; the next pick-up day is 2 May |
| ACC-20 | FR-002, "Twice" | B reserved the drill from 11 May with key 2, one hour ago | B sends the same request with key 2 again | the same reservation with the same ID; still three open items; no second receipt |
| ACC-21 | FR-002, "Twice" | As ACC-20 | B sends key 2 for the saw | ERR-REQUEST-KEY; nothing new exists |
| ACC-22 | SEC-02, FR-002 row 7 | C has five open items | staff reserve a sixth item for C with the reason "course" | ERR-RSV-LIMIT |
| ACC-23 | SEC-03 | A's membership has an account | a second account is opened for the same membership | it is refused |
| ACC-24 | FR-002 row 2 | Data set May | B reserves the saw from 11 May for D | ERR-RSV-NOT-ALLOWED |
| ACC-25 | FR-002 rows 2 and 9 | Data set May | the manager reserves the saw from 11 May for D | the reservation is made for D |
| ACC-26 | FR-008 | As ACC-10; the reminder bounced and A returned the drill at 14:00 on 9 May | it is 18:00 on 9 May | the loan is not on the list "Please call" |

Errors (part). Every text exists in Arabic and English:

| Error | User reads | What the user can do |
|---|---|---|
| ERR-RSV-TAKEN | "Someone was faster. You can pick this tool up from 19 May." Without such a day: "Someone was faster. There is no later pick-up day until 30 June." | Take that day, or see similar tools |
| ERR-RSV-LIMIT | "You have reached the number of tools you can have at once. Bring one back or cancel a reservation first." | Open "My tools" |
| ERR-RSV-LATE | "A tool is late. Bring it back to reserve again." | Open "My tools" |
| ERR-RSV-NOT-ALLOWED | "You can reserve with an active membership, for yourself." | See the membership, or ask the desk |
| ERR-REQUEST-KEY | "This did not work. Nothing was reserved." | Try again; the app then sends a new key |
| ERR-ITEM-UNKNOWN | "We cannot find this reservation." Same answer for an item of another member (SEC-01) | Open "My tools" |

## 13. Trace (part)

| Parent | Requirement | Case |
|---|---|---|
| BR-01 | FR-001, FR-003, FR-007 | ACC-01, ACC-03, ACC-07, ACC-19 |
| BR-02 | FR-002, SEC-02, SEC-03 | ACC-02, ACC-04, ACC-09, ACC-15, ACC-22, ACC-23 |
| BR-04 | FR-005 | ACC-05 |
| BR-05, KPI-01 | FR-011 | ACC-13, ACC-14 |
| CP-03, FEAT-04 | FR-008 | ACC-10, ACC-11, ACC-17, ACC-26 |
| FEAT-02 | FR-002, FR-003, NFR-01 | ACC-02, ACC-03, ACC-16, ACC-18, ACC-20, ACC-21, ACC-24, ACC-25, load test |

Approval: ____________ (owner only)   Date: ______
```

## What this sample shows

| Point | Where |
|---|---|
| Eight reasons to refuse became a table with a fixed order, rights first, not one long sentence | Decision table |
| A free day and a day on which a loan can start are two different things, with two words | Conventions, first requirement |
| "At once" is a requirement with its own test, not a hope | The row "Never two members" |
| The edge of BR-01 (due day and pick-up day on the same date) is in the rule, the requirement and the test data | Rows 1 and 3, data set May |
