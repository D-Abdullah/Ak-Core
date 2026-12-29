/**
 * The worker as it starts, against the real database and queue: a job can read every setting, and the API
 * knows the same ones.
 */
import { randomUUIDv7 } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import type { INestApplicationContext } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { DataSource } from 'typeorm';
import { pingDatabase, stockSettings } from '@app/ping';
import {
  emptyTestDatabase,
  FrameworkLog,
  inSingleTenant,
  openTestApplication,
  outboxDatabase,
  RuntimeSettings,
  settingsDatabase,
} from '@app/platform';
import { WorkerModule } from './worker.module.js';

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

const registryLine = async (path: string) =>
  (await readFile(new URL(path, import.meta.url), 'utf8')).split('\n').find((line) => line.startsWith('export const REGISTRY'));

describe('the settings in the worker', () => {
  it('are readable by a job', async () => {
    const settings = worker.get(RuntimeSettings, { strict: false });
    expect(stockSettings.length).toBeGreaterThan(0);
    for (const one of stockSettings) {
      await inSingleTenant(async () => (one.kind === 'switch' ? settings.isOn(one) : settings.integer(one)));
    }
  });

  it('are the ones that the API knows', async () => {
    const own = await registryLine('../src/settings-registry.ts');
    expect(own).toBeDefined();
    expect(await registryLine('../../api/src/settings-registry.ts')).toBe(own);
  });
});
