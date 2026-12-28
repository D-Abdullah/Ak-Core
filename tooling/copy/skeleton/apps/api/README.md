# API app

**Belongs here:** The backend (modular monolith). It wires the modules of `libs/`.

**Does not belong here:** Business logic: that lives in a module.

| File | What it does |
|---|---|
| `src/main.ts` | Reads the settings and starts HTTP |
| `src/api.module.ts` | The list of modules that are served |
| `src/database.ts` | The tables and migrations of the installation |
| `src/migrate.ts` | As the owner of the database: migrates, sets up the user of the application with its row rules and rights, and adds sample rows, before anything starts |

**Entry:** `/api/v1/...`, `/health/live`, `/health/ready` (checks the database). The API does not need the queue: it writes events to the outbox.

**Add a module:** import its API module in `api.module.ts`, add its database part (with the `rights` on its tables) in `database.ts`, add it to `package.json` and `tsconfig.json`.

**Run and test alone:** `docker compose up --build --wait api`; its behaviour is tested in the modules.

**Common faults:** `Missing or wrong settings` names the setting. `is not bound by the row rules`: it got the login of the owner (see [apps](../README.md)). A 503 means the database is not reachable.
