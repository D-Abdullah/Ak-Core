# c4-architecture-modeling

The document is `docs/06-architecture/ARCHITECTURE.md` (`node scripts/docs/new.mjs document architecture`, standard `docs/standards/08-architecture.md`). Levels 1 (people and outside systems) and 2 (what runs) as Mermaid text, one sentence under each. Draw what is built; mark the rest `PLANNED`.

Level 3 (the parts inside one container) is the folders and the module table; draw it only for a module whose parts a reader cannot see from them. Level 4 is the code itself.

The containers of an unchanged copy, to start from and to check against `compose.yaml`:

```mermaid
flowchart LR
  person --> caddy[web: Caddy, the built Angular page]
  caddy -->|/api| api[api: NestJS]
  api --> db[(PostgreSQL)]
  worker[worker: NestJS] -->|reads the outbox, runs jobs| db
  worker --> queue[(Valkey, BullMQ)]
```

The browser talks to one address; the API writes events into the database, and the worker takes them to the queue.

Before you keep an arrow, point to the file that makes it true. An arrow that nobody can point to is removed.
