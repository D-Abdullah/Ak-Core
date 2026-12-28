# Sign-in behind the wall: the tested start

What is here: members, sessions, the caller of a request, a guard that is closed by default, and their tests. What is **not** here, because the owner decides it first: how a person proves who they are (provider or password), invitations, the second factor, limits on attempts, an end for unused sessions, the sign-in page. Nobody can sign in with this alone; the tests make their own sessions.

## Join it

From the root of the project, with nothing uncommitted. First only look:

```bash
git apply --check .claude/skills/ak-access-tenancy/assets/platform.diff
git apply --check .claude/skills/ak-access-tenancy/assets/samples.diff
```

No message from both: join them.

```bash
git apply .claude/skills/ak-access-tenancy/assets/platform.diff
git apply .claude/skills/ak-access-tenancy/assets/samples.diff
cp .claude/skills/ak-access-tenancy/assets/sessions.ts .claude/skills/ak-access-tenancy/assets/access.ts libs/kernel/backend/platform/src/
cp .claude/skills/ak-access-tenancy/assets/stock.access.test.ts libs/domain/ping/src/stock/
```

A message such as `patch does not apply` means that the project has changed this file: make the change by hand after the table below, and do not force it. When the samples `ping` and `stock` are deleted, leave out the second patch and the test, and write the test for your own module after [access-test.md](access-test.md).

Then make it yours: give the migration in `sessions.ts` a number above your newest one, replace the two example roles in `access.ts` with the matrix that the owner confirmed, and set the length of a session to the number of the owner.

## What changes, and what happens when it is forgotten

| Place | Change | Without it |
|---|---|---|
| `context.ts` | `actor` beside tenant and trace | A service cannot ask who it is |
| `http.ts`, `TenantResolver` | `resolve` may take time, and gives tenant and person | A session cannot be looked up: it needs the database |
| `http.ts`, `requestContext` | The caller is found after the body is read and before the context opens; the trace stands on the answer first | A refused request answers with another trace ID than the page has sent |
| `http.ts`, log address | It no longer asks for the tenant; its lines carry none | Each line of a flood from outside costs a look into the database |
| `health.ts` | `@Public()` on `live` and `ready` | The guard answers 401, and the container of the API never gets healthy |
| `catalogue.ts`, `ERROR_TITLES` | `SIGN_IN_REQUIRED` (401), `NOT_ALLOWED` (403) | A plain 401 or 403 leaves as `REQUEST_INVALID`, for which the page of the sample says "write a name of 1 to 80 characters" |
| `database.ts` of the API | `sessionDatabase` in `APP_DATABASES` | No table, and `permission denied` |
| `tenant-tables.test.ts` | `sessions session_opens SELECT` in `EXTRA` | It fails, as it should: a person writes each way through the wall there |
| Texts of the page | Both codes in Arabic and English | The page shows the general message |

## Why it is built like this

- **The session is found before the tenant is known.** `sessions` has a `tenant_id` and stands behind the wall. The row rule `session_opens` shows, for reading, the one row whose hash was set with `set_config` for this transaction. Whoever has no token names no hash. Do not leave `tenant_id` out of the table, and do not reach for a function with the rights of the owner: a test of the project refuses both.
- **`tenantRows(...).update` writes the tenant column too**, so it fails with `permission denied` on a table where the right is only `UPDATE (revoked_at)`. In the platform use `inTenant` with SQL, as `endSessions` does. In a module give the right to change the whole row.
- **A database that is away is 503, not "visitor".** Otherwise a short outage signs everybody out in the eyes of the page.
- **Two checks against other sites:** `SameSite` on the cookie, and `Sec-Fetch-Site`, or `Origin` where an older browser or plain HTTP sends none. Our web server hands the `Host` on unchanged (tried with the whole stack: own `Origin` passes, a foreign one gets 403); a proxy in front of it has to do the same.

## The sign-in address, when you write it

Public by `@Public()`, limited, and one answer for every failure. After the proof: `openSession` in the tenant of the member, then the cookie:

```ts
response.cookie(SESSION_COOKIE, token, { httpOnly: true, secure: true, sameSite: 'lax', path: '/' });
```

`lax` and not `strict`: with `strict` a person who follows a link in an e-mail arrives signed out. Sign-out calls `endSessions` and clears the cookie with the same options.

**The cookie with `__Host-` needs HTTPS.** Tried with Chromium on 2026-12-28: it is kept at `http://127.0.0.1` and `http://localhost`, and dropped without a word at any other name over HTTP. So:

- `page.test.mjs` opens `http://web.test:8080` and is never signed in by the cookie. Give its browser context `extraHTTPHeaders: { cookie: '__Host-session=<token>' }`, with a token made for the test. The flag of Chromium for trusted addresses did not help.
- A phone that opens the laptop by its network address cannot sign in. That needs HTTPS, not a weaker cookie.
- Safari and Firefox were not tried.

## Several companies

- `SessionCallers` gives a visitor the one tenant (`SINGLE_TENANT_ID`). With several companies, replace that line: the host name is looked up in a list that the server keeps, an unknown name is `NOT_FOUND`, and a session of another company at this door counts as no session.
- That list has no `tenant_id` itself. `tenant-tables.test.ts` will complain; only ID, name and host belong in such a table, and the owner sees the changed line.
- A visitor sees only what is marked public. The tenant of a visitor grants nothing.
- A person in two companies has two member rows. Finding them all takes a second narrow row rule, opened by `iss` and `sub` that the provider has just confirmed.

## Sources (read on 2026-12-28)

| Subject | Source |
|---|---|
| Unique and foreign keys look past row rules; rules add up; who is not bound | PostgreSQL 18, <https://www.postgresql.org/docs/18/ddl-rowsecurity.html> |
| Order of middleware, guards and pipes; a global guard | NestJS, <https://docs.nestjs.com/faq/request-lifecycle>, <https://docs.nestjs.com/guards> (read through Context7, not for 12.7.6 by name; the example ran on 12.7.6) |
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
