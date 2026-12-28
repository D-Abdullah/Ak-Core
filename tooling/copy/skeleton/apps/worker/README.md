# Worker app

**Belongs here:** Background jobs and schedulers.

**Does not belong here:** HTTP endpoints.

`src/main.ts` wires the job handlers of the modules, publishes the outbox to the queue and runs the jobs. It answers `/health/live` and `/health/ready` (database and queue) on `HEALTH_PORT` and serves nothing else. There is no scheduler yet.

**Entry:** the events in the outbox. **Publishes:** nothing of its own.

**Add a module:** import its worker module and add its database part in `src/main.ts`, then add it to `package.json` and `tsconfig.json`.

**Database:** it connects as the user of the application, like the API, and sees one tenant at a time. Only its look at the waiting events covers all of them.

**Run alone:** `docker compose up --build --wait worker`. Several may run at once: each event is published by one of them, and a job may run twice, so every handler must cope with that.

**Common faults:** `outbox.failed` or `queue.error` in the log: the queue is not reachable; events stay in the outbox and are sent later. `No handler for ...`: the module that owns the event is not imported.
