# unit-test-engineering

For a rule that needs no database: a schema, a calculation, a decision. The file stands beside the code as `*.test.ts` in `libs/…/src/` or `apps/api/src/`; `tsc -b` compiles it and Vitest runs the result.

This example was run in the sample. A project does not have it; to try it, make `libs/contracts/ping/src/index.test.ts`:

```ts
/** What the request schema takes and refuses. */
import { describe, expect, it } from 'vitest';
import { createPingSchema, PING_LABEL_MAX } from './index.js';

describe('createPingSchema', () => {
  it.each([
    ['Arabic text, trimmed', '  تجربة ١٢٣  ', 'تجربة ١٢٣'],
    ['the longest label', 'ا'.repeat(PING_LABEL_MAX), 'ا'.repeat(PING_LABEL_MAX)],
  ])('takes %s', (_name, label, kept) => {
    expect(createPingSchema.parse({ label })).toEqual({ label: kept });
  });

  it.each([
    ['an empty label', { label: '' }],
    ['only spaces', { label: '   ' }],
    ['one over the limit', { label: 'ا'.repeat(PING_LABEL_MAX + 1) }],
  ])('refuses %s', (_name, body) => {
    expect(createPingSchema.safeParse(body).success).toBe(false);
  });

  // The value is well formed and the rest is right: only the field itself can be the reason.
  it('refuses a tenant that the client sends', () => {
    const right = { label: 'a' };
    expect(createPingSchema.safeParse(right).success).toBe(true);
    expect(createPingSchema.safeParse({ ...right, tenantId: '01900000-0000-7000-8000-000000000002' }).success).toBe(false);
  });
});
```

```bash
docker compose run --rm --build tools pnpm exec vitest run contracts/ping
```

- Import with the ending `.js`, also from a `.ts` file.
- A refusal test gets an input that is right in everything but the one thing, with a value that would be valid elsewhere. Else it passes for another reason.
- The edges belong in: empty, only spaces, exactly the limit, one over, Arabic text, zero and negative amounts, money in whole minor units.
- A rule that sits inside a service beside database calls is not mocked into a unit test. Test it against the database (integration-test-engineering), or move the pure part into a function of its own.
- Time and random values go in as arguments where the code allows it.

Source: <https://github.com/vitest-dev/vitest/blob/main/docs/guide/filtering.md> (filter by a part of the file name), read on 2026-12-28.
