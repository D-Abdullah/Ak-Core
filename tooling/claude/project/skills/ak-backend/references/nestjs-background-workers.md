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

**There is no scheduler.** Adding one is a change in `libs/kernel/backend/platform`: ask the owner first. No `setInterval` in a module: it runs once in every worker, and again after every start.

A job from a timetable carries no tenant and no trace, and the queue of the events refuses such a job. So the timetable gets its own queue in the platform, and its handler does the work for one tenant after another:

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

The throw makes the queue try again, **also for the tenants that succeeded**: the work must bear a second run. The starting application has one tenant (`SINGLE_TENANT_ID`) and no list of tenants; a project with several keeps that list, and no module reads it from the rows of the others.

The timetable itself, set when the worker starts (the same ID again replaces it, so several workers are fine). This call was not run for this skill:

```ts
await queue.upsertJobScheduler(
  'notes.cleanup',
  { pattern: '0 15 2 * * *', tz: 'UTC' },
  { name: 'notes.cleanup', opts: { attempts: 5, backoff: { type: 'exponential', delay: 1000 }, removeOnComplete: { age: 3600 }, removeOnFail: { age: 604800 } } },
);
```

With six fields, as here, the first is the seconds. Always name a time zone. **A timetable lives in Valkey, not in the code:** removing the call does not stop it. Remove it with `queue.removeJobScheduler('notes.cleanup')` in the release that drops it.

Sources: <https://docs.bullmq.io/guide/job-schedulers> (Context7 `/taskforcesh/bullmq`) and <https://docs.nestjs.com/fundamentals/lifecycle-events>, read 2026-12-28.
