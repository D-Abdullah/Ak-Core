/**
 * The whole API of this installation against the matrix that the owner confirmed (docs/11-security/). A new
 * address fails here until it has a mark and a row. It asks with an ID that does not exist and with an empty
 * body, so it sees who is let in and not what they get: that is for the access test of each module.
 *
 * It does not see: what `app.use` hangs in without a path, the jobs of the worker, a module that is not in
 * `ApiModule`, a rule for a single row, and whether a row of the matrix is right. Nor an address that is added in
 * `main.ts`, the usual place for API docs: register it in a module, or look at `main.ts` by hand in the review.
 */
import { randomUUIDv7 } from 'node:crypto';
import { Controller, Get, Module } from '@nestjs/common';
import type { INestApplication } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import type { DataSource } from 'typeorm';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import {
  addressesOf,
  configureHttp,
  emptyTestDatabase,
  FrameworkLog,
  Needs,
  openTestApplication,
  Public,
  rightsOf,
  signInForTest,
  testApplicationRole,
  unmarkedMethods,
  type Role,
} from '@app/platform';
import { ApiModule } from './api.module.js';
import { APP_DATABASES } from './database.js';

/** Who is let in, for each address. A role that is new in the code does not compile until it has a column. */
const MATRIX: Record<string, Record<Role | 'visitor', boolean>> = {
  'GET /health/live': { visitor: true, reader: true, editor: true },
  'GET /health/ready': { visitor: true, reader: true, editor: true },
  'GET /api/v1/pings': { visitor: false, reader: true, editor: true },
  'POST /api/v1/pings': { visitor: false, reader: false, editor: true },
  'GET /api/v1/stock/items/:id': { visitor: false, reader: true, editor: true },
  'POST /api/v1/stock/items': { visitor: false, reader: false, editor: true },
  'POST /api/v1/stock/holds': { visitor: false, reader: false, editor: true },
  'POST /api/v1/stock/holds/:id/payment': { visitor: false, reader: false, editor: true },
};
/** The one that this test plants: nobody has marked it. */
const FORGOTTEN = 'GET /api/v1/forgotten';
/**
 * What answers without the guard: the log address of the pages, and the answers of Nest to an error and to an unknown
 * address. One more is a decision.
 */
const WITHOUT_GUARD = ['USE /api/v1/client-logs', 'USE /api/v1', 'USE /api/v1', 'ALL /health/live', 'ALL /health/ready'];
const nobody = { visitor: false, reader: false, editor: false } satisfies Record<Role | 'visitor', boolean>;

@Controller('forgotten')
class ForgottenController {
  @Get()
  read() {
    return { open: true };
  }
}

let owner: DataSource;
let application: DataSource;
let api: INestApplication;
let url: string;

beforeAll(async () => {
  const database = process.env.TEST_DATABASE_URL;
  if (!database) throw new Error('TEST_DATABASE_URL is not set. Run the tests with: docker compose run --rm --build tools');
  owner = await emptyTestDatabase(database, ...APP_DATABASES);
  application = await openTestApplication(database, ...APP_DATABASES);
  @Module({ imports: [ApiModule.forRoot(application)], controllers: [ForgottenController] })
  class InstalledModule {}
  api = await NestFactory.create(InstalledModule, { bodyParser: false, logger: new FrameworkLog() });
  configureHttp(api);
  await api.listen(0, '127.0.0.1');
  url = await api.getUrl();
});

afterAll(async () => {
  await api?.close();
  await owner?.destroy();
});

describe('every address of this installation', () => {
  it('has a mark on its method, and the one without is found', () => {
    expect(unmarkedMethods(api)).toEqual(['ForgottenController.read']);
  });

  it('has a row in the matrix, and every row has its address', () => {
    expect(addressesOf(api)).toEqual([...Object.keys(MATRIX), FORGOTTEN, ...WITHOUT_GUARD].sort());
  });

  const cells = Object.entries({ ...MATRIX, [FORGOTTEN]: nobody }).flatMap(([address, row]) =>
    // A role that nobody defined gets what is open to everybody, and nothing else.
    Object.entries({ ...row, unknown: row.visitor }).map(([who, letIn]) => ({ address, who, letIn })),
  );
  it.each(cells)('$address lets $who in: $letIn', async ({ address, who, letIn }) => {
    const [method = '', path = ''] = address.split(' ');
    const { headers } = who === 'visitor' ? { headers: { 'sec-fetch-site': 'same-origin' } } : await signInForTest({ owner, application }, who as Role | 'unknown');
    const response = await fetch(url + path.replace(':id', randomUUIDv7()), {
      method,
      headers: { ...headers, 'content-type': 'application/json', 'idempotency-key': randomUUIDv7() },
      ...(method !== 'GET' && { body: '{}' }),
    });
    const refused = who === 'visitor' ? 401 : 403;
    if (letIn) expect([401, 403]).not.toContain(response.status);
    else expect(response.status).toBe(refused);
  });
});

describe('a mark', () => {
  it('cannot stand twice on one method', () => {
    expect(() => {
      class Both {
        @Public()
        @Needs('ping.ping.create')
        read() {}
      }
      return Both;
    }).toThrow('Both.read has two marks');
  });
});

describe('the user of the application', () => {
  it('cannot change who is a member, and of a session only that it has ended', async () => {
    const held = (await rightsOf(owner.manager, testApplicationRole().user)).filter(({ relation }) => ['members', 'sessions'].includes(relation));
    expect(held.map(({ relation, right }) => `${relation} ${right}`).sort()).toEqual([
      'members SELECT',
      'sessions INSERT',
      'sessions SELECT',
      'sessions UPDATE (revoked_at)',
    ]);
  });
});
