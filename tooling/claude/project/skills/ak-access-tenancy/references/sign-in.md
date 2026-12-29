# Sign-in behind the wall: the tested start

What is here: members, sessions, the caller of a request, a guard that is closed by default, the decisions of the pages, and their tests. What is **not** here, because the owner decides it first: how a person proves who they are (provider or password), invitations, the second factor, limits on attempts, an end for unused sessions, HTTPS, the sign-in page. Nobody can sign in with this alone; the tests make their own sessions.

## Join it

From the root of the project, with nothing uncommitted. First the new files, then a look whether the differences fit:

```bash
cp .claude/skills/ak-access-tenancy/assets/sessions.ts .claude/skills/ak-access-tenancy/assets/access.ts libs/kernel/backend/platform/src/
cp .claude/skills/ak-access-tenancy/assets/api.access.test.ts apps/api/src/access.test.ts
cp .claude/skills/ak-access-tenancy/assets/ping.access.test.ts libs/domain/ping/src/
cp .claude/skills/ak-access-tenancy/assets/stock.access.test.ts libs/domain/ping/src/stock/
git apply --check .claude/skills/ak-access-tenancy/assets/platform.diff
git apply --check .claude/skills/ak-access-tenancy/assets/samples.diff
```

No message from both: join them, and go on with "Prove that it is in use".

```bash
git apply .claude/skills/ak-access-tenancy/assets/platform.diff
git apply .claude/skills/ak-access-tenancy/assets/samples.diff
```

A message such as `patch does not apply` means that the project has changed the file that it names. The two differences do not touch the same files: one that is refused does not stop the other, but both have to be in before the project compiles. In a refused difference, leave out the files that were named and let the command do the others:

```bash
git apply --exclude=libs/kernel/backend/platform/src/platform.module.ts --exclude=libs/kernel/backend/platform/src/context.ts .claude/skills/ak-access-tenancy/assets/platform.diff
```

The names here are an example: one `--exclude` for each file that the message names, as it names it. Then join the files that you left out **by hand**: open the difference and make its lines there, all of them, and hold them against the next table. Never force it with `--reject`, and do not stop at the files that fit. When the samples `ping` and `stock` are deleted, leave out `samples.diff` and their two tests, take their rows out of `apps/api/src/access.test.ts`, and write the test for your own module after [access-test.md](access-test.md).

## By hand: every place, and what happens when it is forgotten

| Place | Change | Without it |
|---|---|---|
| **`platform.module.ts`, guard** | In `providers` of `PlatformModule`: `{ provide: APP_GUARD, useClass: AccessGuard }`, with `APP_GUARD` from `@nestjs/core` and `AccessGuard` from `./access.js` | **Everything stays open.** All marks are there and nobody reads them |
| **`platform.module.ts`, sessions** | There too: `{ provide: TenantResolver, useClass: SessionCallers }` in place of `SingleTenantResolver`, with `SessionCallers` from `./sessions.js` | Nobody is ever signed in: 401 for all |
| `context.ts` | `Actor`, and `actor` beside tenant and trace | A service cannot ask who it is |
| `http.ts`, `TenantResolver` | `Caller`; `resolve` gets the trace, may take time, and gives tenant and person | A session cannot be looked up: it needs the database |
| `http.ts`, `requestContext` | The caller is found after the body is read and before the context opens; the trace stands on the answer first | A refused request answers with another trace ID than the page has sent |
| `http.ts`, `ProblemFilter` | The trace comes from the answer when no context is open yet | The same |
| `http.ts`, log address | It no longer asks for the tenant; its lines carry none | Each line of a flood from outside costs a look into the database |
| `health.ts` | `@Public()` on `live` and `ready` | The guard answers 401, and the container of the API never gets healthy |
| `index.ts` of the platform | The new names are exported | It does not compile |
| `testing.ts` | `signInForTest`, `signInAgain`, `addressesOf`, `unmarkedMethods` | The tests do not compile |
| `catalogue.ts`, `ERROR_TITLES` | `SIGN_IN_REQUIRED` (401), `NOT_ALLOWED` (403) | A plain 401 or 403 leaves as `REQUEST_INVALID`, for which the page of the sample says "Write a name of 1 to 80 characters" |
| `database.ts` of the API | `sessionDatabase` in `APP_DATABASES` | No table, and `permission denied` |
| `tenant-tables.test.ts` | `sessions session_opens SELECT` in `EXTRA` | It fails, as it should: a person writes each way through the wall there |
| Every controller | One mark on every method: `@Needs('<module>.<thing>.<action>')` or `@Public()` | 401 or 403 for everybody |
| Test kits and older tests | They sign in: `samples.diff` shows it for `ping`, `stock` and `switches.test.ts` | They fail with 401 |

**In neither difference, always by hand. No type check, lint or test notices when one of these is missing,** so look at both yourself:

1. `apps/README.md`, section "Not set up yet": it still says that every request is served without sign-in. Write what is true now.
2. `apps/web/src/app/texts.ts`: `SIGN_IN_REQUIRED` and `NOT_ALLOWED` in Arabic and English, and both codes in `errorMessage`. Until then the page shows the general message.

## Prove that it is in use

The files can all be there and the door still open. So after either way:

```bash
docker compose run --rm --build tools pnpm exec vitest run access tenant
docker compose up --build --wait
curl -i http://127.0.0.1:47810/api/v1/pings
```

- The test in `apps/api` starts the real `ApiModule` with one more address that has no mark. A visitor gets 401 there, which proves the guard; a signed-in person gets 403, which proves that the session was read.
- `curl` has to say 401 with `SIGN_IN_REQUIRED`. **200 means that the guard is not registered.** Then take the mark off `list` in `ping.module.ts`, build again, and see 401 once more: an address that somebody forgot is closed. Put the mark back.

Tried on 2026-12-28 in a new copy, joined with the two differences: 401 with the mark and without it; a person with the role `reader` read the list with the mark and got 403 without it.

The way by hand was walked on 2026-12-29 by a script, in a copy that had lines of its own in `platform.module.ts`, `context.ts` and `ping.module.ts`, so that neither difference applied: those three by hand, the other files with `--exclude`. Types, lint, all 297 tests, the border check and the migration guard were green. `curl` got 401, with the mark on `list` and, built again, without it. In such a copy without the guard line in `platform.module.ts`, **types and lint were green too** and `curl` got 200; only the tests saw it: 50 failed in three files, `apps/api/src/access.test.ts` among them. Not tried: a project without the samples, and one that has changed `http.ts` or `testing.ts`, the two longest places.

## Make it yours

1. The migration in `sessions.ts` gets a number above your newest one.
2. The length of a session (`LIFE_SECONDS`) is the number of the owner; the test "ends after half a day at the latest" carries the same number.
3. **The roles.** `reader` and `editor` are examples. The names of the confirmed matrix go into all of these, in one step, or the tests that show what is allowed fail with 403:

| Place | What |
|---|---|
| `access.ts` | `ROLES` |
| `apps/api/src/access.test.ts` | The columns of `MATRIX` and `nobody` |
| `stock.access.test.ts`, `ping.access.test.ts` | The columns of `RIGHTS`, the list of roles beside it, each `signIn` or `person`, each `changeMember` |
| `ping.testkit.ts`, `stock.testkit.ts`, `switches.test.ts` | The role that signs in for the older tests: one that may do everything there |
| `ping.tenant.test.ts` | The role of the made-up person in `HeaderTenant`. **The type check does not find this one** |

By their types the other places do not compile until they know the new names. Tried on 2026-12-29 with `viewer` and `operator`: with the new names in `access.ts` alone the type check named the six other files of this table and not `ping.tenant.test.ts`; with all eight changed, everything was green, all 297 tests too. A third role and other permissions were not tried, so run all tests after the change. Keep what the tests expect: whoever takes the place of `editor` keeps its numbers, and a third role gets a column of its own. A number that has to change is a question about the matrix, not about the test.

## Why it is built like this

- **The session is found before the tenant is known.** `sessions` has a `tenant_id` and stands behind the wall. The row rule `session_opens` shows, for reading, the one row whose hash was set with `set_config` for this transaction. Whoever has no token names no hash. Do not leave `tenant_id` out of the table, and do not reach for a function with the rights of the owner: a test of the project refuses both.
- **A removed person is hidden at once, and their sessions are ended.** `active = false` alone only hides them: a person who comes back within the life of a session would bring a stolen cookie back too. So a role or `active` is changed with `changeMember` and with nothing else. It does both in one transaction, and the person signs in again. The limit: a session whose opening is not yet committed survives; after a change of the role it works with the new role, after a removal it stays closed (401). The role is still read at each request.
- **The application cannot change `members` yet.** No address does it, so the right is not given, and a test holds that. The slice with invitations and roles gives `INSERT` and `UPDATE (role, active)`, changes that line of the test, and asks the rules of section 4 of the skill before it calls `changeMember`.
- **The smallest right.** `tenantRows(...).update` writes the tenant column too. So a module that changes one column needs `UPDATE (tenant_id, <column>)` in its `rights`, and not `UPDATE` (tried: without `tenant_id` it is `permission denied`, and another column stays closed). `SELECT`, `INSERT` and `DELETE` can only be given for the whole row: when a column has to stay hidden from the application, it belongs in a table of its own.
- **A database that is away is 503, not "visitor".** Otherwise a short outage signs everybody out in the eyes of the page.
- **Two checks against other sites:** `SameSite` on the cookie, and `Sec-Fetch-Site`, or `Origin` where an older browser or plain HTTP sends none. Our web server hands the `Host` on unchanged (tried with the whole stack: own `Origin` passes, a foreign one gets 403); a proxy in front of it has to do the same.

## The sign-in address, when you write it

Public by `@Public()`, limited, and one answer for every failure. After the proof: `openSession` in the tenant of the member, then the cookie:

```ts
response.cookie(SESSION_COOKIE, token, { httpOnly: true, secure: true, sameSite: 'lax', path: '/' });
```

`lax` and not `strict`: with `strict` a person who follows a link in an e-mail arrives signed out. Sign-out calls `endSessions(manager, currentActor().id)`, which ends every browser of the person, and clears the cookie with the same options.

**The cookie with `__Host-` needs HTTPS.** Tried with Chromium on 2026-12-28: it is kept at `http://127.0.0.1` and `http://localhost`, and dropped without a word at any other name over HTTP. So:

- `page.test.mjs` opens `http://web.test:8080` and is never signed in by the cookie. Give its browser context `extraHTTPHeaders: { cookie: '__Host-session=<token>' }`, with a token made for the test. The flag of Chromium for trusted addresses did not help.
- A phone that opens the laptop by its network address cannot sign in. That needs HTTPS, not a weaker cookie.
- Safari and Firefox were not tried.

**Not ready for real customers** until three more things stand: HTTPS in front of the web server (the project has none, and without it nothing is reachable from outside at all), a second factor for every role that can invite, change roles or see everything, and an end for sessions that nobody uses. `sessions` has only the longest life: the end for unused ones needs a column for the last use, the right to change it, and a test.

## The pages

| | What |
|---|---|
| Code, tested | `assets/page-access.ts`: a page is public, for whoever is signed in, or for one permission; a page without a decision fails the type check, and is closed when it gets through. `assets/pages.access.test.mjs`: each address as each kind of person, in a real browser |
| Rule, for you to build | The address `GET /api/v1/me`, which gives the permissions of the person (a visitor gets 401), the function behind `ASK_ME`, the pages `/sign-in` and `/not-allowed`, and what the page does when a call answers 401 in the middle of the work. `next` may only lead to a path of the own application: it starts with one slash, and no second slash, backslash, tab or line break follows it, otherwise the sign-in page is an open redirect |
| Never | The page as protection. The API decides at each request, also when the page was open already |

The first version of the web application has one page and no router; the router comes with the second page (`ak-angular`). Then:

1. Copy `page-access.ts` to `apps/web/src/app/` and `pages.access.test.mjs` to `scripts/app/`.
2. Every entry of `routes.ts` gets `data: { access: ... }`, and the list goes through `closedByDefault`. A group of addresses does not hand its decision down: each page in it has its own.
3. In `main.server.ts` name the public pages with `RenderMode.Prerender`, and `**` with `RenderMode.Client`. Otherwise the build asks who is signed in, where nobody is. Name each address that only the browser draws in the `@client` block of `infra/caddy/Caddyfile.local` too, never `*`: without it a reload of that page answers 404, and `*` would hide the public pages that the build rendered.
4. Each address gets its row in the test. The test cannot see an address that you did not write there; the type check and the closed default can.

When the API cannot say who is signed in, no page opens and Angular reports a failed navigation: show the general error there (`withNavigationErrorHandler`), not the sign-in page.

## Several companies

- `SessionCallers` gives a visitor the one tenant (`SINGLE_TENANT_ID`). With several companies, replace that line: the host name is looked up in a list that the server keeps, an unknown name is `NOT_FOUND`, and a session of another company at this door counts as no session.
- That list has no `tenant_id` itself. `tenant-tables.test.ts` will complain; only ID, name and host belong in such a table, and the owner sees the changed line.
- A visitor sees only what is marked public. The tenant of a visitor grants nothing.
- A person in two companies has two member rows. Finding them all takes a second narrow row rule, opened by `iss` and `sub` that the provider has just confirmed.

## Two points where the specification says something else

Decision of the owner, open. Until it is made, say so in the ADR and settle nothing in the code alone. The specification stays with AK-Core (its Part 8, "The Platform Kernel") and is not in a copied project.

| Specification | This skill |
|---|---|
| K01: a short access token (JWT, 10 to 15 minutes) with a refresh token that changes at each use | A random session ID in a cookie and a row in the database |
| K04: the tenant is found by subdomain, header or path | Never from a header or another value that the caller can choose, as `http.ts` says; a host name only picks the door |

## Sources (read on 2026-12-28)

| Subject | Source |
|---|---|
| Unique and foreign keys look past row rules; rules add up; who is not bound | PostgreSQL 18, <https://www.postgresql.org/docs/18/ddl-rowsecurity.html> |
| Order of middleware, guards and pipes; a global guard | NestJS, <https://docs.nestjs.com/faq/request-lifecycle>, <https://docs.nestjs.com/guards> (read through Context7, not for 12.7.6 by name; the example ran on 12.7.6) |
| A guard for the children of a route; `route.data` comes down from the parent by default | Source of the Angular router, <https://github.com/angular/angular/blob/main/packages/router/src/router_state.ts> and `operators/check_guards.ts` there (main branch, read through Context7; the example ran on 22.3.4) |
| Argon2id in Node, since 24.7.0 | <https://nodejs.org/docs/latest-v24.x/api/crypto.html> |
| Least strength of Argon2id | OWASP Password Storage Cheat Sheet, no version, <https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html> |
| Length of a session ID, new ID at sign-in, `__Host-`, end on the server | OWASP Session Management Cheat Sheet, no version, <https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html> |
| `Sec-Fetch-Site` with `Origin` behind it; `SameSite` alone is not enough | OWASP Cross-Site Request Forgery Prevention Cheat Sheet, no version, <https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html> |
| The caller only selects a tenant; tenant in every cache key; tests in both directions | OWASP Multi Tenant Security Cheat Sheet, no version, <https://cheatsheetseries.owasp.org/cheatsheets/Multi_Tenant_Security_Cheat_Sheet.html> |
| Refuse by default, check each request on the server | OWASP Authorization Cheat Sheet, no version, <https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html> |
| The right to the single record | OWASP API Security Top 10, edition 2023, API1, <https://api-security.owasp.org/editions/2023/en/0xa1-broken-object-level-authorization> |
| Code flow, PKCE, exact redirect address | RFC 9700, January 2025, <https://www.rfc-editor.org/rfc/rfc9700.html> |
| `iss` and `sub` name a person, the e-mail address does not | OpenID Connect Core 1.0 with errata set 2, 15 December 2023, section 5.7, <https://openid.net/specs/openid-connect-core-1_0.html> |

Not confirmed: whether Argon2 in Node 24 is marked as stable (the page as read showed no mark). Numbers for the length of a session are for the owner; OWASP names ranges, not a rule for this product.
