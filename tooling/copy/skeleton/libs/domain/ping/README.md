# Ping (sample module)

**Purpose:** show how a module is built, with one flow and no business meaning.

**Owns:** the table `pings` and the four tables `stock_*`. No other code reads or writes them.

**Public entry:** `src/index.ts`: `PingApiModule` (`POST` and `GET /api/v1/pings`), `PingWorkerModule` (job handler), `pingDatabase`, `seedPings`.

**Stock sample (`src/stock/`):** `StockApiModule` (`POST /api/v1/stock/items`, `GET .../items/:id`, `POST .../holds`, `POST .../holds/:id/payment`). The database refuses one item too many. Payments go through `PaymentProvider`; only `stock.module.ts` imports the fake in `adapters/`. It has no sign-in, no address for provider messages and no scheduled job: expired holds are freed when the item is used again, and `reconcile.ts` is run by whoever has both lists.

**Events:** publishes `ping.requested` with `{ pingId }`, and handles it itself. Its shape is in `libs/contracts/ping`.

**Layers:** a module this small keeps them as files, not folders: rules in `ping.service.ts`, table in `ping.entity.ts`, HTTP and job in `ping.module.ts`. A larger module uses `domain/`, `application/`, `infrastructure/` and `interface/`.

**Run and test alone:** `docker compose run --rm --build tools pnpm exec vitest run libs/domain/ping`. The tests use real PostgreSQL and Valkey, and empty the database `app_test`. They check the whole flow, that one tenant never reaches another, and that migrations can be undone. The API and the worker in the tests connect as the user of the application, so the wall in the database is tested too; only the looks at the raw tables use the owner.

**Common faults:** a ping stays `pending`: the worker or the queue is down. A ping is `failed`: every attempt failed, or its worker died with it twice; search the worker log for its trace ID. Lint refuses a repository, or a type that a connection fits: use `tenantRows`. `permission denied for table`: name the right in `pingDatabase` or `stockDatabase`. A payment stays `unknown`: the provider did not answer; its message settles it, or the matching shows it and a person settles it; never a second charge. `PAYMENT_AMOUNT_DIFFERS` in the log: the provider took other money than asked; before the sale it sells nothing (`refund_due`), after it the sale stays, and a person settles the difference. `No work context`: code touched tenant data outside a request or job.
