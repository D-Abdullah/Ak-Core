# Update to 2.1: `bullmq` 6

`bullmq` 6 drops the old repeatable-job API: move such jobs **before** the upgrade. The sample application has none.
Guide (read 2026-12-28, VERIFIED): <https://docs.bullmq.io/guide/migrations/migrate-from-v5-to-v6>. Search your code for
`repeat:`, `getRepeatableJobs` and `new Repeat`, and run step 1: jobs stay in Valkey after their code is gone. Jobs
written by 5.81.6 still ran on 6.3.13 (by the source, only older keys with colons raise an error). Do not rely on that.

## Move them, while still on `bullmq` 5

Use the latest 5 release (5.81.6 on 2026-12-28). Deploy code without `add(..., { repeat })`, or it creates the old jobs
again. Back up the queue. Save this as `move-jobs.mjs`, with one scheduler for **each** job of step 1:

```js
import { Queue } from 'bullmq';

const url = new URL(process.env.VALKEY_URL);
const connection = { host: url.hostname, port: Number(url.port || 6379),
  username: decodeURIComponent(url.username), password: decodeURIComponent(url.password) };
const queue = new Queue('events', { connection, prefix: process.env.QUEUE_PREFIX ?? 'app' }); // as the application

// 1. Find the old jobs, without the new ids. Write the output down: it is what you need to go back.
const ids = ['report-daily', 'sync-hourly']; // every new id of step 2
const old = (await queue.getRepeatableJobs()).filter((job) => !ids.includes(job.key));
console.log(old);
// 2. Write the new schedulers. `data` is what the worker reads (jobs.ts): tenant, trace ID (32 hex) and payload.
const data = { tenantId: '01900000-0000-7000-8000-000000000001', traceId: '1'.repeat(32), payload: {} };
const opts = { attempts: 10, backoff: { type: 'exponential', delay: 1000 } };
// A `pattern` job: `name` is the topic that a handler is registered for.
await queue.upsertJobScheduler('report-daily', { pattern: '0 15 3 * * *', tz: 'UTC' }, { name: 'report', data, opts });
// An `every` job: without `startDate` it would run at once, and its rhythm would move.
const { next } = old.find((job) => job.name === 'sync');
await queue.upsertJobScheduler('sync-hourly', { every: 3600000, startDate: next }, { name: 'sync', data, opts });
// 3. Check that each new scheduler is there.
console.log(await queue.getJobSchedulers());
// 4. Remove every job of the list of step 1. Never use a newer list: it holds the new schedulers too.
for (const job of old) await queue.removeRepeatableByKey(job.key);
// 5. Check: only the new ids are left, each with a `next` time.
console.log((await queue.getRepeatableJobs()).map(({ key, next }) => ({ key, next })));
await queue.close();
```

The skeleton publishes no Valkey port, so run it in the worker container, once for each queue. After an error,
correct the script and run it again: the new ids in `ids` are never removed.
`docker compose cp move-jobs.mjs worker:/repo/libs/kernel/backend/platform/` and then
`docker compose exec -w /repo/libs/kernel/backend/platform worker node move-jobs.mjs`.

The list holds only `key`, `name`, `endDate`, `tz`, `pattern`, `every`, `next`: take data, options, `limit`, `startDate`
and `utc: true` (now `tz: 'UTC'`) from your code, for the move and the way back. `limit` counts from zero again: give the
runs left. Until step 4 both schedules are active: avoid due times of `pattern` jobs, finish before an `every` `next`.

## Upgrade

When step 5 shows no old key, take `bullmq` 6.3.13 and `ioredis` 5.11.1 (now your own dependency), change
`await this.queue.client` to `await this.queue.getBackend().client`, and upgrade every producer and worker.

## Go back

Tried with 5.81.6 and 6.3.13 on Valkey 9.2.2: a scheduler runs on 5, on 6, on 5 again, and with both at once without a
double run. Going back with a whole application was not tried.

- **Still on 5:** `removeJobScheduler(id)` for each new id, then add the old jobs again with your old code.
- **Already on 6:** install the old versions and lock file again. The schedulers stay, unless the old code comes back too.
