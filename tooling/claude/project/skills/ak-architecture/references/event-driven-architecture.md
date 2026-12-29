# event-driven-architecture

Use an event when the caller must not wait, or the work may fail and be tried again. Otherwise call a function of the module's public entry.

What exists: an outbox in PostgreSQL, read by the worker, run as BullMQ jobs. Sample: `libs/domain/ping`.

1. The topic name and the schema of the payload stand in the contracts library (as `PING_REQUESTED` in `libs/contracts/ping/src/index.ts`).
2. In the same transaction as the change: `await addToOutbox(manager, TOPIC, { id })`. So a change that is rolled back sends nothing. IDs, not records.
3. The owning module registers **one** handler: `registry.register({ topic, schema, run, giveUp })` in a provider of its worker module. A second handler for the same topic throws "Two handlers for ...": there is no fan-out. Two reactions are one handler that does both safely, or two events.
4. **Delivery can repeat.** `run` must change nothing the second time (see `complete` in the service of `ping`). `giveUp` leaves a state that a person can see.
5. A new module with jobs: its worker module goes into `apps/worker/src/worker.module.ts`, its database parts into `createDataSource` in `apps/worker/src/main.ts`.
6. Do not build on the order between events.

An event store, event sourcing or another broker needs a record first.
