---
name: ak-access-tenancy
description: Who may see it and who may do it - sign-in, sessions, roles and permissions, and the wall that keeps the data of one company from another. Use for "add login", "sign in with Google", "roles and permissions", "only admins may do this", "invite a colleague", "customer A sees data of customer B", "make it multi-tenant", "permission denied for table", "let support look into a customer's account". The same requests in Arabic count. Not for how a table is stored, changed or deleted (ak-database), not for a security review of finished work (ak-security), not for writing a module around the rule (ak-backend), and not for a guard or a menu in the page alone (ak-angular).
---
# ak-access-tenancy: who may see it, who may do it

**The starting application has no sign-in and no permissions.** Every request is served, for the one tenant. What it has is the wall: the database shows a program only the rows of the tenant it works for. So the wall separates companies; inside a company everybody may still do everything. Say this before you promise anything, and do not put such an installation on a network that others can reach. This is high-risk work: two separate reviewers, no shortened checks, and an ADR for each change to sign-in, roles or tenancy (`docs/standards/06-adr.md`).

## 1. Which part do you need

Read in the project before you write: `apps/README.md` (the two connections, common faults) and `libs/kernel/backend/platform/README.md` (the wall, and what it does not stop). They are the source; this file does not repeat them.

| You are asked for | Go to |
|---|---|
| Something leaks, or `permission denied`, or a list is empty | Section 5 first |
| A new table, a cache, a job, a report over several companies | [multi-tenant-isolation](#2-multi-tenant-isolation) |
| Sign-in, sign-out, invitations, support access | [authentication-oidc-oauth](#3-authentication-oidc-oauth), then the tested code of [references/sign-in.md](references/sign-in.md) |
| Roles, "only the owner of the record", hidden fields | [authorization-rbac-abac](#4-authorization-rbac-abac), tests in [references/access-test.md](references/access-test.md) |

## 2. multi-tenant-isolation

1. **Outside the database there is no wall.** A `Map` in a service, a key in Valkey, a file path, a search index: the tenant is part of every key, from `currentContext().tenantId`. A cache keyed by the ID of a record passes lint, types and every test of the wall, and hands the record to the next company.
2. **A table without `tenant_id` is open to all tenants** as soon as `rights` names it, and `migrate` does not complain. A child table carries `tenant_id` too, also when its parent has one. Only `apps/api/src/tenant-tables.test.ts` notices; a line there is changed by a decision, never to make the test pass.
3. **Keys look past the wall.** PostgreSQL checks unique and foreign keys over all rows. So write `UNIQUE (tenant_id, code)`, and `FOREIGN KEY (tenant_id, item_id) REFERENCES items (tenant_id, id)`, as the stock sample does. With the ID alone, one company can point at a row of another, learns that it exists, and stops its deletion.
4. **Lint looks only into `libs/domain`.** In `apps/` and `libs/kernel` nothing refuses a query that forgets the tenant. There the wall is the only net: without `inTenant` a read finds nothing and gives no error.
5. **A further way through the wall** is one narrow row rule in `rowRules`: reading only, for one transaction, opened by a value that the caller must already know. Never `BYPASSRLS`, the login of the owner, or a `SECURITY DEFINER` function. Each is written into the list of that test by a person. Rules add up: one that says `true` opens the table for everybody.
6. **A report over several companies** runs once for each tenant in its own `runInContext`. A tool that has to read them all at once is a decision of the owner, with its own login that neither the API nor the worker has.

## 3. authentication-oidc-oauth

Ask the owner once, all together. The recommendation comes first; a missing answer is not a yes.

| # | Question | Recommendation | Choose the other when |
|---|---|---|---|
| 1 | Who keeps the passwords? | A provider, over OpenID Connect | Own accounts: people have no account there, the data may not leave, or the price for each user does not fit. Then reset, second factor, limits and leaked passwords are our work, for as long as the product lives |
| 2 | What does the browser hold? | A random session ID in a cookie, the session as a row. Page and API have one address here, and leaving or being removed counts from the next request | A token (JWT) for an app or a program of another company that cannot keep a cookie. It stays valid until it runs out |
| 3 | Can one person belong to several companies? | No: one member row for each company | Yes: the person chooses the company after sign-in, and the session is for one company at a time |
| 4 | Who invites whom, and into which role? | An admin of the company, never into a role above their own; the link works once and ends | Open sign-up: decide first which company a stranger gets, and that it is an empty one |
| 5 | Does support look into accounts of customers? | Not in the first version | An ordinary member row in that company, which its admin grants, sees and ends, with an end date and a record of each use. Never a role that sees all companies |
| 6 | How long does a session last, unused and at most? Who needs a second factor? | Numbers from the owner; admins always need the second factor | |

Rules that hold for every answer:

- **The session decides the tenant, never the caller.** No header, body field or address parameter. A company chosen by host name only says which door a visitor stands at; a session of another company at that door counts as not signed in.
- **The tenant is unknown until the session is found**, but the wall hides the session until the tenant is known. The way through is one row rule for the row whose hash the caller can name. [references/sign-in.md](references/sign-in.md) has it, tested, with each place in the platform that has to change.
- **With a provider:** authorization code flow with PKCE, run by the API; `state` and `nonce` checked; the redirect address compared exactly. A person is `iss` and `sub` together, never the e-mail address: a provider may give it to somebody else. The tokens stay in the API.
- **With own passwords:** Argon2id from `node:crypto` (in the pinned Node, no package), at least 19 MiB, 2 passes, 1 lane. The same answer and the same work for "unknown person" and "wrong password". Limits for each account and for each address, counted in Valkey: the limiter of the log address counts in one process only.
- **A new session ID at each sign-in**, and no old one after a change of rights: `changeMember` ends every session of a person in the transaction that changes their role, removes them or takes them back. The limit: a session whose opening is not yet committed survives; after a change of the role it works with the new role, after a removal it stays closed (401). Sign-out ends the rows, not only the cookie. Tokens and passwords are stored as a hash and stand in no log. The API writes the path of each request into its log, so the token of an invitation never stands in a path: it goes behind `#` in the link and in the body of the request.

## 4. authorization-rbac-abac

1. **The matrix first**, in `docs/11-security/`: one row for each address, job and page, one column for each role, visitors included, no empty cell. The owner confirms it. An open cell is "refused" and goes to the owner.
2. **Closed by default.** One global guard; each address names one permission, `<module>.<thing>.<action>`, or says that it is public. An address without a mark is refused, so a forgotten mark shows at the first try and not in an incident. One mark, on the method: one on the class would also open the method that somebody adds next year, and with two marks the API does not start. `apps/api/src/access.test.ts`, which [sign-in](references/sign-in.md) adds, lists what the running API answers, and fails for an address without a mark or without a row. It does not see an address that is added in `apps/api/src/main.ts`, the usual place for API docs, and the guard does not stop it: register it in a module, or look at `main.ts` by hand in the review.
3. **Code asks for a permission, never for a role.** `role === 'admin'` in a service is a fault: the second admin-like role breaks it.
4. **The rule for one row belongs in the query, not after it:** `tenantRows(manager, NoteRow).one({ id, authorId: currentActor().id })`. Nothing found is `NOT_FOUND`, the same for "not yours", "of another company" and "never existed". `NOT_ALLOWED` (403) is only for an action that the role never has.
5. **The server decides each time.** A hidden button or a closed page is help for the reader and no protection. A field that a role may not see is left out of the answer by the server.
6. **Every page has its decision too:** public, signed in, or one permission. A page without one is closed (`page-access.ts`), and a test opens each page as each kind of person.
7. **The role is read at each request**, not kept in the session or a token, so that taking a right away counts at once.
8. **A job has no person.** It carries tenant and trace only. The right is checked before `addToOutbox`, in the request. A job tries again for more than six minutes: where money or a deletion hangs on the right, the job gets the ID of the person and asks again.
9. **Nobody raises themselves:** changing the own role, removing the last admin and granting a right that one does not have are refused, each with a test. Two people for sensitive steps: `docs/standards/12-system-patterns.md`, section 7.

## 5. When something leaks or is refused

1. **Data of a real customer seen by another one:** tell the owner at once and delete no log. Whether somebody has to be told by law is for a professional.
2. **Repeat it in a test before you touch the code:** two tenants, over HTTP, as the user of the application (`startTestSystem`, `openTestApplication`). The `dataSource` that a test kit gives back is the owner, a superuser: a test on it sees all rows, has all rights, and is green with the fault inside.
3. Then look where the symptom points:

| You see | Look at |
|---|---|
| A record of another company, by its ID or link | State outside the database: each `new Map(` and `new Set(` in `libs` and `apps`, Valkey keys, file paths. Then a table without `tenant_id`, `rowRules`, and a view |
| Everybody works in the same company | `SINGLE_TENANT_ID` in code that runs for a request; `TenantResolver` |
| `permission denied for table` | The module does not name the table or the right in its `rights`. Give only what the code uses; `tenantRows(...).update` needs the changed columns and `tenant_id`. Never a `GRANT` in a migration, nor the login of the owner |
| An empty list, a change of 0 rows, no error | SQL outside `inTenant`, or work in the wrong tenant |
| `new row violates row-level security policy` | A row with another tenant than the work |
| "already exists" about something nobody here made | A unique key without `tenant_id` |

4. Repair the cause, see the same test pass, and look for the same fault in the other modules. A fault that fits no row: `ak-debug`.

## 6. Safe order of building

Each step is a slice with its test. Nothing is reachable from outside before step 3 is done and HTTPS stands in front of it, and **it is not ready for real customers before step 6**.

1. The answers of section 3 as ADR, and the matrix, confirmed by the owner.
2. Members, sessions, the caller of a request, and the guard with a mark on every address: [references/sign-in.md](references/sign-in.md), with its proof that guard and sessions are in use.
3. Sign-in and sign-out with their limits. In the same slice the checks of the project sign in too, or they fail with 401: `flow-test.sh`, `outage-test.sh`, `page.test.mjs`, the race and load tests.
4. The pages: a decision for each, sign-in, "not allowed", "session ended". 5. Invitations, other roles, removing a person.
6. Before the first real customer: a second factor for admins, an end for unused sessions. 7. Support access, only when it was decided.

## 7. Check

```bash
docker compose run --rm --build tools pnpm exec vitest run access tenant
docker compose run --rm --build tools
```

The first after each change: allowed and refused, own tenant and other tenant, visitor too; take one mark away and see it fail once. The second is the whole suite with lint, once for the pull request.

**Hand over:** what is closed now, what is still open (say it: "inside a company everybody may …"), the answers that are missing, and the two reviewers. **Work goes on in:** `ak-database` (tables, migration, deletion of an account), `ak-backend` (module and jobs), `ak-api` (contract of the answers), `ak-angular` (guards and pages), `ak-copy-ar-en` (texts), `ak-tests`, then `ak-security` for the review. When one of them is not there, say so and go on. Sources with dates: end of [references/sign-in.md](references/sign-in.md).
