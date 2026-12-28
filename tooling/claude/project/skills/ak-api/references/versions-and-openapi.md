# Versions, removal and the OpenAPI file

Tried on the starting application on 2026-12-29: the second version, and steps 1, 2 and 4 of the OpenAPI file on the ping answers. **Not tried:** the removal headers, the check of step 3, Postman.

## What breaks a client

A client is the open browser tab, an installed phone app, another company and a queued job. They do not update when the server does.

| Change | Breaks? | Why, with Zod 4 |
|---|---|---|
| New field in an answer | No, for a client that uses `z.object` | `z.object` drops unknown keys. It does break a client that refuses them |
| New optional field in a request | Not for old clients. **Yes** for a new client on an older server | Requests are `z.strictObject`: release the server first, and a rollback of the server breaks the new client |
| New value of a `z.enum` in an answer | **Yes** | The whole answer is refused. Plan it as a new field, or give every client the value first |
| Answer field removed, renamed, retyped, or now nullable | **Yes** | The client's `parse` fails |
| New required request field, tighter limit, new refusal of what passed | **Yes** | Old requests get 400 |
| New error code | No in `ApiError`, which carries any text | Yes for a client that handles a closed list: an unknown code means general failure |
| Same field, new meaning or unit | **Yes**, and no tool sees it | Give it a new name |

## Old, then removed

1. Add the new field or route beside the old one. This is the normal way; a second version is for what cannot be added.
2. Write the date of removal into `docs/08-api/API.md`, section Changes, and tell the outside clients. The owner sets the time, from the slowest client to update.
3. Answer old routes with `Deprecation: @1798416000` (the Unix seconds of the day it became old) and `Sunset: Sat, 26 Jun 2027 00:00:00 GMT` (the removal). Sunset is never earlier than Deprecation.
4. Count the calls of the old route (`request.done` lines carry `path`). The local stack keeps only three files of 10 MB, so keep the count somewhere longer.
5. Remove when the date has passed and the count stayed at zero for the time the owner set. A call that is still there is the owner's decision.

## A second version

**Stop for the owner** first: a change in `libs/kernel/`. The prefix is `api/v1` as one text in `configureHttp`, so a `v2` route added today lands under `/api/v1/`. Nest's way: `setGlobalPrefix('api')` and `enableVersioning({ type: VersioningType.URI, defaultVersion: '1' })`, then `@Controller({ path: 'pings', version: '2' })`. **An excluded route then gets the version segment:** mark `HealthController` with `VERSION_NEUTRAL`, or the health checks of the stack fail. The client log address is mounted by its full path and stays. Run `bash scripts/app/flow-test.sh` afterwards. This changes a copied part: record the decision (`ak-architecture`).

## The OpenAPI file

The skeleton writes none. Add it when a client cannot import the contracts library, or when a change must be checked by a tool.

1. The project adds `@nestjs/swagger` 12.2.0, pinned, after a yes of the owner, and a script that builds the document from the API modules (`SwaggerModule.createDocument`) and writes `docs/08-api/openapi.yaml` (JSON text is valid YAML). No database is needed: `NestFactory.create(ApiModule.forRoot({} as DataSource), { preview: true })`, then the same prefix, exclusions and versioning as the live application: move those lines of `configureHttp` into one exported function, `applyRoutes(app)`, that both call (the same stop for the owner). A copy of the lines goes stale, and the file then misses a version. The package brings two changes of copied parts (`ak-docs`), without which nothing passes:
   - The install stops at `ERR_PNPM_IGNORED_BUILDS` for `@scarf/scarf`, a statistics script of the Swagger pages: write `'@scarf/scarf': false` under `allowBuilds` in `pnpm-workspace.yaml`. Never `true`.
   - Lint refuses `@nestjs/swagger` in module code: add it to `PACKAGES` in `tooling/eslint/providers.mjs`.
2. Request bodies given as `@Body({ schema })` come out by themselves. **Answers, headers and parameter formats do not.** Declare each: `@ApiOkResponse({ standardSchema: pingSchema })` (`@ApiCreatedResponse` for a POST), `@ApiHeader` for `idempotency-key`, `@ApiParam` with the UUID format, and the problem body for errors. An answer that is a TypeScript interface only (the stock sample) needs a schema first.
3. Commit the file. A check writes it again and fails on a difference, so it cannot go stale.
4. Compare with the released one with oasdiff 1.46.0. It is not in a copy; the project adds it, pinned by checksum, after a yes:

   ```bash
   oasdiff breaking released.yaml docs/08-api/openapi.yaml --fail-on ERR
   oasdiff changelog released.yaml docs/08-api/openapi.yaml
   ```

   Read the changelog too: a removed optional answer field passes `breaking` without a word. Without answer schemas no change of an answer is seen. Never use `--open`: it uploads the comparison.

5. **Postman and collections:** import the file; keep no second hand-written collection beside it. An export goes into `docs/08-api/postman/` without any token or secret.
6. **Documentation page:** do not serve it from the API while there is no sign-in: it would be public.

For another language or another company, hand over this file, one example of each call, the error codes and the webhook format. TypeScript apps of the project import the contracts and need no generated client.

Sources, read 2026-12-28: <https://github.com/nestjs/docs.nestjs.com> (`content/openapi/introduction.md`, `content/http/versioning.md`, `content/faq/global-prefix.md`), <https://github.com/nestjs/swagger> tag 12.2.0, <https://github.com/colinhacks/zod> tag v4.6.7, <https://www.rfc-editor.org/rfc/rfc9745.html>, <https://www.rfc-editor.org/rfc/rfc8594.html>, <https://github.com/oasdiff/oasdiff/releases/tag/v1.46.0>. How oasdiff and Nest behave on the skeleton comes from the trials that AK-Core ran on 2026-12-28 and 2026-12-29: answers declared with `standardSchema` come out with their fields, and `breaking` names a required answer field that was removed.
