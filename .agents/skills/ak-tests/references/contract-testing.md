# contract-testing

The contracts are the Zod schemas in `libs/contracts/`. API, worker and page read them, so a contract test checks two things: what is sent matches the schema, and an older reader survives a newer sender. The design of a contract belongs to `ak-api`.

## What the server really sends

`parse` drops a field that the schema does not name, so a server that sends a secret field still passes. Compare the field names too. Run in the sample. A project does not have this file; save yours as `libs/domain/ping/src/ping.contract.test.ts`:

```ts
/** What the running API sends is what the contract names, no field more and no field less. */
import { afterAll, beforeAll, expect, it } from 'vitest';
import { pingListSchema, pingSchema } from '@app/contracts-ping';
import { startTestSystem } from './ping.testkit.js';

let system: Awaited<ReturnType<typeof startTestSystem>>;

beforeAll(async () => {
  system = await startTestSystem();
});

afterAll(async () => {
  await system?.close();
});

it('lists pings with exactly the fields of the contract', async () => {
  const url = `${system.apiUrl}/api/v1/pings`;
  const sent = await fetch(url, { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{"label":"a"}' });
  expect(sent.status).toBe(201);
  const listed = await fetch(url);
  expect(listed.status).toBe(200);
  const body = (await listed.json()) as { items: object[] };
  pingListSchema.parse(body);
  // An empty list would prove nothing, and parse() alone drops a field that should never have left the server,
  // beside the items as well as inside one.
  expect(Object.keys(body).sort()).toEqual(Object.keys(pingListSchema.shape).sort());
  expect(body.items).toHaveLength(1);
  expect(Object.keys(body.items[0]!).sort()).toEqual(Object.keys(pingSchema.shape).sort());
});
```

```bash
docker compose run --rm --build tools pnpm exec vitest run ping.contract
```

## A newer sender and an older reader

During a release both run at once, and events that wait in the outbox or the queue were written by the old code. In the sample:

| Change | What the older side does | So |
|---|---|---|
| A new field in an answer (`z.object`) | Drops it | Safe |
| A new value in an enum of an answer (`status`) | Refuses the whole answer | Ship the readers first |
| A new field in a request or an event (`z.strictObject`) | Refuses it | Ship the reader first |
| A new required field in an event | The new worker refuses the old events | Keep it optional until no old producer runs and the outbox, the queue and delayed or retried deliveries hold no old event |

Pin each row that matters with a test that names an old payload written out as text, not built with today's schema:

```ts
it('still reads an event written before this release', () => {
  expect(pingRequestedSchema.safeParse(JSON.parse('{"pingId":"01900000-0000-7000-8000-00000000a001"}')).success).toBe(true);
});
```

(`pingRequestedSchema` comes from `./index.js` in a test beside the schema.)
