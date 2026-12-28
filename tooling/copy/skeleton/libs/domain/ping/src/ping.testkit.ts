/**
 * Starts the API and the worker of this module against a real PostgreSQL and Valkey, for its tests.
 * It empties the database it is given, so it refuses a name that does not end in `_test`.
 */
import { randomUUIDv7 } from 'node:crypto';
import { Module } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { Test } from '@nestjs/testing';
import type { INestApplicationContext } from '@nestjs/common';
import { DataSource } from 'typeorm';
import {
  configureHttp,
  emptyTestDatabase,
  FrameworkLog,
  JobsModule,
  openTestApplication,
  outboxDatabase,
  PlatformModule,
  TenantResolver,
} from '@app/platform';
import { pingDatabase } from './ping.entity.js';
import { PingApiModule, PingWorkerModule } from './ping.module.js';

function setting(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`${name} is not set. Run the tests with: docker compose run --rm --build tools`);
  return value;
}

/** An empty, migrated test database, its address and the connection of its owner. */
export async function freshDatabase(): Promise<{ url: string; dataSource: DataSource }> {
  const url = setting('TEST_DATABASE_URL');
  return { url, dataSource: await emptyTestDatabase(url, outboxDatabase, pingDatabase) };
}

/**
 * The API on a free port, and a worker that starts when asked, both as the user of the application. The
 * `dataSource` that comes back is the one of the owner: it sees every tenant.
 */
export async function startTestSystem(tenants?: TenantResolver) {
  const { url, dataSource } = await freshDatabase();

  @Module({ imports: [PlatformModule.forRoot(await openTestApplication(url, outboxDatabase, pingDatabase)), PingApiModule] })
  class TestApiModule {}
  const builder = Test.createTestingModule({ imports: [TestApiModule] });
  if (tenants) builder.overrideProvider(TenantResolver).useValue(tenants);
  const api = (await builder.compile()).createNestApplication({ bodyParser: false, logger: new FrameworkLog() });
  configureHttp(api);
  await api.listen(0, '127.0.0.1');

  let worker: INestApplicationContext | undefined;
  return {
    apiUrl: await api.getUrl(),
    dataSource,
    api,
    async startWorker(): Promise<INestApplicationContext> {
      @Module({
        imports: [
          PlatformModule.forRoot(await openTestApplication(url, outboxDatabase, pingDatabase)),
          JobsModule.forRoot({
            valkeyUrl: setting('VALKEY_URL'),
            // Its own keys, so that the running worker does not take the jobs of a test.
            queuePrefix: `test-${randomUUIDv7()}`,
            concurrency: 2,
            outboxPollMs: 100,
            // The real waits are minutes; a test needs the same steps in seconds.
            retry: { attempts: 5, delayMs: 100, jitter: 0 },
          }),
          PingWorkerModule,
        ],
      })
      class TestWorkerModule {}
      worker = await NestFactory.createApplicationContext(TestWorkerModule, { logger: new FrameworkLog() });
      return worker;
    },
    async close(): Promise<void> {
      await worker?.close();
      await api.close();
      await dataSource.destroy();
    },
  };
}

/** Waits until the answer is there, and fails after `ms`. */
export async function until<Value>(ask: () => Promise<Value | undefined | false>, ms = 15000): Promise<Value> {
  const deadline = Date.now() + ms;
  for (;;) {
    const value = await ask();
    if (value) return value;
    if (Date.now() > deadline) throw new Error('Timed out');
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
}
