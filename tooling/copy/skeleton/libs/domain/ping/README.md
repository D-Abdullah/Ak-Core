# Ping (sample module)

**Purpose:** show how a module is built, with one flow and no business meaning.

**Owns:** the table `pings`. No other code reads or writes it.

**Public entry:** `src/index.ts`: `PingApiModule` (`POST` and `GET /api/v1/pings`), `PingWorkerModule` (job handler), `pingDatabase`, `seedPings`.

**Events:** publishes `ping.requested` with `{ pingId }`, and handles it itself. Its shape is in `libs/contracts/ping`.

**Layers:** a module this small keeps them as files, not folders: rules in `ping.service.ts`, table in `ping.entity.ts`, HTTP and job in `ping.module.ts`. A larger module uses `domain/`, `application/`, `infrastructure/` and `interface/`.

**Run and test alone:** `docker compose run --rm --build tools pnpm exec vitest run libs/domain/ping`. The tests use real PostgreSQL and Valkey, and empty the database `app_test`. They check the whole flow, that one tenant never reaches another, and that migrations can be undone.

**Common faults:** a ping stays `pending`: the worker or the queue is down. A ping is `failed`: every attempt failed, or its worker died with it twice; search the worker log for its trace ID. Lint refuses a repository: use `tenantRows`. `No work context`: code touched tenant data outside a request or job.
