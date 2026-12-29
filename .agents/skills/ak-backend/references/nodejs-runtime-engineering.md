# nodejs-runtime-engineering

One thread runs all requests and jobs of a process. What blocks it delays every caller, the health check and the renewal of job locks, so a job can then run twice.

| Risk | Rule here |
|---|---|
| A long loop, a large sort, parsing a big file | Cut it into slices (below). Real CPU work goes to a worker thread in an adapter or in the platform, measured first |
| `...Sync` calls in a request or job | Only while the process starts |
| Memory grows with the data | Read with a limit, page by page. Never load a whole table |
| A promise that nobody awaits | Node ends the process on an unhandled rejection. Await it, or give it a `.catch` that logs with a `code` |
| Many calls at once | `Promise.all` over a list from the database can take all 10 connections. Work in slices. Never on one transaction |
| Streams and files | Outside module code (`adapters/`). Use `pipeline` of `node:stream/promises`, which ends every stream when one fails; `.pipe()` does not |
| A call without an end | Every outside call gets a timeout: `AbortSignal.timeout(ms)` |
| Shutdown | What you open, you close in `onApplicationShutdown` |

Slices that let other work run in between:

```ts
export async function inSlices<Item>(
  items: readonly Item[],
  size: number,
  handle: (slice: Item[]) => void | Promise<void>,
): Promise<void> {
  if (!Number.isSafeInteger(size) || size < 1) throw new Error('The size of a slice is a whole number from 1');
  for (let start = 0; start < items.length; start += size) {
    await handle(items.slice(start, start + size));
    await new Promise<void>((resolve) => setImmediate(resolve));
  }
}
```

A slice that fails stops the run, and the earlier slices stay done. In a job that means: the retry starts again from the first, so `handle` bears a second run.

To find where time or memory goes: `ak-operations`.

Sources: <https://nodejs.org/docs/latest-v24.x/api/stream.html>, <https://nodejs.org/docs/latest-v24.x/api/process.html> (through Context7 `/nodejs/node`, read 2026-12-28).
