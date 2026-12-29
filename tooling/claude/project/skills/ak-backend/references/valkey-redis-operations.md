# valkey-redis-operations

The project runs **Valkey 9.2.2** and holds the queue in it. It is started with `--appendonly yes` and `--maxmemory-policy noeviction` (`infra/docker/compose.local.yml`).

## Where "Redis" in a guide differs for us

| Point | Here |
|---|---|
| Commands | `valkey-cli`, `valkey-server`; the library is `ioredis` and BullMQ names Redis everywhere |
| Address | `VALKEY_URL` must start with `redis://`. The worker refuses `valkey://` and `rediss://` |
| Encryption and database number | `connectionOf` in `jobs.ts` takes host, port, user and password only, and the worker refuses to start with a database number, a path or an option in the address. There is no TLS. A hosted store that asks for TLS needs a change in the platform, decided by the owner |
| Features of newer Redis versions and Redis modules | Not to be assumed. Look the command up for Valkey 9.2 before you use it |

## Memory

- No `maxmemory` is set, so there is no limit of its own: a store that grows takes the memory of the machine.
- `noeviction` is what BullMQ requires: with a limit reached, writes fail instead of a job being thrown away. Do not change the policy of the queue store to make room for a cache.
- A cache in the same store can fill it and stop the queue. A small cache with an end on every key may share it; a large one gets a **second** Valkey with a `maxmemory` and `allkeys-lru`, added pinned, after a yes of the owner.
- Never `KEYS` on a running store: it blocks everything. Use `SCAN`.

```bash
docker compose exec -T valkey valkey-cli info memory
```

## What survives

- The append-only file is written to disk once a second by default: a crash of the machine can lose about the last second.
- The volume keeps the data through `docker compose down`. `down --volumes` deletes it.
- **An event that was marked as sent is not sent again.** If the store loses a job, the event stays in `outbox_events` as published. What to do: `ak-recovery`.

Containers, images and updates of the store: `ak-devops`. A store that is down or slow: `ak-operations`.

Sources: <https://valkey.io/topics/lru-cache/>, <https://valkey.io/topics/persistence/>, <https://docs.bullmq.io/guide/going-to-production> (through Context7, read 2026-12-28). How BullMQ behaves on Valkey 9.2.2 is what the tests of the project run; BullMQ documents Valkey as compatible without naming a version.
