/**
 * Runs background jobs: relays the outbox to the queue and hands each job to the module that registered for
 * it, inside the tenant and trace of the job. It has no job of its own and no schedule.
 */
import { Injectable } from '@nestjs/common';
import type { OnApplicationBootstrap, OnApplicationShutdown } from '@nestjs/common';
import { Queue, Worker } from 'bullmq';
import type { Job, RedisOptions } from 'bullmq';
import { DataSource } from 'typeorm';
import { z } from 'zod';
import { tenantIdSchema, traceIdSchema } from '@app/contracts-platform';
import { runInContext } from './context.js';
import { log } from './log.js';
import { relayOutbox } from './outbox.js';
import type { OutboxEvent } from './outbox.js';

const QUEUE = 'events';

/** How often a job is tried. */
export interface Retry {
  attempts: number;
  /** Wait before the second attempt. It doubles each time. */
  delayMs: number;
  /** Share of each wait that is left to chance, so that waiting jobs do not all return at once. */
  jitter: number;
}
/** The tries spread over more than six minutes, so that a restart or a short outage costs no job. */
export const RETRY: Retry = { attempts: 10, delayMs: 1000, jitter: 0.2 };
/** Wait between two passes over the failed jobs. */
const SWEEP_MS = 30_000;
/** Failed jobs read at a time. */
const SWEEP_PAGE = 100;
/** Longest wait for the queue to answer the publisher, which holds a database transaction meanwhile. */
const PUBLISH_TIMEOUT_MS = 5000;
/** Finished jobs are kept this long, so that a repeated publish of the same event is still seen as one. */
const KEEP_DONE_SECONDS = 3600;
const KEEP_FAILED_SECONDS = 7 * 24 * 3600;

/** What every job carries. It is checked again on the way out of the queue. */
const jobDataSchema = z.object({
  tenantId: tenantIdSchema,
  traceId: traceIdSchema,
  payload: z.unknown(),
});

/** What a module does for one event. `run` may be called more than once for the same event. */
export interface JobHandler<Payload> {
  topic: string;
  schema: z.ZodType<Payload>;
  run(payload: Payload): Promise<void>;
  /**
   * Called when a job has failed for good, so that the failure shows in the module's own data. It may be called
   * more than once, and `run` may never have been called: a worker that dies with a job can fail it.
   */
  giveUp(payload: Payload): Promise<void>;
}

/** Modules register their handlers here while they start. */
@Injectable()
export class JobRegistry {
  private readonly handlers = new Map<string, JobHandler<unknown>>();

  register<Payload>(handler: JobHandler<Payload>): void {
    if (this.handlers.has(handler.topic)) throw new Error(`Two handlers for ${handler.topic}`);
    this.handlers.set(handler.topic, handler as JobHandler<unknown>);
  }

  get(topic: string): JobHandler<unknown> {
    const handler = this.handlers.get(topic);
    if (!handler) throw new Error(`No handler for ${topic}: register one in the module that owns the event`);
    return handler;
  }
}

/** Settings of the queue. */
export abstract class JobSettings {
  abstract valkeyUrl: string;
  /** Keeps the keys of one install apart from another on the same server. */
  abstract queuePrefix: string;
  /** Jobs that one worker process runs at a time. */
  abstract concurrency: number;
  /** Wait between two passes over the outbox. */
  abstract outboxPollMs: number;
  /** For tests, which cannot wait minutes. Default: RETRY. */
  retry?: Retry;
  /** For tests. Default: thirty seconds. */
  sweepMs?: number;
}

/** Runs in the worker only: relays the outbox and handles the jobs of the queue. */
@Injectable()
export class JobRunner implements OnApplicationBootstrap, OnApplicationShutdown {
  private queue?: Queue;
  private worker?: Worker;
  private timer?: NodeJS.Timeout;
  private pass: Promise<void> = Promise.resolve();
  private sweepTimer?: NodeJS.Timeout;
  private sweeping: Promise<void> = Promise.resolve();
  private stopping = false;

  constructor(
    private readonly settings: JobSettings,
    private readonly registry: JobRegistry,
    private readonly dataSource: DataSource,
  ) {}

  onApplicationBootstrap(): void {
    const connection = connectionOf(this.settings.valkeyUrl);
    const prefix = this.settings.queuePrefix;

    // The publisher fails at once when the queue is away, and after a while when it is silent; the event stays
    // in the outbox for the next pass.
    this.queue = new Queue(QUEUE, {
      prefix,
      connection: { ...connection, enableOfflineQueue: false, maxRetriesPerRequest: 1, commandTimeout: PUBLISH_TIMEOUT_MS },
    });
    // The consumer keeps trying instead, as BullMQ requires of a worker.
    this.worker = new Worker(QUEUE, (job) => this.run(job), {
      prefix,
      concurrency: this.settings.concurrency,
      connection: { ...connection, maxRetriesPerRequest: null },
    });
    const report = (error: Error) => log.error({ code: 'QUEUE_UNAVAILABLE', error }, 'queue.error');
    this.queue.on('error', report);
    this.worker.on('error', report);
    // Comes after every failed attempt, also for a job that the queue fails without running it.
    this.worker.on('failed', (job) => {
      if (job) void this.giveUpOn(job);
    });
    this.schedule(0);
    this.scheduleSweep(0);
  }

  /** Lets the running jobs finish, then closes. */
  async onApplicationShutdown(): Promise<void> {
    this.stopping = true;
    clearTimeout(this.timer);
    clearTimeout(this.sweepTimer);
    await this.pass;
    await this.sweeping;
    await this.worker?.close();
    await this.queue?.close();
  }

  /** Fails when the queue cannot be reached. */
  async ping(): Promise<void> {
    if (!this.queue) throw new Error('Jobs are not started');
    // Any cheap read will do: it fails at once while the connection is down.
    await (await this.queue.getBackend().client).get(`${this.settings.queuePrefix}:health`);
  }

  private schedule(delay: number): void {
    if (this.stopping) return;
    this.timer = setTimeout(() => {
      this.pass = relayOutbox(this.dataSource, (event) => this.publish(event))
        .then(() => undefined)
        .catch((error: unknown) => log.error({ code: 'OUTBOX_PUBLISH_FAILED', error }, 'outbox.failed'))
        .finally(() => this.schedule(this.settings.outboxPollMs));
    }, delay);
  }

  /**
   * The second chance for `giveUp`: the database may have been away when the job failed, and a worker may
   * have died before it heard of the failure.
   */
  private scheduleSweep(delay: number): void {
    if (this.stopping) return;
    this.sweepTimer = setTimeout(() => {
      this.sweeping = this.sweep()
        .catch((error: unknown) => log.error({ code: 'SWEEP_FAILED', error }, 'sweep.failed'))
        .finally(() => this.scheduleSweep(this.settings.sweepMs ?? SWEEP_MS));
    }, delay);
  }

  private async sweep(): Promise<void> {
    for (let start = 0; !this.stopping; start += SWEEP_PAGE) {
      const jobs = await this.queue!.getFailed(start, start + SWEEP_PAGE - 1);
      for (const job of jobs) await this.giveUpOn(job);
      if (jobs.length < SWEEP_PAGE) return;
    }
  }

  /** Tells the module of a job that it failed for good, and marks the job when that has worked. */
  private async giveUpOn(job: Job): Promise<void> {
    try {
      if (job.data.givenUp || !(await job.isFailed())) return;
      const { tenantId, traceId, payload } = jobDataSchema.parse(job.data);
      await runInContext({ tenantId, traceId }, async () => {
        log.error({ code: 'JOB_ABANDONED', topic: job.name, jobId: job.id, attempts: job.attemptsMade }, 'job.abandoned');
        const handler = this.registry.get(job.name);
        await handler.giveUp(handler.schema.parse(payload));
      });
      await job.updateData({ ...job.data, givenUp: true });
    } catch (error) {
      log.error({ code: 'JOB_GIVEUP_FAILED', jobId: job.id, error }, 'job.giveup_failed');
    }
  }

  private async publish(event: OutboxEvent): Promise<void> {
    const { tenantId, traceId, payload } = event;
    const retry = this.settings.retry ?? RETRY;
    await this.queue!.add(
      event.topic,
      { tenantId, traceId, payload },
      {
        jobId: event.id,
        attempts: retry.attempts,
        backoff: { type: 'exponential', delay: retry.delayMs, jitter: retry.jitter },
        removeOnComplete: { age: KEEP_DONE_SECONDS },
        removeOnFail: { age: KEEP_FAILED_SECONDS },
      },
    );
  }

  private async run(job: Job): Promise<void> {
    const { tenantId, traceId, payload } = jobDataSchema.parse(job.data);
    await runInContext({ tenantId, traceId }, async () => {
      const about = { topic: job.name, jobId: job.id, attempt: job.attemptsMade + 1 };
      log.info(about, 'job.started');
      const started = performance.now();
      const ms = () => Math.round(performance.now() - started);
      try {
        const handler = this.registry.get(job.name);
        await handler.run(handler.schema.parse(payload));
        log.info({ ...about, ms: ms() }, 'job.done');
      } catch (error) {
        log.error({ ...about, ms: ms(), code: 'JOB_FAILED', error }, 'job.failed');
        throw error;
      }
    });
  }
}

function connectionOf(valkeyUrl: string): RedisOptions {
  // Only host, port, user and password reach the client. The text is judged as it was typed, because the URL parser
  // takes segments such as /jobs/.. or /%2E away. The message never holds the address: it has a password.
  if (!/^redis:\/\/[^/?#]*\/?$/i.test(valkeyUrl.trim())) {
    throw new Error(
      'VALKEY_URL takes redis://host:port only: a database number, path or option in it would be ignored. Keep projects apart with QUEUE_PREFIX.',
    );
  }
  const url = new URL(valkeyUrl);
  return {
    host: url.hostname,
    port: Number(url.port || 6379),
    ...(url.username && { username: decodeURIComponent(url.username) }),
    ...(url.password && { password: decodeURIComponent(url.password) }),
    connectTimeout: 5000,
  };
}
