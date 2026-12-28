/**
 * The stock sample with its API on a free port and a real PostgreSQL, for its tests. It empties the database
 * it is given, which must end in `_test`. The API and the crowd connect as the user of the application; the
 * `dataSource` that comes back is the one of the owner, who sees every tenant.
 */
import { randomUUIDv7 } from 'node:crypto';
import { Module } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { DataSource } from 'typeorm';
import { newTraceId, SINGLE_TENANT_ID } from '@app/contracts-platform';
import {
  applicationUrl,
  buildRegistry,
  configureHttp,
  emptyTestDatabase,
  FrameworkLog,
  openTestApplication,
  PlatformModule,
  runInContext,
  RuntimeSettings,
  settingsDatabase,
} from '@app/platform';
import type { FakePaymentProvider } from './adapters/fake-payment-provider.js';
import { PaymentProvider } from './payment-provider.js';
import { PaymentService } from './payment.service.js';
import { stockDatabase } from './stock.entity.js';
import { StockApiModule } from './stock.module.js';
import { StockService } from './stock.service.js';
import { stockSettings } from './stock.settings.js';

/** Runs the work for the one tenant, as a request would. */
export const asTenant = <Result>(work: () => Result): Result => runInContext({ tenantId: SINGLE_TENANT_ID, traceId: newTraceId() }, work);

export const newKey = () => randomUUIDv7();

export async function startStockSystem() {
  const url = process.env.TEST_DATABASE_URL;
  if (!url) throw new Error('TEST_DATABASE_URL is not set. Run the tests with: docker compose run --rm --build tools');
  const dataSource = await emptyTestDatabase(url, settingsDatabase, stockDatabase);

  const application = await openTestApplication(url, settingsDatabase, stockDatabase);

  @Module({ imports: [PlatformModule.forRoot(application, buildRegistry(stockSettings)), StockApiModule] })
  class TestModule {}
  const api = (await Test.createTestingModule({ imports: [TestModule] }).compile()).createNestApplication({
    bodyParser: false,
    logger: new FrameworkLog(),
  });
  configureHttp(api);
  await api.listen(0, '127.0.0.1');
  const apiUrl = await api.getUrl();

  return {
    api,
    apiUrl,
    dataSource,
    url,
    stock: api.get(StockService, { strict: false }),
    payments: api.get(PaymentService, { strict: false }),
    settings: api.get(RuntimeSettings, { strict: false }),
    provider: api.get<FakePaymentProvider>(PaymentProvider, { strict: false }),
    post: (path: string, body: object | undefined, key?: string) =>
      fetch(`${apiUrl}/api/v1/${path}`, {
        method: 'POST',
        headers: { 'content-type': 'application/json', ...(key && { 'idempotency-key': key }) },
        body: body ? JSON.stringify(body) : undefined,
      }),
    /** A second pool that is wide enough for many buyers to be inside the database at the same moment. */
    async crowd(connections: number): Promise<DataSource> {
      return new DataSource({ type: 'postgres', url: applicationUrl(url), entities: stockDatabase.entities, extra: { max: connections } }).initialize();
    },
    /** Lets the time of a hold run out, by the clock of the database. */
    async expire(holdId: string): Promise<void> {
      await dataSource.query("UPDATE stock_holds SET expires_at = now() - interval '1 second' WHERE id = $1", [holdId]);
    },
    async close(): Promise<void> {
      await api.close();
      await dataSource.destroy();
    },
  };
}

export type StockSystem = Awaited<ReturnType<typeof startStockSystem>>;
