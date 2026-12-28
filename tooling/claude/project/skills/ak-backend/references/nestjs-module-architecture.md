# nestjs-module-architecture

| Folder | Holds | May use |
|---|---|---|
| `apps/api`, `apps/worker` | Wiring only | domain, kernel, contracts |
| `libs/domain/<name>` | One business context: its tables, rules, addresses, jobs | domain, kernel, contracts |
| `libs/kernel/backend/platform` | What every module needs | kernel, contracts |
| `libs/contracts/<name>` | Zod shapes, event names | contracts |

Lint refuses the other directions (`eslint.config.mjs`). Where the borders lie and when a part is split: `ak-architecture`.

- **Another package is imported by its name** (`@app/notes`), never by a relative path and never deeper than `src/index.ts`.
- **Another module's table is not yours.** Call a service that it exports: list it in `exports` of its Nest module and in its `src/index.ts`, and import that Nest module. Or publish an event, which is the way when your change must not fail because the other module does.
- Two modules that need each other: a border is wrong. Move what both need, or turn one call into an event.
- `PlatformModule` is global: `DataSource`, `RuntimeSettings` and `TenantResolver` inject without an import.
- `JobsModule` is global **in the worker only**. A provider of an API module that asks for `JobRegistry` stops the start of the API. So job handlers are providers of the `...WorkerModule` alone, and a service that both use is listed in both (two processes, two instances).
- A provider holds no data of a request. A field that keeps a tenant, a user or a result is shared with the next caller; `currentContext()` is the way to them.

A larger module uses the folders `domain/`, `application/`, `infrastructure/`, `interface/` (`docs/standards/templates/module.md`). Code with a lock, money or an outside service: see `libs/domain/ping/src/stock/`.
