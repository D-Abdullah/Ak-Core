/**
 * Starts the worker: it publishes the outbox and runs the jobs of the modules. It serves no API, only its
 * health addresses.
 */
import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { z } from 'zod';
import { pingDatabase } from '@app/ping';
import {
  commonSettings,
  configureLog,
  createDataSource,
  FrameworkLog,
  JobRunner,
  log,
  openForApplication,
  outboxDatabase,
  readSettings,
  serveHealth,
  settingsDatabase,
} from '@app/platform';
import { WorkerModule } from './worker.module.js';

const settings = readSettings(
  commonSettings.extend({
    /** Valkey connection address; it may hold a password. */
    VALKEY_URL: z.url({ protocol: /^redis$/ }),
    QUEUE_PREFIX: z.string().min(1).default('app'),
    JOB_CONCURRENCY: z.coerce.number().int().min(1).default(5),
    OUTBOX_POLL_MS: z.coerce.number().int().min(50).default(250),
    HEALTH_PORT: z.coerce.number().int().default(3001),
  }),
);
configureLog('worker', settings.LOG_LEVEL);

const dataSource = await openForApplication(createDataSource(settings.DATABASE_URL, outboxDatabase, settingsDatabase, pingDatabase));

const worker = WorkerModule.forRoot(dataSource, {
  valkeyUrl: settings.VALKEY_URL,
  queuePrefix: settings.QUEUE_PREFIX,
  concurrency: settings.JOB_CONCURRENCY,
  outboxPollMs: settings.OUTBOX_POLL_MS,
});
const app = await NestFactory.createApplicationContext(worker, { logger: new FrameworkLog(), abortOnError: false });
app.enableShutdownHooks();

const jobs = app.get(JobRunner);
const health = serveHealth(settings.HEALTH_PORT, { database: () => dataSource.query('SELECT 1'), queue: () => jobs.ping() });
// The health server would keep the process alive after Nest has stopped.
process.once('SIGTERM', () => health.close());
log.info({}, 'worker.started');
