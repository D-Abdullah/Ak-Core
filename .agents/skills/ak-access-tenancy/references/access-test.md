# The access test: allowed and refused, own and other

Two kinds of test, and both are needed:

| Test | Sees | Does not see |
|---|---|---|
| **`apps/api/src/access.test.ts`** (added by [sign-in](sign-in.md)), one for the installation. It takes the list of addresses from the router of the running `ApiModule`, asks each as each role, and fails for an address without a mark or without a row in `MATRIX` | Who is let in. A new address cannot be forgotten. That guard and sessions are registered. Which rights the application has on `members` and `sessions` | What the person then gets, the row of another tenant, jobs of the worker, a module that is not in `ApiModule`, a handler that `app.use` hangs in without a path, an address that is added in `apps/api/src/main.ts`, the usual place for API docs (it is open and all tests stay green: register it in a module, or look at `main.ts` by hand in the review), and **whether a row of the matrix is right**: whoever opens an address and its row together is stopped only by the reviewer |
| **`<module>.access.test.ts`**, one for each module, beside its other tests | The exact answers with real rows: own tenant, other tenant, sessions | An address without a row in its `RIGHTS` |

The tested examples are in `assets/` of this skill, against a real PostgreSQL, as the user of the application: `api.access.test.ts`, `stock.access.test.ts` (the sessions too) and `ping.access.test.ts` (from the session into the job). They were broken on purpose in 29 ways, among them an address opened to visitors or to one more role, a mark left out, a guard or resolver that is not registered, a removed person who comes back, a sign-out in one browser only, a short token, a session of ten years and a failed look-up. At least one test failed each time.

## What it must hold

| Case | Expected | The fault it catches |
|---|---|---|
| Each address with each role, visitor and unknown role too (the table `RIGHTS`) | The cell of the matrix | A mark that is missing or too wide |
| An address without a mark | 401 for a visitor, 403 for everybody else | A guard that is open by default |
| Every address of the running API | Has a mark and a row | A row that somebody forgot, which no other test notices |
| Wrong role with a wrong body | 403, not 400 | The answer explains the address to somebody who may not use it |
| ID of another tenant, and an ID that does not exist | The same status and the same body, apart from the trace ID | "Exists, but not yours" |
| Other tenant named in a header or in the address | Still 404 | A tenant that the caller can choose |
| Row of a colleague, where only the author may change it | `NOT_FOUND` | A rule checked in the page only |
| Session ended, run out, person removed, role taken away | Refused at the next request | A right that lives on in a session |
| Person removed and taken back; another role | The old cookie stays refused | Sessions that were only hidden |
| Sign-out with two browsers of one person, and another person | Both refused, the other one not | A sign-out that ends too little or too much |
| The database is away during a look-up | 503 | A failure that passes as "visitor" |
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

Two details that cost time. A request that changes something and carries the cookie passes in two cases only: with `sec-fetch-site: same-origin`, or without that header and with an `Origin` whose host is the `Host` of the request, as an older browser sends it. With neither it gets 403; `signInForTest` gives the cookie and the first header. And tests run on the compiled files, so start them with the command of the project and not with `vitest` alone.
