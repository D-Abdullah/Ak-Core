# Sample: PRD

Invented client, product and numbers. Standard: [../03-prd.md](../03-prd.md). It follows the [BRS sample](02-brs.sample.md). Rows that repeat a pattern are cut and say so.

```markdown example
# Product Requirements Document: Toolshelf

Version 1.0 · 1 February 2027 · Owner: project owner · Status: reviewed · Follows: BRS 1.0

## 0. Decision brief

- Two users: members and desk staff. Three platforms: public site, web app (can be installed), admin.
- First release: shelf, reservation, reminder, desk screen, place on the home screen.
- Left out: store apps (option C), payment, fines.
- Different from the kernel defaults: nothing.
- Open: nothing that touches a Must row.

## 2. Summary

Toolshelf shows members which workshop tools are free, lets them reserve one in under a minute and reminds
them before it is due. Staff hand tools out and take them back on one screen.

## 3. Goals served

| Goal | Features |
|---|---|
| BG-01 fewer late returns | FEAT-04 reminder, FEAT-03 my tools and extension |
| BG-02 less desk work | FEAT-01 shelf, FEAT-02 reservation, FEAT-05 desk, FEAT-06 home screen |

## 4. Users

| ID | Who | Wants | Trouble today | Device, language, access |
|---|---|---|---|---|
| PER-01 | Member (STK-01) | The right tool on the right day | Calls, waits, finds it gone | Phone, often one hand; Arabic or English; some need large text |
| PER-02 | Desk staff (STK-03) | A short queue | Paper cards | Tablet on the desk, standing; Arabic first |

## 6. Journeys

JRN-01 Reserve and collect a tool · PER-01 · BG-02 · critical

| Step | Member wants | Product does | Can fail because | Member sees then |
|---|---|---|---|---|
| 1 | Find a drill | Shows matching tools and the next pick-up day | Nothing matches | Similar tools and a way to clear the search |
| 2 | Pick a day | Shows free and taken days | Tool is taken all month | The next pick-up day and similar tools |
| 3 | Reserve | Confirms with pick-up day and due day | Someone was faster | "Just taken", the next pick-up day, nothing lost |
| 3 | Reserve | — | Already three open items | Which three, and what to return first |
| 4 | Collect | Staff confirm the hand-out | Member comes a day late | The tool was released; reserve again if free |

Way back: the chosen tool and day survive sign-in and a closed browser tab.
Abuse case: as someone with bad intent I reserve all drills under several accounts. An account needs an active membership.
Staff open a membership for a person when the fee is paid, one for each person, and it has one account. BR-02 limits each one.

(JRN-02 "Return or extend" and JRN-03 "Hand out at the desk" follow the same pattern and are cut.)

## 7. Features

CAP-01 Know what is free · BG-02 — FEAT-01 Browse the shelf (cut)

CAP-02 Reserve and keep track · BG-01, BG-02

FEAT-02 Reserve a tool
- Value: the member knows the tool is there; the desk gets no call (BG-02).
- Includes: pick-up day up to 60 days ahead, confirmation on screen and by email, cancel before collection.
- Does not include: a choice of hour (the desk has fixed hours); a waiting list (not in option B).
- Rules: BR-01, BR-02, BR-04, BR-05.
- Edge cases: no free day; two members at once; fourth item; late loan; day in the past; desk closed that
  day; offline while confirming; long tool names in both languages.
- Switch: always on. Without it the product has no purpose.
- Priority: Must@R1

FEAT-03 See my tools and extend (cut) · BR-03 · Must@R1

CAP-03 Bring it back in time · BG-01

FEAT-04 Reminder before the due day
- Value: the member avoids an awkward call; fewer late tools (BG-01).
- Includes: one email the day before the due day; it opens "My tools" with the button to extend.
- Does not include: SMS (cost; not in option B).
- Rules: BR-03.
- Edge cases: returned or extended before the reminder: none for the old day. No email address, or no
  confirmed delivery by 18:00: the loan stands on the desk list "Please call", if the tool is still out.
- Switch: reminders.enabled
- Priority: Must@R1

CAP-04 Run the desk · BG-02 — FEAT-05 Hand out and take back (cut)

CAP-05 Close at hand · BG-02 — FEAT-06 Put on the home screen, with "My tools" as last seen when offline · CP-05 (cut)

## 8. Platforms

| Feature | Public site | Web app | Admin |
|---|---|---|---|
| FEAT-01 Browse the shelf | Full | Full | Reduced: search only, staff know the shelf |
| FEAT-02 Reserve | None: needs sign-in, leads to the web app | Full | Full, for a member on the phone |
| FEAT-03 My tools | None: private | Full | Full, for any member |
| FEAT-04 Reminder | None: sent by email | None: sent by email | Reduced: on or off |
| FEAT-05 Desk | None: staff only | None: staff only | Full |
| FEAT-06 Home screen | None: sign-in page only | Full | None: the desk needs the network |

The mobile profile (store apps) is not used: option C was not chosen. The web app can be put on the home screen.

## 9. Structure

- Public site: Home · Shelf → Tool · How it works · Rules · Sign in
- Web app: Shelf → Tool → Reserve · My tools · Account
  - On the phone: tab bar with Shelf, My tools, Account. Reserve opens as a sheet over the tool.
  - On the laptop: top navigation; the tool and its calendar side by side.
- Admin: Today · Loans · Members · Tools · Settings

## 10. Roles

| | Visitor | Member | Desk staff | Manager |
|---|---|---|---|---|
| Browse the shelf | Do | Do | Do | Do |
| Reserve | None | Own only | Do, for any member | Do, for any member |
| Extend | None | Own only | Do, for any member | Do, for any member |
| Allow an exception to BR-02 or BR-05 | None | None | Do | Do |
| Change lending rules | None | None | See | Do |

## 11. Experience rules

| ID | Rule |
|---|---|
| UX-01 | A tool always shows its next pick-up day, or the last day we looked at when there is none; never only "not available" |
| UX-02 | Motion level: balanced |
| UX-03 | Staff can do hand-out and return with one hand on a tablet |
| UX-04 | Every message about a refusal says what the member can do next |

## 13. Messages

| Event | Channel | Reader | Opens | Can be stopped |
|---|---|---|---|---|
| Reservation made | Email | Member | My tools | No, it is the receipt |
| Pick-up day moved by the desk | Email | Member | My tools | No, it is the new receipt |
| Reservation released at closing time | Email | Member | The tool, other days | No |
| Due tomorrow | Email | Member | My tools, extend | No, it is part of the loan |
| Tool still out on your pick-up day | Email | Next member | The tool, other days | No |

## 14. Measures

Main measure: loans returned in time. Events: reservation_made, loan_started, loan_returned (with days late),
which give KPI-01. KPI-02 stays a note by staff.

## 15. Outside services

| Service | User notices | When it is down |
|---|---|---|
| Email | Receipts and reminders | Reservation still works; the page shows the receipt; the email is sent later |

## 16. Release

Must@R1: FEAT-01 to FEAT-06. Opening needs: every tool has a photo or a placeholder, lending rules in both
languages, two trained staff.

## 17. Left out

Payment, fines, delivery, store apps, waiting list, SMS. Reasons: client file, options; feature rows above.

## 19. Sign-off

Approval: ____________ (owner only)   Date: ______
```

## What this sample shows

| Point | Where |
|---|---|
| One step can fail in two ways, and each has its own answer | JRN, step 3 |
| "Does not include" stops a wish list early | Features |
| Phone and laptop have different structures, decided before design | Section 9 |
