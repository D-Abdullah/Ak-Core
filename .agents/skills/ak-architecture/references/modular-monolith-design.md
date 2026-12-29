# modular-monolith-design

**Where does it belong?**

| It is | Place |
|---|---|
| A rule or data of one business context | `libs/domain/<name>` |
| A shape that browser and server share (request, answer, event) | `libs/contracts/<name>` |
| Needed by every module, no business meaning | the kernel, `libs/kernel/backend/platform` |
| Wiring, settings, the start of a process | `apps/api`, `apps/worker` |

**The shape of a module is that of `libs/domain/ping`:** `package.json` with tags, `tsconfig.json`, `README.md`, and `src/` with the code, the tests beside it and `index.ts`. `src/index.ts` exports only what others may use, typically the API module, the worker module and the database parts. Entities and tables stay inside.

**The script writes the document only.** `node scripts/docs/new.mjs module "<title>"` makes the module's `README.md`, its ID and its index line; no code. Then put code and tests into `src/` as `ping` does and add the package ([monorepo-architecture](monorepo-architecture.md)).

**So that a module can be taken out later:** it owns its tables, others reach it through `src/index.ts` or an event, and only IDs cross the border. Lint does not hold the first two between modules: see [dependency-boundary-enforcement](dependency-boundary-enforcement.md). Split a module when two parts change for different reasons and share no table. A service of its own needs a measured reason and a record.
