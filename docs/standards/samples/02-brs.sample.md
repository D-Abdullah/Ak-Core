# Sample: BRS

Invented client, product and numbers. Standard: [../02-brs.md](../02-brs.md). It follows the [client file sample](01-client-file.sample.md), option B. Rows that repeat a pattern are cut and say so.

```markdown example
# Business Requirements Specification: Toolshelf

Version 1.0 · 25 January 2027 · Owner: project owner · Status: reviewed · Follows: client file of 4 January 2027, option B

## 0. Decision brief

- Goals: late returns from 25% to 10%; desk time for reservations from 12 to 4 hours a week.
- Rules that shape the product: one tool for one member per day (BR-01); at most three open items (BR-02).
- Different from the kernel defaults: nothing. There are no payments.
- Top risk: members keep phoning out of habit (RISK-001).
- Open: OQ-01, answer by 1 February 2027. It touches no Must row.

## 2. Business context

Example Workshop earns from yearly memberships. Lending is part of the membership and brings no money of
its own. Problem: 25% of loans come back late, and two people are sometimes promised the same tool
(Example Workshop's count, October 2026: 412 loans, 103 late, 9 double promises). If nothing changes, the
workshop must hire a second person for the desk.

| ID | Goal | From |
|---|---|---|
| BG-01 | Late returns fall to 10% of loans by 3 November 2027 | Client file, goals; CP-03 |
| BG-02 | Staff spend 4 hours a week or less on reservations by 3 August 2027 | Client file, goals; CP-01, CP-02, CP-04, CP-05 |

| ID | Goal | Measure | Baseline | Target | How it is measured | Owner |
|---|---|---|---|---|---|---|
| KPI-01 | BG-01 | Loans returned late ÷ loans returned, per month | 25% (October 2026) | 10% | From the return records | STK-02 |
| KPI-02 | BG-02 | Hours a week spent on reservations | 12 (October 2026) | 4 | Staff note the time for one week each month | STK-03 |

## 3. Stakeholders

| ID | Who | Interest | Decides |
|---|---|---|---|
| STK-01 | Member | The tool is there | Nothing |
| STK-02 | Workshop manager | Fewer late tools | Lending rules, brand, acceptance |
| STK-03 | Desk lead | Less work at the desk | Tool list, desk procedure |

## 4. Scope

| CP | In this scope | Rule or goal |
|---|---|---|
| CP-01 | Yes | BG-02 |
| CP-02 | Yes | BR-01 |
| CP-03 | Yes | BG-01 |
| CP-04 | Yes | BG-02 |
| CP-05 | Yes | BG-02 |

Out: online payment, fines, delivery. Later by separate agreement: store apps, a second workshop.

## 5. Today and tomorrow

Today: member calls → staff look in the paper book → staff write the name → member comes → staff write a
card → tool comes back → staff find the card.
Tomorrow: member reserves → member comes → staff confirm the hand-out → reminder → staff confirm the return.
Gone: the call, the look in the book, the search for the card.

## 6. Business rules

BR-01 One tool, one member, one day
- Statement: On any day a tool is held by one member at most.
- Words: "Held" covers all days of a reservation or loan, from the pick-up day to the due day, both included.
- Reason: Double promises cause arguments at the desk.
- Source: CP-02.
- Example: Member A holds the drill from 3 to 10 May. Last forbidden pick-up day for member B: 10 May.
  First allowed pick-up day: 11 May.
- Exception: None. Staff cannot override it, because the tool exists once.
- Status: reviewed

BR-02 At most three open items
- Statement: A member has at most three open items.
- Words: "Open item" is a reservation that is not collected yet, or a loan that is not returned yet.
- Reason: The shelf must serve everybody.
- Source: Intake answer of 11 January 2027.
- Example: With two open items a member may reserve a third. With three, the fourth is refused.
- Exception: Desk staff may allow up to five for the leader of a course. The reason is recorded.
- Status: reviewed

BR-03 Seven days, one extension
- Statement: The due day is the pick-up day plus seven days; a member may extend once by seven days.
- Words: Days are calendar days at the workshop. Closed days count.
- Reason: Most jobs are done in a week.
- Source: Intake answer of 11 January 2027.
- Example: Pick-up on 3 May, due on 10 May, extended to 17 May. A second extension is refused.
  Asking on 10 May before closing is allowed, asking after closing is refused.
- Exception: No extension when another member holds the tool on one of the seven added days.
- Status: reviewed

BR-04 Not collected means free again
- Statement: A reservation that is not collected when the desk closes on the pick-up day ends.
- Words: The desk closes at 18:00, workshop time. A tool leaves the desk only when the hand-out is recorded.
- Reason: The tool should not wait for someone who does not come.
- Source: Client file, "What if".
- Example: Collected at 17:59, the loan starts. Not collected at 18:00, the tool is free from the next day.
- Exception: Staff may move the pick-up day before 18:00 if the member asks for it and BR-01 still holds.
- Status: reviewed

BR-05 Late members wait
- Statement: A member with a late loan cannot make a new reservation.
- Words: A loan is late from closing time on its due day until it is returned. "Returned" means that the return
  is recorded.
- Reason: It is the only pressure without fines.
- Source: Intake answer of 11 January 2027.
- Example: Due on 10 May, returned on 10 May at 17:30: not late. Not returned at 18:00: late.
- Exception: Desk staff may allow it with a recorded reason.
- Status: reviewed

(Rules on broken tools and on closing an account are cut in this sample.)

Check for conflicts: BR-01 wins over BR-03. An extension never pushes another member away.

## 7. Business data

| Thing | Owner | Sensitivity | Kept for |
|---|---|---|---|
| Member: name, email, phone | STK-02 | Personal | Until the account is deleted |
| Loan: member, tool, days | STK-03 | Personal | With the member for 24 months after it ended (see OQ-01) or until the account is deleted; after that without the member |
| Tool: name, photo, state | STK-03 | Public | As long as the tool exists |

## 8. Constraints

| ID | Limit | It forbids |
|---|---|---|
| CON-01 | Opening on 3 May 2027 | Work that is not in option B |
| CON-02 | Arabic and English, equal | A page or message in one language only |
| CON-03 | One desk with one tablet | A desk screen that needs a mouse |

## 9. Assumptions

| ID | Statement | Owner | Check by | If false |
|---|---|---|---|---|
| AS-01 | Nine of ten members have an email address; the desk calls the others | STK-03 | 1 February 2027 | The desk calls more people, and BG-02 is at risk |
| AS-02 | The client gives the desk tablet mobile data of its own | STK-03 | 19 April 2027 | The desk waits whenever its internet fails |

## 10. Risks

RISK-001 | Members keep phoning | business | 3 | 3 | 9 | STK-03 | Staff reserve online while the member is on the phone and show the page at the desk | More than 20 calls a week in June 2027 | open | 1 June 2027

## 11. Law and compliance

| Subject | Law | Confirmed by | Label |
|---|---|---|---|
| Keeping personal data | Data protection law of the market (named per project) | Client's lawyer | UNVERIFIED, before the data freeze |

## 12. Measuring success

The manager gets KPI-01 on the first working day of each month from the return records. KPI-02 is a note by staff.

## 13. Glossary and sign-off

| Word | Meaning | Do not use |
|---|---|---|
| Reservation | A tool promised for a pick-up day, not collected yet | Booking, order |
| Loan | A tool that a member has collected | Rental |
| Due day | The last day of a loan | Deadline |

| ID | Open question | Owner | By |
|---|---|---|---|
| OQ-01 | Is 24 months the right time to keep loans with the member's name? | STK-02 | 1 February 2027 |

Approval: ____________ (owner only)   Date: ______
```

## What this sample shows

| Point | Where |
|---|---|
| "Held", "open item" and "late" are defined once, so later tests agree | Section 6 |
| Two rules that could collide have a written winner | End of section 6 |
| A legal line without confirmation stays `UNVERIFIED` | Section 11 |
