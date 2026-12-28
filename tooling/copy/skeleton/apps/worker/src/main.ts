/**
 * Starts the worker: it publishes the outbox and runs the jobs of the modules. It serves no API, only its
 * health addresses.
 */
import 'reflect-metadata';
import { Module } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { z } from 'zod';
import { pingDatabase, PingWorkerModule } from '@app/ping';
import {
  commonSettings,
  configureLog,
  createDataSource,
  FrameworkLog,
  JobRunner,
  JobsModule,
  log,
  openForApplication,
  outboxDatabase,
  PlatformModule,
  readSettings,
  serveHealth,
} from '@app/platform';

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

const dataSource = await openForApplication(createDataSource(settings.DATABASE_URL, outboxDatabase, pingDatabase));

@Module({
  imports: [
    PlatformModule.forRoot(dataSource),
    JobsModule.forRoot({
      valkeyUrl: settings.VALKEY_URL,
      queuePrefix: settings.QUEUE_PREFIX,
      concurrency: settings.JOB_CONCURRENCY,
      outboxPollMs: settings.OUTBOX_POLL_MS,
    }),
    PingWorkerModule,
  ],
})
class WorkerModule {}

const app = await NestFactory.createApplicationContext(WorkerModule, { logger: new FrameworkLog(), abortOnError: false });
app.enableShutdownHooks();

const jobs = app.get(JobRunner);
const health = serveHealth(settings.HEALTH_PORT, { database: () => dataSource.query('SELECT 1'), queue: () => jobs.ping() });
// The health server would keep the process alive after Nest has stopped.
process.once('SIGTERM', () => health.close());
log.info({}, 'worker.started');
