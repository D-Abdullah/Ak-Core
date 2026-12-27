# How we write code here

Status `PROPOSED`, version 0.1.0. Code that a developer who is new to it can read without asking.

Already ruled, not repeated here: layers and layouts (`docs/spec/core/part-03-repository-layouts.md`, `part-11-backend.md`), tenants from the first table (`part-08-platform-kernel.md`, K04), the map of the modules (`08-architecture.md`). Good examples come from the sample application (`tooling/copy/skeleton/`).

| Rule | Good | Bad |
|---|---|---|
| **A file opens with what it does and what it does not do.** | `/** The daily matching ... It only reads and compares; settling a difference is other work. */` (`reconcile.ts`) | No opening line, or `// reconcile.ts` |
| **What another file can use has a doc comment:** each exported function, class, type and setting, and each field of an entity. | `/** When the claim ends unless it is paid, by the clock of the database. */ expiresAt` | `expiresAt!: Date;` alone |
| **Rules, money, security, concurrency and workarounds say why.** | `// SKIP LOCKED lets several workers relay at once without publishing the same rows.` | `// lock the rows` above the lock |
| **No comment repeats the code.** Code and its comment change together. | `/** Longest wait for an answer. */` | `i += 1; // add one to i` |
| **A comment speaks of the code, not of its history or author.** No review or task codes, no tool names as author, no code switched off. | `// PostgreSQL text cannot hold the character NUL.` | `// fixed after review, was: label.max(100)` |
| **One reason to change per file and module.** A business rule lives in the module, not in a controller or a page. | `ping.module.ts` takes the request, `ping.service.ts` holds the rule | A length or price rule inside the controller |
| **One source for each rule, type, error code and token.** | `PING_LABEL_MAX` of `@app/contracts-ping` limits the form of the page and the check of the API | A second list of statuses typed out in the page |
| **Code that only looks alike stays apart.** Merge what must always change together. | Two entities with the same `tenantId` field | A helper with flags that serves two rules |
| **A module keeps its data and internals.** Others use its public entry or its events. | `import { PingApiModule } from '@app/ping'` | A relative path into another library, or a query on its table |
| **A file stays small enough to read in one sitting.** Above 300 lines plan a split; above 400 it fails. | `payment.service.ts` and `stock.service.ts` | One service for items, holds and payments |
| **Each library has a README of half a page:** Purpose, Public entry, Events, Run and test, Common faults. | `libs/domain/ping/README.md` | "See the code." |

## What checks it

| Check | Command (project root) |
|---|---|
| Size, repeated code, doc comments, forbidden comments, module README | `docker compose run --rm --build tools node tooling/code-rules/check.mjs` |
| Module borders, tenant rows, outside services, console and log codes | `pnpm lint`, `node scripts/app/border-test.mjs` |
| Unused locals, parameters and imports | `pnpm typecheck`, `pnpm lint` |

Run them once per join. Each fault names file, line and repair. A limit is changed only in `tooling/code-rules/settings.json`, with its reason; code that can be repaired gets no exception.

No tool sees whether a comment is true or a name is good. The reviewer asks one question: **can a developer who is new to this code understand it without asking?**
