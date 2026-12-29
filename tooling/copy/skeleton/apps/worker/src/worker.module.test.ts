/**
 * The worker as it starts, against the real database and queue: a job can read every setting that the API
 * knows, and the two lists are the same.
 */
import { randomUUIDv7 } from 'node:crypto';
import type { INestApplicationContext } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { DataSource } from 'typeorm';
import { pingDatabase } from '@app/ping';
import {
  emptyTestDatabase,
  FrameworkLog,
  inSingleTenant,
  openTestApplication,
  outboxDatabase,
  RuntimeSettings,
  settingsDatabase,
  type SettingDefinition,
} from '@app/platform';
import { REGISTRY } from './settings-registry.js';
import { WorkerModule } from './worker.module.js';

// The list of the API as it was built, past the compiler: one app may not import from another, and only this
// test looks across. The whole list is compared, not the text that makes it.
const api = (await import(new URL('../../api/dist/settings-registry.js', import.meta.url).href)) as {
  REGISTRY: ReadonlyMap<string, SettingDefinition>;
};

const parts = [outboxDatabase, settingsDatabase, pingDatabase];
let dataSource: DataSource;
let worker: INestApplicationContext;

beforeAll(async () => {
  const url = process.env.TEST_DATABASE_URL;
  const valkeyUrl = process.env.VALKEY_URL;
  if (!url || !valkeyUrl) throw new Error('Run the tests with: docker compose run --rm --build tools');
  dataSource = await emptyTestDatabase(url, ...parts);
  const jobs = { valkeyUrl, queuePrefix: `test-${randomUUIDv7()}`, concurrency: 1, outboxPollMs: 100 };
  worker = await NestFactory.createApplicationContext(WorkerModule.forRoot(await openTestApplication(url, ...parts), jobs), {
    logger: new FrameworkLog(),
  });
});

afterAll(async () => {
  await worker?.close();
  await dataSource?.destroy();
});

describe('the settings in the worker', () => {
  it('are readable by a job, every one that the API knows', async () => {
    const settings = worker.get(RuntimeSettings, { strict: false });
    expect(api.REGISTRY.size).toBeGreaterThan(0);
    for (const one of api.REGISTRY.values()) {
      await inSingleTenant(async () => (one.kind === 'switch' ? settings.isOn(one) : settings.integer(one)));
    }
  });

  it('are the ones that the API knows, with the same limits and defaults', () => {
    expect(new Map(REGISTRY)).toEqual(new Map(api.REGISTRY));
  });
});
