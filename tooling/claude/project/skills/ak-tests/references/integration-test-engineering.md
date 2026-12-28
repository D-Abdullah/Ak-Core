# integration-test-engineering

Real PostgreSQL, real Valkey, the real module. No fake database. Start from the testkit of the module; the sample is `libs/domain/ping/src/ping.testkit.ts`, a new module copies it.

## The two connections decide what a test proves

| Connection | Comes from | Sees |
|---|---|---|
| Owner | `system.dataSource` of the testkit | Every tenant: a superuser, no row rule holds |
| Application | `openTestApplication` inside the testkit, so `system.api` and the worker | Only the tenant of the work |

Prepare and look with the owner. **Act through the API or the service.** A test that reads with the owner and calls that "the tenant is closed" proves nothing about the wall.

## Example

Run in the sample. A project does not have this file; save yours as `libs/domain/ping/src/ping.list.test.ts`:

```ts
/** The list against a real PostgreSQL: empty, Arabic, and a second tenant that must not be seen. */
import { randomUUIDv7 } from 'node:crypto';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { newTraceId, tenantIdSchema } from '@app/contracts-platform';
import type { TenantId } from '@app/contracts-platform';
import { runInContext } from '@app/platform';
import { PingService } from './ping.service.js';
import { startTestSystem } from './ping.testkit.js';

let system: Awaited<ReturnType<typeof startTestSystem>>;
let pings: PingService;
let tenant: TenantId;

const newTenant = () => tenantIdSchema.parse(randomUUIDv7());
const as = <Result>(who: TenantId, work: () => Result) => runInContext({ tenantId: who, traceId: newTraceId() }, work);

beforeAll(async () => {
  system = await startTestSystem();
  pings = system.api.get(PingService, { strict: false });
});

// A tenant of its own for every test: no test reads what another one left.
beforeEach(() => {
  tenant = newTenant();
});

afterAll(async () => {
  await system?.close();
});

describe('the list of a tenant', () => {
  it('is empty for a new tenant', async () => {
    expect(await as(tenant, () => pings.list())).toEqual([]);
  });

  it('keeps Arabic text and leaves out another tenant', async () => {
    await as(tenant, () => pings.create({ label: 'طلب رقم ١٢' }));
    await as(newTenant(), () => pings.create({ label: 'of another tenant' }));
    expect((await as(tenant, () => pings.list())).map((ping) => ping.label)).toEqual(['طلب رقم ١٢']);
  });
});
```

```bash
docker compose run --rm --build tools pnpm exec vitest run ping.list
```

## What a module owes, with the sample that shows it

| Promise | Sample |
|---|---|
| The request reaches the database and the job | `ping.flow.test.ts` |
| Another tenant sees and changes nothing, also inside a job | `ping.tenant.test.ts`, `apps/api/src/tenant-wall.test.ts` |
| Every table is closed and named in `rights` | `apps/api/src/tenant-tables.test.ts` |
| Every migration goes down and up again | `ping.migration.test.ts` |
| A second delivery of an event changes nothing | `ping.flow.test.ts` |
| Many buyers at once sell nothing twice | `stock/stock.test.ts` (`system.crowd`) |

- Wait with `until` of the testkit, never with a fixed sleep.
- To make the database refuse in the middle, plant a trigger on the owner connection and drop it in `finally` (`ping.flow.test.ts`).
- The tenant of a request comes from a `TenantResolver`; a test overrides it (`ping.tenant.test.ts`). The running programs never take it from the caller.
- The test user is the application user with `_test` behind it; the tests never change the user of the running stack.
