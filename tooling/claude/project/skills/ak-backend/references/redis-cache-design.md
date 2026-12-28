# redis-cache-design

**The starting application has no cache.** Add one only for a read that was measured as too slow and that an index does not fix (`ak-database`). Do not cache rights, prices, stock or anything where an old answer does harm.

## Rules

1. **The key names the tenant.** The wall of the database does not reach the cache: `cache:<tenant>:<module>.<what>:<id>`, behind the prefix of the installation. If the answer differs by person or language, those are in the key too.
2. **Every entry ends** (`EX`). The time starts when the value is written into the cache, not at the change: a slow read that began before the change can write the old value late, and it then lives that long again. Where a hard limit is needed (rights, prices, stock at the sale), do not cache.
3. **Delete after the commit**, never inside the transaction: a reader would put the old row back before the commit. A reader that was already under way can still do so (rule 2).
4. **A cache that is down changes nothing but speed.** Short timeout, no waiting in a queue of the client (`enableOfflineQueue: false`, `maxRetriesPerRequest: 1`, `commandTimeout`, as the publisher in `jobs.ts`).
5. What comes out is input: parse it. A release can change the shape.
6. A cached copy of personal data outlives its deletion until it ends: delete the key with the row, and keep the time short.
7. The API container of the starting application has no `VALKEY_URL` and does not wait for Valkey: a cache in the API adds both in `infra/docker/compose.local.yml` and in its settings.

## Code

`ioredis` is outside module code: the store is an interface here, its client an adapter (a folder `adapters/`, or the platform).

```ts
export interface CacheStore {
  get(key: string): Promise<string | null>;
  set(key: string, value: string, seconds: number): Promise<void>;
  delete(key: string): Promise<void>;
}

interface Shape<Value> {
  safeParse(value: unknown): { success: true; data: Value } | { success: false };
}

export const cacheKey = (tenantId: string, what: string, id: string): string => `cache:${tenantId}:${what}:${id}`;

/** The stored answer, or the one of `load`. A store that fails is reported and passed by. */
export async function cached<Value>(
  store: CacheStore,
  key: string,
  seconds: number,
  shape: Shape<Value>,
  load: () => Promise<Value>,
  failed: (error: unknown) => void,
): Promise<Value> {
  try {
    const text = await store.get(key);
    if (text !== null) {
      const found = shape.safeParse(JSON.parse(text));
      if (found.success) return found.data;
    }
  } catch (error) {
    failed(error);
  }
  const fresh = await load();
  try {
    // `undefined` has no JSON form and is not stored.
    if (fresh !== undefined) await store.set(key, JSON.stringify(fresh), seconds);
  } catch (error) {
    failed(error);
  }
  return fresh;
}
```

`load` throws: nothing is stored and the error goes to the caller. An empty list is stored and is an answer. `failed` logs with a `code` of the catalogue.

A delete that fails after a change leaves the old answer until its end. If that is not acceptable, do not cache it.

Where the cache lives, and why it must not fill the queue: [Valkey](valkey-redis-operations.md).
