/**
 * Every optional switch of this installation is switched off, one at a time and all together, and the flows
 * that must never stop still work. The switches come from the registry, so a new one is covered without a
 * change here. The flows: a ping goes to the worker and back; an item is held once, becomes free when the
 * hold ends, and is sold when the provider says that a payment already sent was taken.
 */
import { randomUUIDv7 } from 'node:crypto';
import { Module } from '@nestjs/common';
import type { INestApplication, INestApplicationContext } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { DataSource } from 'typeorm';
import { PaymentProvider, PaymentService, pingDatabase, PingWorkerModule, stockDatabase } from '@app/ping';
import {
  configureHttp,
  emptyTestDatabase,
  FrameworkLog,
  inSingleTenant,
  JobsModule,
  openTestApplication,
  outboxDatabase,
  PlatformModule,
  RuntimeSettings,
  type SwitchDefinition,
} from '@app/platform';
import { ApiModule } from './api.module.js';
import { APP_DATABASES } from './database.js';
import { REGISTRY } from './settings-registry.js';

const OPTIONAL = [...REGISTRY.values()].filter((one): one is SwitchDefinition => one.kind === 'switch' && one.canBeOff);

let dataSource: DataSource;
let api: INestApplication;
let worker: INestApplicationContext;
let settings: RuntimeSettings;
let base: string;

beforeAll(async () => {
  const url = process.env.TEST_DATABASE_URL;
  const valkeyUrl = process.env.VALKEY_URL;
  if (!url || !valkeyUrl) throw new Error('Run the tests with: docker compose run --rm --build tools');
  dataSource = await emptyTestDatabase(url, ...APP_DATABASES);
  api = await NestFactory.create(ApiModule.forRoot(await openTestApplication(url, ...APP_DATABASES)), { bodyParser: false, logger: new FrameworkLog() });
  configureHttp(api);
  await api.listen(0, '127.0.0.1');
  base = `${await api.getUrl()}/api/v1`;

  @Module({
    imports: [
      PlatformModule.forRoot(await openTestApplication(url, outboxDatabase, pingDatabase, stockDatabase)),
      JobsModule.forRoot({ valkeyUrl, queuePrefix: `test-${randomUUIDv7()}`, concurrency: 2, outboxPollMs: 100 }),
      PingWorkerModule,
    ],
  })
  class TestWorkerModule {}
  worker = await NestFactory.createApplicationContext(TestWorkerModule, { logger: new FrameworkLog() });
  settings = api.get(RuntimeSettings, { strict: false });
});

afterAll(async () => {
  await worker?.close();
  await api?.close();
  await dataSource?.destroy();
});

const set = (key: string, value: boolean) => inSingleTenant(() => settings.set(key, value, { who: 'test', reason: 'switch test' }));

async function send(path: string, body?: object, key: string = randomUUIDv7()) {
  const response = await fetch(`${base}/${path}`, {
    method: body ? 'POST' : 'GET',
    headers: { 'content-type': 'application/json', 'idempotency-key': key },
    body: body ? JSON.stringify(body) : undefined,
  });
  return { status: response.status, body: (await response.json()) as Record<string, unknown> };
}

async function pingFlow(): Promise<void> {
  const created = await send('pings', { label: 'switch test' });
  expect(created.status).toBe(201);
  const deadline = Date.now() + 15000;
  for (;;) {
    const { body } = await send('pings');
    const found = (body.items as { id: string; status: string }[]).find((one) => one.id === created.body.id);
    if (found?.status === 'done') return;
    expect(Date.now()).toBeLessThan(deadline);
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
}

/** What this test asks of the fake provider of the running API. */
interface Fake {
  behaviour: string;
  message(reference: string, status: 'captured', money: { amountMinor: number; currency: string }): { body: string; signature: string };
}
const fake = () => api.get(PaymentProvider, { strict: false }) as unknown as Fake;

/** A payment that was sent and not answered, made while everything is on. */
async function openPayment() {
  const item = await send('stock/items', { quantity: 1, priceMinor: 900, currency: 'EGP' });
  const hold = await send('stock/holds', { itemId: item.body.id });
  fake().behaviour = 'down';
  const payment = await send(`stock/holds/${String(hold.body.id)}/payment`, {});
  fake().behaviour = 'succeed';
  expect(payment.body.state).toBe('unknown');
  return { holdId: String(hold.body.id), paymentId: String(payment.body.id) };
}

async function stockFlow(open: { holdId: string; paymentId: string }): Promise<void> {
  const item = await send('stock/items', { quantity: 1, priceMinor: 900, currency: 'EGP' });
  expect(item.status).toBe(201);
  const first = await send('stock/holds', { itemId: item.body.id });
  expect(first.status).toBe(201);
  expect((await send('stock/holds', { itemId: item.body.id })).body.code).toBe('SOLD_OUT');
  await dataSource.query("UPDATE stock_holds SET expires_at = now() - interval '1 second' WHERE id = $1", [first.body.id]);
  expect((await send('stock/holds', { itemId: item.body.id })).status).toBe(201);

  const message = fake().message(open.paymentId, 'captured', { amountMinor: 900, currency: 'EGP' });
  const payments = api.get(PaymentService, { strict: false });
  expect(await inSingleTenant(() => payments.message(message.body, message.signature))).toBe('applied');
  const [hold] = (await dataSource.query('SELECT state FROM stock_holds WHERE id = $1', [open.holdId])) as { state: string }[];
  expect(hold?.state).toBe('paid');
}

async function criticalFlows(off: SwitchDefinition[]) {
  const open = await openPayment();
  try {
    for (const one of off) await set(one.key, false);
    for (const one of off) expect(await inSingleTenant(() => settings.isOn(one))).toBe(false);
    await pingFlow();
    await stockFlow(open);
  } finally {
    for (const one of off) await set(one.key, true);
  }
}

describe('the critical flows', () => {
  it('have switches to be tested against', () => {
    expect(OPTIONAL.length).toBeGreaterThan(1);
  });

  it.each(OPTIONAL.map((one) => [one.key, one] as const))('work with %s off', async (_key, one) => {
    await criticalFlows([one]);
  });

  it('work with every optional switch off at once', async () => {
    await criticalFlows(OPTIONAL);
  });
});
