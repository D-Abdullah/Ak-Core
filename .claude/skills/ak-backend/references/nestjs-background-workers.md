# nestjs-background-workers

The worker is its own program (`apps/worker/src/main.ts`) without HTTP addresses of the application. Several may run at once.

## Wiring a module into it

Import the `...WorkerModule`, add the module's `DatabaseParts` to `createDataSource` (without it the first query fails: no metadata for the entity), and add the package to `package.json` and `tsconfig.json`.

**Switches in a job:** the worker starts `PlatformModule.forRoot(dataSource)` without a registry, so `RuntimeSettings` there knows no setting and `isOn` throws. A job that reads one needs the registry of the module passed as the second argument, `buildRegistry(...)` as in `apps/api/src/settings-registry.ts`.

## Start and stop

- Work starts in `onApplicationBootstrap`, not in a constructor.
- `enableShutdownHooks()` is set: on `SIGTERM` the job runner stops taking jobs and waits for the running ones. A timer or a connection that you open is closed in `onApplicationShutdown`, or the process does not end.
- A container that does not stop in time is killed. The job is then taken again after its lock ends: the rules of [jobs](bullmq-job-engineering.md) cover it.

## Every night, every hour

**There is no scheduler.** Adding one is a change in `libs/kernel/backend/platform`: **stop for the owner** first. No `setInterval` in a module: it runs once in every worker, and again after every start.

A job from a timetable carries no tenant and no trace, and the queue of the events refuses such a job. So the timetable gets its own queue in the platform, with its own `Worker`, listeners and closing. In `libs/kernel/backend/platform/src/timetable.ts`:

```ts
import { isDeepStrictEqual } from 'node:util';
import { Queue, Worker } from 'bullmq';
import { connectionOf, RETRY, type JobSettings } from './jobs.js';
import { log } from './log.js';

/** An ID without `:`, a cron pattern and the time zone it is read in. */
export interface Timetable {
  id: string;
  pattern: string;
  tz: string;
}

/** Plans the work if it is not planned yet, runs it when due, and returns what closes both. */
export async function startTimetable(settings: JobSettings, { id, pattern, tz }: Timetable, work: () => Promise<void>): Promise<() => Promise<void>> {
  const retry = settings.retry ?? RETRY;
  const opts = {
    attempts: retry.attempts,
    backoff: { type: 'exponential', delay: retry.delayMs, jitter: retry.jitter },
    removeOnComplete: { age: 3600 },
    removeOnFail: { age: 604800 },
  };
  const connection = { ...connectionOf(settings.valkeyUrl), maxRetriesPerRequest: null };
  const prefix = settings.queuePrefix;
  const queue = new Queue(id, { prefix, connection });
  const report = (error: unknown) => log.error({ code: 'QUEUE_UNAVAILABLE', error }, 'queue.error');
  queue.on('error', report);

  // Written only when new or changed: writing it again drops a run that came due while no worker ran.
  const stored = await queue.getJobScheduler(id);
  if (stored?.pattern !== pattern || stored.tz !== tz || !isDeepStrictEqual(stored.template?.opts, opts)) {
    await queue.upsertJobScheduler(id, { pattern, tz }, { name: id, opts });
  }

  const worker = new Worker(id, () => work(), { prefix, connection });
  worker.on('error', report);
  worker.on('failed', (job) => {
    void (async () => {
      if (!job || !(await job.isFailed())) return;
      log.error({ code: 'JOB_ABANDONED', topic: id, jobId: job.id, attempts: job.attemptsMade }, 'schedule.abandoned');
    })().catch(report);
  });
  return async () => {
    await worker.close();
    await queue.close();
  };
}
```

Three more lines of the platform: `export` before `function connectionOf` in `jobs.ts`; in `index.ts`, `export { startTimetable, type Timetable } from './timetable.js';` and `JobSettings` exported as a value (drop its `type`); in `platform.module.ts`, `JobsModule` exports `JobSettings` too.

**Why it reads first.** With BullMQ 6.3.13, `upsertJobScheduler` replaces the planned run. Called at every start, it removes a run that came due while no worker ran, and that night is lost without a line. `getJobScheduler` answers the stored pattern, zone and template (<https://github.com/taskforcesh/bullmq/blob/v6.3.13/src/classes/queue.ts>). A worker that was down over several runs makes up one of them. A change of the timetable can drop a due run. **A timetable lives in Valkey, not in the code:** to stop one, call `removeJobScheduler(id)` on its queue in the release that drops it.

In the module, a provider of the `...WorkerModule` only:

```ts
import { Injectable } from '@nestjs/common';
import type { OnApplicationBootstrap, OnApplicationShutdown } from '@nestjs/common';
import { SINGLE_TENANT_ID } from '@app/contracts-platform';
import { JobSettings, startTimetable } from '@app/platform';
import { forEachTenant } from './for-each-tenant.js';
import { NoteService } from './notes.service.js';

/** The nightly work of the notes. */
@Injectable()
export class NotesCleanup implements OnApplicationBootstrap, OnApplicationShutdown {
  private close?: () => Promise<void>;

  constructor(
    private readonly settings: JobSettings,
    private readonly notes: NoteService,
  ) {}

  async onApplicationBootstrap(): Promise<void> {
    this.close = await startTimetable(this.settings, { id: 'notes.cleanup', pattern: '0 15 2 * * *', tz: 'UTC' }, () =>
      forEachTenant([SINGLE_TENANT_ID], () => this.notes.removeOld()),
    );
  }

  async onApplicationShutdown(): Promise<void> {
    await this.close?.();
  }
}
```

With six fields, as here, the first is the seconds. Always name a time zone. Tried on Valkey on 2026-12-29 with a run every 20 seconds: no worker over one due time, or three, gives one run after the start; written at every start, it gives none. `for-each-tenant.ts` of the module:

```ts
import { newTraceId } from '@app/contracts-platform';
import type { TenantId } from '@app/contracts-platform';
import { log, runInContext } from '@app/platform';

/** Runs the work for each tenant in its own context. One that fails does not stop the others. */
export async function forEachTenant(tenants: readonly TenantId[], work: () => Promise<void>): Promise<void> {
  let failed = 0;
  for (const tenantId of tenants) {
    await runInContext({ tenantId, traceId: newTraceId() }, async () => {
      try {
        await work();
      } catch (error) {
        failed += 1;
        log.error({ code: 'JOB_FAILED', error }, 'schedule.tenant_failed');
      }
    });
  }
  if (failed > 0) throw new Error(`The scheduled work failed for ${failed} of ${tenants.length} tenants`);
}
```

The throw makes the queue try again, as `RETRY` of the platform says (10 attempts over more than six minutes), **also for the tenants that succeeded**: the work must bear a second run. The starting application has one tenant (`SINGLE_TENANT_ID`) and no list of tenants; a project with several keeps that list, and no module reads it from the rows of the others.

**A night that failed.** After the last attempt the log has `JOB_ABANDONED`: `node tooling/debug-kit/alerts.mjs` reports it (under `payment-failed`, whose runbook speaks of payments) and `errors.mjs` lists it. Both only when somebody runs them, and only while the line is still in the logs (`ak-operations`). **A night that never ran** (no worker since, Valkey emptied) writes nothing. After Valkey was emptied, no night runs until a worker starts again: restart it. And while Valkey is away at the start, `startTimetable` waits for it, so the worker and its health address open late. So the project builds: a stored time of the last good run, a check that it is recent, and a message that reaches somebody.

Sources: <https://docs.bullmq.io/guide/job-schedulers> (Context7 `/taskforcesh/bullmq`) and <https://docs.nestjs.com/fundamentals/lifecycle-events>, read 2026-12-29.
