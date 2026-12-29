# bullmq-job-engineering

**A module never touches the queue.** The change and its event are saved in one transaction; the worker carries the event to the queue with tenant and trace.

```ts
await this.dataSource.transaction(async (manager) => {
  await tenantRows(manager, NoteRow).insert(row);
  await addToOutbox(manager, NOTE_CREATED, { noteId: row.id });
});
```

The handler is registered in the worker module, as `PingJobs` in `ping.module.ts`: `topic`, `schema`, `run`, `giveUp`. One handler for each topic.

## A job runs at least once, not exactly once

It runs again after an error (10 attempts, the waits double from 1 s), when a worker dies, and when the lock of a job (30 s) is not renewed because the process was blocked; then two workers can run it **at the same moment**. A job whose worker dies twice fails for good, whatever attempts are left (`maxStalledCount` is 1).

- Make the change conditional in the database: `update({ id, status: 'pending' }, ...)` and go on only when it changed a row. Reading first and deciding in the code loses the race.
- A call to an outside service gets a key of your own record (the ID), so that the service drops the second call. Without that, write the attempt down before the call, and treat "no answer" as unknown, never as failed (the stock sample does).
- `run` throws when the work is not done. A caught and swallowed error ends the job as done.
- `giveUp` writes the failure into the module's data. It may run twice, and without any `run` before it.
- The payload holds IDs. The handler reads the current row, and a row that is gone is not an error.

## A release changes while jobs wait

Events wait in the outbox and in the queue across a release.

- A new topic: the worker that handles it starts before the API that publishes it. A worker without the handler fails every attempt, and after the last one nothing runs the job again.
- A payload schema stays able to read the old payload: add optional fields only; do not rename or remove one in the same release.

## When something is stuck

`docker compose logs worker`, then the trace: `node tooling/debug-kit/trace.mjs <id>`. Sent events that never finished are not sent again by themselves: `ak-recovery`.

BullMQ 6 has **no repeatable jobs**: `repeat` in `add` and `getRepeatableJobs` are gone. For a timetable see [workers](nestjs-background-workers.md). A job ID of your own holds no `:`.

Sources: <https://docs.bullmq.io/guide/jobs/stalled>, <https://docs.bullmq.io/bull/important-notes>, <https://docs.bullmq.io/guide/migrations/migrate-from-v5-to-v6> (through Context7 `/taskforcesh/bullmq`, read 2026-12-28).
