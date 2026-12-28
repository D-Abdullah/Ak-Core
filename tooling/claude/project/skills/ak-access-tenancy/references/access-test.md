# The access test: allowed and refused, own and other

One file for each module, beside its other tests, named `<module>.access.test.ts`. The tested example is `assets/stock.access.test.ts` of this skill: 30 cases over HTTP, against a real PostgreSQL, as the user of the application. It was broken on purpose in eight ways (an unmarked address open, the role not asked, a visitor let in, another site let in, a removed person, an ended session, an old session, a row rule that shows every session), and it failed each time.

## What it must hold

| Case | Expected | The fault it catches |
|---|---|---|
| Each address with each role, visitor and unknown role too (the table `RIGHTS`) | The cell of the matrix | A mark that is missing or too wide |
| An address without a mark | 401 for a visitor, 403 for everybody else | A guard that is open by default |
| Wrong role with a wrong body | 403, not 400 | The answer explains the address to somebody who may not use it |
| ID of another tenant, and an ID that does not exist | The same status and the same body, apart from the trace ID | "Exists, but not yours" |
| Other tenant named in a header or in the address | Still 404 | A tenant that the caller can choose |
| Row of a colleague, where only the author may change it | `NOT_FOUND` | A rule checked in the page only |
| Session ended, run out, person removed, role taken away | Refused at the next request | A right that lives on in a session |
| A change that comes from another site | 403 | A form on another page that uses the cookie |
| Record opened by tenant A first, then by tenant B, **in the same process** | 404 for B | A cache without the tenant |
| Job of tenant A | Changes nothing of B | A job that lost its tenant: `ping.tenant.test.ts` shows one |

The rows "colleague" and "same process" are not in the example, because the sample has no author and no cache. Write them as soon as your module has one.

## Four ways to a test that proves nothing

1. **The connection of the owner.** `dataSource` of a test kit, or `emptyTestDatabase`, belongs to a superuser: no row rule, every right. Use it to prepare rows and to look. The code under test runs on `openTestApplication`.
2. **One tenant only.** Every wrong query then looks right.
3. **Only the refused side.** An address that refuses everybody passes it. Keep the allowed case beside it.
4. **Never seen red.** Take the repair out, or the mark away, run it, see it fail, put it back.

Without sign-in in the project, a test names its tenant with a resolver of its own, for the test only: `HeaderTenant` in `libs/domain/ping/src/ping.tenant.test.ts`. The test kit has to take it: `startTestSystem(tenants)` does; `startStockSystem` does not yet, so give it the same parameter and the same `overrideProvider(TenantResolver)` line.

Tried on 2026-12-28 with a price that a service kept in a `Map` under the ID alone: all 196 tests, lint and types were green. The test "A first, then B" got 200 instead of 404, and passed after the tenant became part of the key.

Two details that cost time: a request with the cookie but without `sec-fetch-site: same-origin` is refused when it changes something (`signInForTest` gives both headers), and tests run on the compiled files, so start them with the command of the project and not with `vitest` alone.
