# System patterns standard

Status `PROPOSED`, version 0.1.0. Nine patterns that are cheap in the first table and costly to add later.

## 1. What the specification already says

Read these first; the sections below add only what is missing. Paths are under `docs/spec/core/`.

| Subject | Already said (file:line) | Missing, and added here |
|---|---|---|
| Switches and settings | Three mechanisms, flag model, kill switches: `part-09-feature-toggling.md`:5, :33, :9 and :55. Typed settings registry with versions and audit: `part-08-platform-kernel.md`:103 | What can never be switched off, the answer when the store cannot be read, a stored value that is out of bounds, a test with each optional feature off |
| A database that only grows | Change after freeze, expand then contract, what one release must not do: `part-12-data.md`:70, :74, :81. Migration lint: :86 | What the lint refuses, the written record, a rule for deleting data |
| Limited stock and money | Idempotency and concurrency: `part-11-backend.md`:30, :31. Money as minor units: `part-12-data.md`:24. Payments, states, reconciliation: `part-08-platform-kernel.md`:224. Booking and inventory pack: `part-10-capability-packs.md`:12 | Late, repeated and out-of-order messages, payment after a hold ended, race and load tests |
| Outside services | Adapters: `part-08-platform-kernel.md`:224, :133. Time limits, retries, circuit breakers, degraded mode: `part-11-backend.md`:55, :56, :57, :60 | A fake with failure cases, a rule that keeps the provider inside its adapter, the answer to "down" |
| Work without a connection | Offline-first mobile pack: `part-10-capability-packs.md`:25. Offline page state: `part-15-page-map.md`:170 | What a device may decide alone, the queue, conflicts, device states |
| Two people for sensitive steps | Maker-checker pack: `part-10-capability-packs.md`:10. Audit log: `part-08-platform-kernel.md`:147 | Requester never approves, exports, opening sensitive data is recorded |
| Personal data | Data classes: `part-12-data.md`:9. Retention question: :56. Privacy center: `part-08-platform-kernel.md`:172. Baseline: `part-19-security-and-privacy.md`:29 | One row for each data type with owner and period, consent version |
| Back to work after a failure | Backups and targets: `part-22-observability.md`:12. Restore drill: `part-18-quality.md`:22. Deploy order: `part-12-data.md`:88. Change freeze: `part-21-environments-and-delivery.md`:33 | One command back, freeze during critical hours as a setting of the project |
| A replaceable look | Tokens and theming: `part-08-platform-kernel.md`:111. Design system: `part-14-design-system.md`:63 | A second test theme as the proof |

Part 9 keeps flags (K07, through OpenFeature) apart from settings (K06). The sample keeps its few switches with its settings until K07 exists; a product uses K07 for targeting and rollout.

Sections 2 to 5 are shown once, in the sample application of the copy (`tooling/copy/`). Sections 6 to 10 are rules only.

## 2. Switches and settings

- Every feature has a switch, and every business rule or number is a typed setting: key, type, default, limits, whether it can be off, what stops when it is off. All sit in one registry, and code reads a setting through its definition, never by a text.
- Values are per tenant. The server refuses a wrong type and a value outside the limits. The database writes the history itself (old, new, who, when, why, and the database user that was connected), refuses a change to it, and refuses to empty the values at once. This does not hold against someone who may change the tables, or who writes as the database user of the program: a product gives the program a user that does not own the tables.
- What can never be off is marked so in the registry, and the server answers "on" whatever is stored. Money rules, tenant separation, history, signature checks and idempotency are never switches that code could skip.
- Each key states its answer when the store cannot be read or holds a wrong value: the side that loses no money and opens no access.
- A test switches off every optional switch of the registry, one at a time and all together, and runs the critical flows. The owner names those flows.
- A page that changes settings needs sign-in and a permission first; until then an operator's command does it. No open address changes a setting.

## 3. A database that only grows

After the first real data: add, fill, switch, and clean up much later (Part 12.6). A script reads the migrations and refuses what loses data or breaks the release that still runs: dropping or renaming, a changed type, a required column without a default that always has a value, a new required rule on an old column, a unique or check rule on filled data without the two-step form, overwriting or deleting rows. It passes only what it knows; SQL that it cannot read is refused. One gap stays: it cannot know how large a table is, so it passes a plain `CREATE INDEX`, which stops writes until it is built. Part 12 (:81, :86) asks for `CONCURRENTLY` on a large table; the writer and the reviewer check that. Such an index is alone in a migration without a transaction, and a failed build leaves an invalid index to drop by hand (`tooling/copy/skeleton-patterns/README.md`). A removal needs a written record: date, reason, and the release that stopped using the field. A record is not an approval: a step that destroys data keeps the approvals of Parts 12.6 and 19.

## 4. Limited stock and money

- The database refuses one item too many, whatever the code does: a count that follows the holds, with a check on it. A hold has an end time, judged by the clock of the database.
- Every step that makes a hold or a payment carries an idempotency key that the database keeps unique. A hold has one open payment and is paid once. The provider gets the ID of our payment as its key, never the key of the client: two tenants may send the same one.
- The price is the one at the moment of payment, not of the hold. This is a choice: a product that promises the price during the hold stores it on the hold.
- Our payment is saved before the provider is asked. No answer means `unknown`, never "not charged".
- Provider messages are signed, remembered in the same transaction as their effect, and safe in any order: a captured payment is never undone by an earlier step.
- The direct answer and the message of the provider both carry amount and currency, and both are compared with our payment. Money that arrives after the hold ended, or another amount before the sale, sells nothing and is marked `refund_due`. Another amount after the sale leaves the sale as it is and is reported (`PAYMENT_AMOUNT_DIFFERS`); a person settles it.
- Money is a whole number of minor units with its currency.
- The daily matching is one function on two lists: only theirs, only ours, another amount, a refund owed, listed twice. A refund that the provider lists as paid back is no longer a difference.
- A race test (50 or more buyers for one item, repeated, on the real database) is shown to fail without the rule. A load test (k6) reads its limits from a file.

## 5. Outside services

Each provider (payment, SMS, email, storage, AI) has one adapter behind an interface of the module, a fake with success, refusal, slow, down, another amount and a repeated message, a time limit, a switch, and a written answer to "down". For payments: it stays `unknown`, nothing is charged with a new key, and the message settles it. When no message comes, the matching shows it and a person settles it. Lint refuses a provider package, a network call and an adapter import outside its place; the module that wires an adapter names it only inside its `@Module` decorator. It reads names and is not a sandbox. A real adapter adds a circuit breaker (Part 11.5) and retries only what is safe to repeat.

## 6. Work without a connection

Write for each action whether a device may decide it alone, for how long, and up to what amount. Money and stock are decided by the server, unless the owner sets a limit of loss. Actions wait in a queue, each with an ID of its own, are sent in order and are safe to repeat; after it reconnects the device is shown which were repeats. One rule names who wins each kind of conflict. One screen shows each device: last contact, waiting actions, the oldest of them, clock error. For device messages see [11-logs-and-traces.md](11-logs-and-traces.md) and try them with its simulator.

## 7. Two people for sensitive steps

Money out, permissions, refunds, price changes and data exports are requests: what, why, who asked, who approved, when. The server refuses an approval by the one who asked, and an approval of a request that was changed after it. Opening sensitive personal data writes an audit record too (K13).

## 8. Personal data

One table with a row for each data type: class (Part 12.1), owner, why it is kept, for how long, what happens then (delete or anonymise), and where it goes. Consent is stored with the version of its text and the time. Export and deletion work for one person across every module (K17) and are tried before release.

## 9. Back to work after a failure

A backup sits outside the server. A restore is practised, and its time is written down with the date (Part 18). One command puts the earlier release back; section 3 is what makes that safe. The hours in which nothing is released are written in the project.

## 10. A replaceable look

Colours, fonts and logo come from the theme only. A test applies a second theme: it changes values and no page. A page that needed a change had a value of its own.

## 11. Quality checklist

| Check | Question | Who |
|---|---|---|
| SP1 | Does the switch test cover every optional switch, and are its flows the ones the owner named? | Owner |
| SP2 | Does the migration guard run before every merge, and has every record a real clean-up behind it? | Reviewer |
| SP3 | Does the race test fail when the protection is taken out? | Reviewer |
| SP4 | Is there a written answer for each provider when it is down? | Owner |
| SP5 | Was a restore timed in the last month? | Owner |
