# Plan: Tool shelf



## 1. Goal and scope



An invented product that lends tools. Two rounds.



## Round R1 First release

### Features
See the features list.

### Phases
In order below.

### Phase P01 Shelf

#### Goal
Shelf works.

#### What can be seen when it ends
The shelf page.

#### Waves
- W01: the parts
- W02: the join

#### Done when
All tasks are done.

#### Task T001 Store reservations
- status: planned
- wave: W01
- role: data
- owner: developer A
- feature: F001
- requirements: FR-001
- needs:

##### Purpose
Store reservations for the tool shelf.

##### Files
- `libs/data/reservations.sql`

##### Steps
1. Write the test.
2. Make it pass.

##### Check
`npm test` passes.

##### Done when
The check passes.

##### Result

#### Task T002 Reservation API
- status: planned
- wave: W02
- role: backend
- owner: developer A
- feature: F001
- requirements: FR-001
- needs: T001

##### Purpose
Reservation API for the tool shelf.

##### Files
- `apps/api/reserve.ts`

##### Steps
1. Write the test.
2. Make it pass.

##### Check
`npm test` passes.

##### Done when
The check passes.

##### Result

#### Task T003 Shelf page
- status: planned
- wave: W02
- role: web
- owner: developer A
- feature: F001
- requirements: FR-001
- needs: T001

##### Purpose
Shelf page for the tool shelf.

##### Files
- `apps/web/shelf.ts`

##### Steps
1. Write the test.
2. Make it pass.

##### Check
`npm test` passes.

##### Done when
The check passes.

##### Result

## Round R2 Second release

### Features
See the features list.

### Phases
In order below.

### Phase P02 Reminders

#### Goal
Reminders works.

#### What can be seen when it ends
The reminders page.

#### Waves
- W01: the parts
- W02: the join

#### Done when
All tasks are done.

#### Task T004 Send reminders
- status: planned
- wave: W01
- role: backend
- owner: developer A
- feature: F002
- requirements: FR-001
- needs: T002

##### Purpose
Send reminders for the tool shelf.

##### Files
- `apps/worker/remind.ts`

##### Steps
1. Write the test.
2. Make it pass.

##### Check
`npm test` passes.

##### Done when
The check passes.

##### Result

## Feature F001 Reserve a tool

requirements: FR-001

### In plain words
A member can reserve a tool. Invented sample.

### What must be finished

| Part | Task |
|---|---|
| Business rules and settings | not needed: the sample has none |
| Roles and permissions | not needed: the sample has none |
| Pages and all their states | T003 |
| Texts in both languages | not needed: the sample has none |
| Data and API | T001, T002 |
| Integrations and messages | not needed: the sample has none |
| Offline, money and limits | not needed: the sample has none |
| Security and personal data | not needed: the sample has none |
| Logs, alerts and reports | not needed: the sample has none |
| Tests, guide, switch and way back | not needed: the sample has none |

## Feature F002 Get a reminder

requirements: FR-001

### In plain words
A member can get a reminder. Invented sample.

### What must be finished

| Part | Task |
|---|---|
| Business rules and settings | not needed: the sample has none |
| Roles and permissions | not needed: the sample has none |
| Pages and all their states | not needed: the sample has none |
| Texts in both languages | not needed: the sample has none |
| Data and API | not needed: the sample has none |
| Integrations and messages | T004 |
| Offline, money and limits | not needed: the sample has none |
| Security and personal data | not needed: the sample has none |
| Logs, alerts and reports | not needed: the sample has none |
| Tests, guide, switch and way back | not needed: the sample has none |
