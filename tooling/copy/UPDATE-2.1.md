# Update to 2.1: `bullmq` 6

For a project that runs `bullmq` 5. `bullmq` 6 cannot run the old repeatable jobs, so move them **before** the
upgrade. The sample application has no repeatable job: if you added none, only take the new versions.

Source: <https://docs.bullmq.io/guide/migrations/migrate-from-v5-to-v6> (read 2026-12-28, VERIFIED).

## Do you have repeatable jobs?

Search your code for `repeat:`, `getRepeatableJobs`, `removeRepeatable` and `new Repeat`. Also run step 1: jobs stay
in Valkey after their code is gone.

## Move them, while still on `bullmq` 5

Use the latest 5 release (5.81.6 on 2026-12-28). Deploy code that no longer calls `add(..., { repeat })`, or it
creates the old jobs again. Take a backup of the queue. Then, for each queue, with the **same name and prefix** as the
application (the skeleton: queue `events`, prefix `QUEUE_PREFIX`):

```js
// 1. Find. Write the output down: it is what you need to go back.
const old = await queue.getRepeatableJobs();
console.log(old);

// 2. Write one scheduler for each, under a new id. The list holds no data and no job options:
//    take them from the code that added the job.
await queue.upsertJobScheduler(
  'report-daily',
  { pattern: '0 15 3 * * *', tz: 'UTC' },
  { name: 'report', data: { kind: 'daily' }, opts: { attempts: 5, backoff: 3000 } },
);

// 3. Check that each new scheduler is there.
console.log(await queue.getJobSchedulers());

// 4. Remove the old ones, by the keys of step 1. Never remove the whole of a new list: it holds the schedulers too.
for (const job of old) await queue.removeRepeatableByKey(job.key);

// 5. Check: only the new ids are left, and each has a `next` time.
console.log((await queue.getRepeatableJobs()).map(({ key, next }) => ({ key, next })));
```

The options carry over by name: `pattern`, `every`, `limit`, `startDate`, `endDate`, `tz`; `utc: true` becomes
`tz: 'UTC'`. Between steps 2 and 4 both the old and the new schedule are active, so a job that is due then runs twice:
do the move away from the due times. Run the script once; a second run would list the new schedulers as old.

## Upgrade

When step 5 shows no old key in any queue: take `bullmq` 6.3.13 and `ioredis` 5.11.1 (now a dependency of your own),
and change `await this.queue.client` to `await this.queue.getBackend().client`. Upgrade every producer and worker.

## Go back

- **Still on 5:** call `queue.removeJobScheduler('report-daily')` for each new id, then add the old jobs again from the
  output of step 1 with your old code.
- **Already on 6:** install the old versions and lock file again. `bullmq` 5.81.6 has Job Schedulers, so the new
  schedulers stay. Remove them only if you also go back to the old code, as above.
