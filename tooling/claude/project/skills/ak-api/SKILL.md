---
name: ak-api
description: The contract between this project and whoever calls it - web application, phone app, another company - with its Zod schemas, error form, versions, API documents and webhooks. Use for "design the API", "add an endpoint contract", "will this change break the app", "version the API", "deprecate this route", "write the OpenAPI or Swagger file", "Postman collection", "receive a webhook", "verify the signature", "send webhooks to our customers". The same requests in Arabic count. Not for building the module, service, job or cache behind it (ak-backend), not for a security check (ak-security), not for keeping documents true (ak-docs), not for the settings and keys of a connection to another system (ak-product-modules), and not for a page from screen to database (ak-slice).
---
# ak-api: what a caller can rely on

This skill owns the contract. `ak-backend` builds it, `ak-security` checks it, `ak-docs` keeps the text true. There is no sign-in yet (`ak-access-tenancy`): every address of the stack is open.

`ak-backend` and `ak-slice` may wait for a file: read a file of that kind first, then open the skill; when there is none, read its `SKILL.md`. **Steps:** write the contract, check it against "What breaks" before a released one changes, build it with `ak-backend` (a whole page: `ak-slice`), then the checks below.

## ak-api-contract

Before the code: route, request, answer, each refusal with status and code, who may call, what a second identical call does, and events. Record it in `docs/08-api/API.md` (template `docs/standards/templates/api.md`), with the requirement ID if there is one. Never invent one.

## zod-contract-engineering

`libs/contracts/<name>/src/index.ts`, package `@app/contracts-<name>`, imports `zod` and other contracts only. Read `libs/contracts/ping` first.

- Request: `z.strictObject`, every text and number with a limit; a text that is stored refuses NUL. Answer: `z.object`. IDs: `z.uuid().brand<'XId'>()`. Money: minor units with currency. Time: `z.iso.datetime()`, which refuses offsets.
- An answer that a client reads is a schema, not an interface only: the client checks with it.

## cross-stack-contract-sdk-engineering

- The API takes `@Body({ schema })`; a route that reads a body without a schema is unchecked. The web calls through `apps/web/src/app/api.ts`: `call(schema, path)`.
- **The API does not check its answers.** A TypeScript type does not strip fields, so return an object built field by field, never a stored row (`tenantId` would leave).
- Worker, web and a mobile app in the workspace import the same package; no generated copy of the types. A released phone app keeps old schemas for months (`ak-apps`).

## api-architecture

- Routes under `/api/v1/`; a list answers `{ items }`, never a bare array. The ping sample has a largest size (`LIST_SIZE`); only the cursor is missing, so add one before a list can grow.
- Errors have one form (`problemSchema`): `type`, `title`, `status`, `code`, `traceId`, no field errors. A new code goes into the catalogue and `ERROR_TITLES` in `libs/contracts/platform`, thrown as `new Refused(code, status)`. Callers branch on `code`, never on `title`.
- A POST whose repetition costs money, sends something out or creates what must not exist twice takes an `Idempotency-Key`, unique for each tenant in the database, as in the stock sample. Any other create may go without; say in its contract that a double send makes two. The ping sample is such a create.
- Tenant and rights come from the server's context, never from body, path or header. The body limit is 16 kB and a statement ends after 5 seconds: long work is a job, answered as pending.

## api-versioning-and-deprecation

**What breaks:** removing, renaming or retyping a field, a new enum value in an answer, a new required or tighter request rule. **Safe:** a new answer field; a new optional request field if the server is released first. Additive first; a second version only when that cannot work. Old routes get a written date before removal. Table, headers and the change of prefix: `references/versions-and-openapi.md`.

## openapi-contract-engineering

The Zod schemas are the source; the OpenAPI file is written from them, never by hand and never back into types. The skeleton has no OpenAPI output. How a project adds it, what it leaves out unless declared, and the check for breaking changes: `references/versions-and-openapi.md`.

## swagger-and-postman-docs

Generated from the same file; no hand-kept second copy, no secret in a collection, no open documentation page on the API. Same reference.

## integration-architecture

Another company's system sits behind one adapter in `adapters/`, with a fake, a time limit, a switch and a written answer to "down": `docs/standards/12-system-patterns.md`, sections 4 and 5. No answer is `unknown`, never retried under a new key. Keys and connection states: `ak-product-modules`.

## webhook-security-and-retries

- Receive: signature over the raw bytes, compared in constant time; refuse an old time; store the message ID and its work in one commit; answer at once; do the work in a job. The tenant is never a field of the body: the connection that verified it, or for one account of the whole installation our own stored record.
- The platform parses JSON before a controller sees it: the path needs a raw reader, or no signature will ever match.
- Code, inbox, job and sending: `references/webhooks.md` and `references/webhook-signature.ts`.

## Check

- From the project root: `docker compose run --rm --build tools` (lint, types, every test); once per slice the related test, `docker compose run --rm --build tools pnpm exec vitest run <name>`.
- Each refusal of the contract has a test that was seen failing (`ak-tests`): unknown field, over the limit, wrong tenant, the same key twice, Arabic text.
- A released contract changed: each row of "What breaks" answered, and the clients named.
- Hand over: what changed for a caller, what is not checked. Then `ak-review`; a change of sign-in, money or secrets is high risk: two reviewers.
