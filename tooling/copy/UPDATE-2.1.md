# Update to 2.1

Steps for a project that was made from 2.0.0. Two parts of the sample application need more than new files: the wall between tenants in the database, and `bullmq` 6. Do them one after the other, each with its own backup, first on a copy of the data.

## Run the update

A project made from 2.0.0 has no update tool yet, so run it from a clean checkout of AK-Core at the 2.1 release tag, with its whole history:

```bash
git clone https://github.com/D-Abdullah/Ak-Core.git ak-core-2.1
git -C ak-core-2.1 switch --detach ak-core-v2.1.0
```

In the commands below, `<AK-Core>` is that folder and `<project>` is the folder of your project. Commit your project first, so that `git -C <project> status --short` prints nothing: then the commits below hold the update and nothing else. A person or an agent does steps 1 to 3; step 4 and a changed protected file need a person.

Exit codes of the update tool: 0 = no conflict is left, 1 = conflicts are left (the report is complete) or a write failed, 2 = refused and nothing written.

### 1. Look

```bash
node <AK-Core>/tooling/update-copy/update-copy.mjs --project <project>
```

It writes nothing. Exit 0, or 1 when it found conflicts. The line `From AK-Core 0.0.0` is right for 2.0.0.

### 2. Write, then commit

```bash
node <AK-Core>/tooling/update-copy/update-copy.mjs --project <project> --apply
git -C <project> add -A .
git -C <project> commit -m "chore: update to AK-Core 2.1, ordinary files"
```

Exit 0, or 1 while conflicts are open. The files of your own work stay as they are. Exit 2 and a list of files means that Git does not hold them as they are on disk: commit them and run again. A merge that is not finished stops it too.

### 3. Conflicts, one by one

Skip the protected files here (`.claude/hooks/`, `.claude/settings.json`, `.mcp.json`, `AGENTS.md`, `CLAUDE.md`, `.github/workflows/`). For each other file that the report lists under `CONFLICTS`: take over by hand what you want of the difference in the report (nothing, if your file is right as it is). If you changed the file, commit it:

```bash
git -C <project> add <file>
git -C <project> commit -m "chore: join <file> with AK-Core 2.1"
```

Then name it, and commit what that wrote:

```bash
node <AK-Core>/tooling/update-copy/update-copy.mjs --project <project> --apply --settled <file>
git -C <project> commit -am "chore: settle <file>"
```

Exit 1 while other conflicts are open, 0 after the last one. Commit after each `--settled`, because it writes the note `ai/CHANGES-FROM-AK-CORE.md`: the next run refuses while that note is not committed. A file that you removed stays removed; `--apply --restore <file>` brings it back. Do all of this before you install or start the project: an updated file may need the new version of yours.

### 4. The owner block (a person)

```bash
node <AK-Core>/tooling/update-copy/update-copy.mjs --project <project> --apply
```

The report holds a block that starts `node --input-type=module - <<'AK_OWNER_BLOCK'` and ends `AK_OWNER_BLOCK`. It writes the protected files. Read the part `WHAT THE OWNER BLOCK CHANGES` (all of it: add `--full`), then a person pastes the block into a terminal (`bash` or `zsh`). It makes a backup under `.scratch/_tmp/` first and ends with `Done: <n> protected file(s) written`, exit 0; on an untouched copy of 2.0.0 there are 12. It refuses when a file changed after the report was made: run the command again and take the new block. Then look and commit:

```bash
git -C <project> diff
git -C <project> add -A .
git -C <project> commit -m "chore: update to AK-Core 2.1, protected files"
```

Until the block has run, the new guards and workflows are missing, and so are the settings that list most skills by name only. The tool says then that all skills show in full; in the one session that was tried, Claude Code listed 42 of the 47, 5 of them without a description, because its list of skills has a size limit.

### 5. Protected files that you changed (last)

A protected file that both you and AK-Core changed is not in the block, or only in part:

- `.claude/settings.json`: the block joins it. Your own entries stay, and every `deny` and `ask` rule stays; with no clash there is nothing more to do. Where you and AK-Core changed the same entry, yours stays and the file is still a conflict. Look at it after the block, commit, and settle it last: `--apply --settled .claude/settings.json`, exit 0.
- `AGENTS.md`, `CLAUDE.md` and the guards: a person joins them by hand, then commits and settles them as in step 3. `CLAUDE.md` needs the new table "Tool routing".

### 6. The final check

```bash
node <AK-Core>/tooling/update-copy/update-copy.mjs --project <project>
node <AK-Core>/tooling/copy/check-copy.mjs <project>
```

The first says `0 files can be updated, no conflict` and ends with exit 0. The second compares your project with an untouched copy of 2.1, so its result depends on your own work:

- A project with no work of its own ends with exit 0 and 0 findings.
- A project with work of its own ends with exit 1 and one finding for each file that differs or was added. That is expected: read each line and check that it is your file. `--own-files` leaves the files that you added out of the count.

It does not run your code. Install and run your tests and checks, after the two parts below.

### What was tried

On 2026-12-29, on Linux, with copies made from 2.0.0, before 2.1 had a release tag: an untouched copy (steps 1, 2, 4 and 6: exit 0, `check-copy.mjs` 0 findings) and a copy with its own `README.md`, `.editorconfig`, `apps/api/src/main.ts` and `SECURITY.md` (steps 1 to 4 and 6: three conflicts, then `check-copy.mjs` exit 1 with exactly those four files). Step 5 was not tried on a whole copy; the tests of the update tool cover it on a small one. The application of an updated project was not started.

## What is new in your project

- **On GitHub:** `.github/workflows/ci.yml` checks each pull request and each push to `main`, `.github/workflows/pull-request-text.yml` checks the title and text of a pull request, `.github/dependabot.yml` opens update pull requests each week, and there is a pull request form. In a project that sits in a subfolder of a larger repository GitHub reads none of them: join them into the `.github/` of the root yourself.
- **Documents:** `SECURITY.md` (fill in the contact) and two guides, `docs/00-ak-core/first-day.md` and `docs/00-ak-core/second-developer.md`. A file of your own at one of these paths stays, and is named as a conflict.
- **Language check:** `check-language.mjs --all` checks every file and every commit message, without a base. In a shallow clone it ends with exit 2: fetch the whole history.
- **Web server:** it compresses, keeps built files cached, answers a real 404 and runs as a user without rights. If you changed `infra/caddy/Caddyfile.local`, it is a conflict: compare by hand, then `bash infra/caddy/web-test.sh` on the running stack.
- **Skills:** `CLAUDE.md` gets a table "Tool routing", and most skills show only their name until the table leads to them. If `CLAUDE.md` holds work of your own, the report names it: bring the table over, or those skills may not open by themselves.
- **Connected tools:** `.mcp.json` is now a protected file. An agent prepares a change, a person applies it.

## The wall between tenants

From 2.1 the API and the worker sign in with a database user of their own, and the database shows them only the rows of the tenant they work for. What it does and what it does not stop: `apps/README.md` ("The two connections to the database") and `libs/kernel/backend/platform/README.md` ("The wall between tenants").

**Before the new `migrate`:**

1. Back up the database.
2. In each module of your own, name its tables in `rights` of its `DatabaseParts`, with only what it needs. Without that the application gets `permission denied for table`. A `serial` key also needs a right on its sequence, which cannot be declared: change it to an identity column or a UUID first. A table without `tenant_id` that you name here makes `tenant-tables.test.ts` fail: decide that there.
3. Wrap your own SQL that reads or writes rows of a tenant and does not go through `tenantRows` in `inTenant`. Without that it finds nothing, or stops with `new row violates row-level security policy`.
4. Work for many tenants at once, such as a nightly report, runs once for each tenant, or gets a row rule of its own in `rowRules`.
5. Every program or script of your own signs in as the application user and opens its connection with `openForApplication`.
6. In your own tests, connect the code under test with `openTestApplication`; the connection from `emptyTestDatabase` is the owner and passes the wall.
7. If the owner of the database is not a superuser, give it the right to create roles (`CREATEROLE`), and make backups with a superuser or a login that has `BYPASSRLS`. Never give that login to the API or the worker. A later migration that changes tenant rows stops with an error for such an owner; run it for each tenant with `inTenant`.

**Then** set your own `POSTGRES_APP_PASSWORD` (and `POSTGRES_APP_USER`, if you want another name than `app_runtime`; 58 characters at most) and run `docker compose up --build --wait`. `migrate` creates the user, the row rules and the rights, and leaves the data alone. Outside Docker the two variables are `APP_DATABASE_USER` and `APP_DATABASE_PASSWORD`.

**When `migrate` stops,** its message says what helps. Migrations that ran before the stop stay; the user, the row rules and the rights are undone.

| Message | Cause |
|---|---|
| `it starts with a stored value of app.…` | The server, the database or the user keeps a value for `app.tenant_id` or `app.outbox_relay`. Other `app.…` values may stay |
| `has rights that no module declares` | Everybody (`PUBLIC`) may use a table or a view of your project. Take the right back, or name the table in `rights` |
| `which no module declares in rowRules` | A table has a row rule of your own. Declare it in the module, or drop it |

**Go back to 2.0.0:** a superuser as owner, as in the local stack, needs no step. Any other owner first runs `ALTER TABLE <table> NO FORCE ROW LEVEL SECURITY` for each table with a `tenant_id`; without it the old release lists nothing and cannot write. The next `migrate` of 2.1 forces the rules again. Before you go back to a release that does not know one of your own row rules: `DROP POLICY <rule> ON <table>`.

Tried with PostgreSQL in Docker, with a superuser and with a plain owner. Not tried: a hosted database.

## `bullmq` 6

`bullmq` 6 drops the old repeatable-job API: move such jobs **before** the upgrade. The sample application has none.
Guide (read 2026-12-28, VERIFIED): <https://docs.bullmq.io/guide/migrations/migrate-from-v5-to-v6>. Search your code for
`repeat:`, `getRepeatableJobs` and `new Repeat`, and run step 1: jobs stay in Valkey after their code is gone. Jobs
written by 5.81.6 still ran on 6.3.13 (by the source, only older keys with colons raise an error). Do not rely on that.

### Move them, while still on `bullmq` 5

Use the latest 5 release (5.81.6 on 2026-12-28). Deploy code without `add(..., { repeat })`, or it creates the old jobs
again. Back up the queue. Save this as `move-jobs.mjs`, with one scheduler for **each** job of step 1:

```js
import { Queue } from 'bullmq';

const url = new URL(process.env.VALKEY_URL);
const connection = { host: url.hostname, port: Number(url.port || 6379),
  username: decodeURIComponent(url.username), password: decodeURIComponent(url.password) };
const queue = new Queue('events', { connection, prefix: process.env.QUEUE_PREFIX ?? 'app' }); // as the application

// 1. Find the old jobs, without the new ids. Write the output down: it is what you need to go back.
const ids = ['report-daily', 'sync-hourly']; // every new id of step 2
const old = (await queue.getRepeatableJobs()).filter((job) => !ids.includes(job.key));
console.log(old);
// 2. Write the new schedulers. `data` is what the worker reads (jobs.ts): tenant, trace ID (32 hex) and payload.
const data = { tenantId: '01900000-0000-7000-8000-000000000001', traceId: '1'.repeat(32), payload: {} };
const opts = { attempts: 10, backoff: { type: 'exponential', delay: 1000 } };
// A `pattern` job: `name` is the topic that a handler is registered for.
await queue.upsertJobScheduler('report-daily', { pattern: '0 15 3 * * *', tz: 'UTC' }, { name: 'report', data, opts });
// An `every` job: without `startDate` it would run at once, and its rhythm would move.
const { next } = old.find((job) => job.name === 'sync');
await queue.upsertJobScheduler('sync-hourly', { every: 3600000, startDate: next }, { name: 'sync', data, opts });
// 3. Check that each new scheduler is there.
console.log(await queue.getJobSchedulers());
// 4. Remove every job of the list of step 1. Never use a newer list: it holds the new schedulers too.
for (const job of old) await queue.removeRepeatableByKey(job.key);
// 5. Check: only the new ids are left, each with a `next` time.
console.log((await queue.getRepeatableJobs()).map(({ key, next }) => ({ key, next })));
await queue.close();
```

The skeleton publishes no Valkey port, so run it in the worker container, once for each queue. After an error,
correct the script and run it again: the new ids in `ids` are never removed.
`docker compose cp move-jobs.mjs worker:/repo/libs/kernel/backend/platform/` and then
`docker compose exec -w /repo/libs/kernel/backend/platform worker node move-jobs.mjs`.

The list holds only `key`, `name`, `endDate`, `tz`, `pattern`, `every`, `next`: take data, options, `limit`, `startDate`
and `utc: true` (now `tz: 'UTC'`) from your code, for the move and the way back. `limit` counts from zero again: give the
runs left. Until step 4 both schedules are active: avoid due times of `pattern` jobs, finish before an `every` `next`.

### Upgrade

When step 5 shows no old key, take `bullmq` 6.3.13 and `ioredis` 5.11.1 (now your own dependency), change
`await this.queue.client` to `await this.queue.getBackend().client`, and upgrade every producer and worker.

### Go back

Tried with 5.81.6 and 6.3.13 on Valkey 9.2.2: a scheduler runs on 5, on 6, on 5 again, and with both at once without a
double run. Going back with a whole application was not tried.

- **Still on 5:** `removeJobScheduler(id)` for each new id, then add the old jobs again with your old code.
- **Already on 6:** install the old versions and lock file again. The schedulers stay, unless the old code comes back too.
