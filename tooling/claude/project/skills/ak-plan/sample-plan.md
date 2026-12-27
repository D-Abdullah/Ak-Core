# Plan: Remind members about late tools

Version: 1 | Size: normal | Date: 2026-12-25

## Goal
Members get one e-mail the day after a tool is due, so that tools come back without phone calls.

## Scope
- In: one e-mail per late reservation, in Arabic and English.
- Out: SMS, fees, a second reminder.

## Approach
A daily job reads the late reservations (recommended: no new service). Refused: a timer per reservation, because a restart loses it.

## Risks
- A wrong time zone sends a day early. Met by a test at midnight.

## Your part
Read the two e-mail texts before the release.

## Phases
1. The e-mail runs on the test site for one late reservation (T1, T2)
2. Documents up to date: README and runbook (T3)

## Today
- `apps/api/reservations.ts` holds reservations and their due date.

## Tasks

### T1 Find the late reservations
- status: planned
- needs: none
- by: agent, sonnet medium
- files: `apps/api/late.ts`, `apps/api/late.test.ts`
- purpose: one list of reservations that are one day late and not yet reminded.
- steps: write the test with a midnight case; write the query.
- interfaces: `lateReservations(today)` returns reservation IDs.
- check: `npm test -- late` passes with 4 tests.
- done when: the list is right at midnight in the shop's time zone.

### T2 Send the e-mail once
- status: planned
- needs: T1
- by: agent, sonnet medium
- files: `apps/api/remind.ts`
- purpose: send one e-mail and record that it was sent.
- steps: write the test; send through the existing mailer; store the date.
- interfaces: calls `lateReservations(today)`.
- check: `npm test -- remind` passes; a second run sends nothing.
- done when: the test site shows one e-mail per late reservation.

### T3 Update the documents
- status: planned
- needs: T2
- by: agent, haiku
- files: `README.md`, `docs/runbook.md`
- purpose: say how the job runs and how to stop it.
- steps: add one part to each file.
- interfaces: none.
- check: `npm run docs:links` exits 0.
- done when: both files name the job.

## Questions
| ID | Question | Answer | Decided |
|---|---|---|---|
| Q1 | When is the e-mail sent? | The day after the due date | A daily job at 09:00 |

## Assumptions
- Assumption: the existing mailer is used; easy to change.
