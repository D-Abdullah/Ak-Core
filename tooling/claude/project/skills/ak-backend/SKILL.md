---
name: ak-backend
description: The server part of this project - a NestJS module, endpoint, background job, scheduled task or cache that fits the workspace, its module borders and the wall between tenants. Use for "add a module", "add an endpoint", "save this in the API", "do this in the background", "run this every night", "send it after saving", "cache this", "the worker does not pick up the job", "Nest can't resolve dependencies". The same requests in Arabic count. Not for the shape of a contract, versions or webhooks (ak-api), tables, indexes or migrations (ak-database), who may do what (ak-access-tenancy), choosing tests (ak-tests), or a page (ak-angular).
paths: "**/libs/domain/**/*.ts, **/libs/kernel/backend/**/*.ts, **/apps/api/src/**/*.ts, **/apps/worker/src/**/*.ts"
---

# ak-backend: a module, a job or a cache that fits

NestJS 12.7.6, TypeORM 1.1.4, BullMQ 6.3.13, Zod 4.6.7, Node 24, Valkey 9.2.2, as pinned. The sample `libs/domain/ping` shows the pattern; copy its form, not its names. If it was deleted, take another module of the project.

Read first: `libs/kernel/backend/platform/README.md` (the wall, outbox, settings) and `apps/README.md` (run, settings, common faults).

| You are asked for | Open |
|---|---|
| Where code goes, one module using another | [module architecture](references/nestjs-module-architecture.md) |
| An address: status codes, parameters, lists | [REST API](references/nestjs-rest-api-engineering.md) |
| Input checks, error codes | [validation and errors](references/nestjs-validation-and-errors.md) |
| Permissions on an address | [guards and policies](references/nestjs-guards-and-policies.md) |
| Work after a request | [BullMQ jobs](references/bullmq-job-engineering.md), [workers](references/nestjs-background-workers.md) (also every night, every hour) |
| A cache, or Valkey itself | [cache](references/redis-cache-design.md), [Valkey](references/valkey-redis-operations.md) |
| Type errors, safe narrowing | [strict TypeScript](references/typescript-strict-engineering.md) |
| Memory, CPU, files, streams, shutdown | [Node runtime](references/nodejs-runtime-engineering.md) |

## ak-backend-module

One new module, here `notes` with a list and a create. In this order:

1. **Contract** in `libs/contracts/notes/`: `package.json` (tags `type:contracts`, `platform:shared`), `tsconfig.json`, `README.md`, `src/index.ts`. The rules of the shape are in `ak-api`.
2. **Module folder** `libs/domain/notes/`: `package.json` (tags `type:domain`, `platform:backend`; every `@app/*` and package that it imports), `tsconfig.json` with `references` to each, `README.md`, `src/index.ts`. Start from the files of `ping`, same versions.
   **The code rules are part of the check:** every exported name, and each field of the entity, has a `/** ... */` comment (above the decorator, not under it), and the `README.md` of both libraries has the parts Purpose, Public entry, Events, Run and test, Common faults.
3. **Table** (`notes.entity.ts`): entity, migration and `notesDatabase: DatabaseParts`. `tenant_id uuid NOT NULL` with an index that starts with it. The class name of the migration ends in 13 digits, the time in milliseconds, which orders the migrations. In `rights` only what the code does: a list and a create need `['SELECT', 'INSERT']`. **No `GRANT` and no row rule in a migration**: `migrate` sets both. Keys and columns: `ak-database`.
4. **Service** (`notes.service.ts`): rows only through `tenantRows(manager, NoteRow)`. It returns the contract shape, built field by field, so `tenantId` never leaves.
5. **Controller and Nest modules** (`notes.module.ts`): `NotesApiModule`; a `NotesWorkerModule` only if it has a job. Every `@Body` and `@Query` carries `{ schema }`: **without it nothing is checked**.
6. **Register**, all of them:

| File | Add |
|---|---|
| `tsconfig.json` in the root | the two new folders in `references` |
| `apps/api/src/database.ts` | `notesDatabase` in `APP_DATABASES` |
| `apps/api/src/api.module.ts` | `NotesApiModule` |
| `apps/api/package.json`, `apps/api/tsconfig.json` | the dependency and the reference |
| `apps/worker/package.json`, `apps/worker/tsconfig.json` | with a job, a switch or a number: the dependency and the reference |
| `apps/worker/src/worker.module.ts`, `apps/worker/src/main.ts` | only with a job: the worker module in `worker.module.ts` **and** `notesDatabase` in `createDataSource` |
| `apps/api/src/settings-registry.ts`, `apps/worker/src/settings-registry.ts` | only with a switch or number, the same in both |

Then the lockfile: `docker compose run --rm --user "$(id -u):$(id -g)" lock`.

7. **Tests** beside the code: a `notes.testkit.ts` like `ping.testkit.ts` (API and owner connection), a test with **two tenants** over HTTP, a test of the migrations (undo as many as the testkit ran), a refused input. Which else: `ak-tests`.
8. **Check:** `docker compose run --rm --build tools` (lint, types, tests, borders and code rules), then `docker compose up --build --wait`, which runs `migrate`.

## Traps of this workspace

- **Module code may import** only `@nestjs/common`, `@nestjs/core`, `reflect-metadata`, `typeorm`, `zod`, `node:crypto` and `@app/*`. A client library, `fetch`, `node:fs` or `node:stream` goes into a folder `adapters/` behind an interface. Never a comment that switches the rule off.
- **A class that Nest injects is a value import.** `import type { DataSource }` compiles, and the start fails with "can't resolve dependencies". Relative imports end in `.js`.
- **Inside a transaction pass its `manager`** to `tenantRows`. `this.dataSource.manager` there runs outside it: not atomic, and lint does not see it.
- **Never two `tenantRows` or `inTenant` calls at once on one transaction** (no `Promise.all`): each sets the tenant and puts the earlier value back.
- **Read, decide, write** needs `transaction` with `one(where, true)`, or one `update` with the old state in its `where` and a look at the count.
- A statement ends after 5 s, a process has 10 connections, a request body 16 kB. No call to an outside service inside a transaction.
- `tenantRows` cannot delete yet: `ak-database`, part on deletion.

**Stop for the owner:** a new package (pinned, after a yes), a change in `libs/kernel/`, a new way through the wall (`rowRules`), anything on a database that is not local. **Hand over:** the check and its result, what is not closed (the starting application has no sign-in: `ak-access-tenancy`). **Work goes on in:** `ak-api`, `ak-database`, `ak-access-tenancy`, `ak-tests`, `ak-angular` (the page; read a file of that kind first, then open the skill; when there is none, read its `SKILL.md`), `ak-docs`, `ak-review`.
