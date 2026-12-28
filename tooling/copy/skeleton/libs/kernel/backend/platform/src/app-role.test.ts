/**
 * The user of the application and its wall, against a real PostgreSQL: what the user is and may do, how a
 * database that exists already gets it, what is refused, and the narrow way of the relay through the wall.
 * apps/api/src/tenant-wall.test.ts tries the wall itself with the tables of the installation.
 */
import { randomBytes, randomUUIDv7 } from 'node:crypto';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { DataSource } from 'typeorm';
import type { EntityManager } from 'typeorm';
import { newTraceId, SINGLE_TENANT_ID, tenantIdSchema } from '@app/contracts-platform';
import { openForApplication, setUpApplicationRole } from './app-role.js';
import { runInContext } from './context.js';
import { createDataSource, createMigrationSource, inTenant, tenantRows } from './database.js';
import type { DatabaseParts } from './database.js';
import { addToOutbox, OutboxEvent, outboxDatabase, relayOutbox } from './outbox.js';
import { settingsDatabase } from './runtime-settings.js';
import { applicationUrl, emptyTestDatabase, openTestApplication, testApplicationRole } from './testing.js';

const MODULES = [outboxDatabase, settingsDatabase];
const MINE = SINGLE_TENANT_ID;
const OTHER = tenantIdSchema.parse('01900000-0000-7000-8000-000000000002');
/**
 * Users of this run alone. A user belongs to the whole server, where others may have users too: so the names
 * are new for each run, `beforeAll` sees that nobody has them, and only these are removed.
 */
const RUN = randomBytes(6).toString('hex');
const SPARE = { user: `wall_test_${RUN}_spare`, password: 'first-pass/word%40' };
const SPARE_OWNER = { user: `wall_test_${RUN}_owner`, password: 'owner-password' };

const url = process.env.TEST_DATABASE_URL ?? '';
let owner: DataSource;
let app: DataSource;

const as = <Result>(work: () => Result, tenantId = MINE) => runInContext({ tenantId, traceId: newTraceId() }, work);
const addressOf = ({ user, password }: { user: string; password: string }) => {
  const address = new URL(url);
  address.username = user;
  address.password = encodeURIComponent(password);
  return address.href;
};
const policies = () => owner.query('SELECT oid, polname, polrelid FROM pg_policy ORDER BY oid') as Promise<unknown[]>;
const mayDo = async (table: string, right: string) => {
  const [answer] = (await owner.query('SELECT has_table_privilege($1, $2, $3) AS may', [testApplicationRole().user, table, right])) as { may: boolean }[];
  return answer?.may;
};

const exists = async (user: string) => ((await owner.query('SELECT 1 FROM pg_roles WHERE rolname = $1', [user])) as unknown[]).length > 0;

/** Gives the tables to an owner that is no superuser, as at a hosted database, and connects as that owner. */
async function ownerWithoutSuperuser(): Promise<DataSource> {
  await owner.query(`CREATE ROLE ${SPARE_OWNER.user} LOGIN CREATEROLE PASSWORD '${SPARE_OWNER.password}'`);
  const tables = (await owner.query("SELECT tablename FROM pg_tables WHERE schemaname = 'public'")) as { tablename: string }[];
  for (const { tablename } of tables) await owner.query(`ALTER TABLE ${tablename} OWNER TO ${SPARE_OWNER.user}`);
  return createMigrationSource(addressOf(SPARE_OWNER), ...MODULES).initialize();
}

let namesAreOurs = false;
async function removeSpareUsers(): Promise<void> {
  if (!namesAreOurs) return;
  for (const { user } of [SPARE, SPARE_OWNER]) {
    if (!(await exists(user))) continue;
    await owner.query(`REASSIGN OWNED BY ${user} TO CURRENT_USER`);
    await owner.query(`DROP OWNED BY ${user}`);
    await owner.query(`DROP ROLE ${user}`);
  }
}

beforeAll(async () => {
  if (!url) throw new Error('TEST_DATABASE_URL is not set. Run the tests with: docker compose run --rm --build tools');
  owner = await emptyTestDatabase(url, ...MODULES);
  app = await openTestApplication(url, ...MODULES);
  for (const { user } of [SPARE, SPARE_OWNER]) if (await exists(user)) throw new Error(`${user} exists already and is not ours`);
  namesAreOurs = true;
});

beforeEach(async () => {
  await removeSpareUsers();
  await setUpApplicationRole(owner, testApplicationRole(), MODULES);
  await owner.query('TRUNCATE outbox_events');
});

afterAll(async () => {
  await app?.destroy();
  if (owner) await removeSpareUsers();
  await owner?.destroy();
});

describe('the users of these tests', () => {
  it('are removed without touching one with a similar name', async () => {
    const neighbour = `${SPARE.user}_2`;
    await setUpApplicationRole(owner, SPARE, MODULES);
    await owner.query(`CREATE ROLE ${neighbour}; CREATE TABLE of_neighbour (id int); ALTER TABLE of_neighbour OWNER TO ${neighbour}`);
    try {
      await removeSpareUsers();
      expect([await exists(SPARE.user), await exists(neighbour)]).toEqual([false, true]);
      expect(await owner.query("SELECT tableowner AS name FROM pg_tables WHERE tablename = 'of_neighbour'")).toEqual([{ name: neighbour }]);
    } finally {
      await owner.query(`DROP TABLE of_neighbour; DROP ROLE ${neighbour}`);
    }
  });

  it('are not the installed user, whose password stays as it is', async () => {
    const installed = process.env['APP_DATABASE_USER'] ?? '';
    const stored = () => owner.query('SELECT rolname, rolpassword FROM pg_authid WHERE rolname = $1', [installed]) as Promise<unknown[]>;
    const before = await stored();
    await (await emptyTestDatabase(url, ...MODULES)).destroy();
    expect(await stored()).toEqual(before);
    expect(testApplicationRole().user).not.toBe(installed);
    expect(decodeURIComponent(new URL(applicationUrl(url)).username)).toBe(testApplicationRole().user);
  });
});

describe('the user of the application', () => {
  it('may log in and nothing more, and owns nothing', async () => {
    const [role] = (await app.query(
      `SELECT rolcanlogin, rolsuper, rolcreatedb, rolcreaterole, rolreplication, rolbypassrls,
              (SELECT count(*)::int FROM pg_shdepend WHERE refobjid = r.oid AND refclassid = 'pg_authid'::regclass AND deptype = 'o') AS owned
       FROM pg_roles r WHERE rolname = current_user`,
    )) as unknown[];
    expect(role).toEqual({ rolcanlogin: true, rolsuper: false, rolcreatedb: false, rolcreaterole: false, rolreplication: false, rolbypassrls: false, owned: 0 });
  });

  it('has only the declared rights', async () => {
    expect(await mayDo('outbox_events', 'INSERT')).toBe(true);
    for (const right of ['UPDATE', 'DELETE', 'TRUNCATE', 'REFERENCES', 'TRIGGER']) expect([right, await mayDo('outbox_events', right)]).toEqual([right, false]);
    await expect(app.query('SELECT * FROM setting_changes')).rejects.toThrow('permission denied');
    await expect(app.query('SELECT * FROM migrations')).rejects.toThrow('permission denied');
    await expect(app.query('CREATE TABLE own_table (id int)')).rejects.toThrow('permission denied');
    await expect(app.query('ALTER TABLE outbox_events DISABLE ROW LEVEL SECURITY')).rejects.toThrow('must be owner');
    await expect(app.query('DROP POLICY tenant_wall ON outbox_events')).rejects.toThrow('must be owner');
  });

  it('cannot switch the row rules off for itself', async () => {
    await expect(
      app.transaction(async (manager) => {
        await manager.query('SET LOCAL row_security = off');
        await manager.query('SELECT * FROM outbox_events');
      }),
    ).rejects.toThrow('would be affected by row-level security policy');
  });
});

describe('a database that exists already', () => {
  it('gets the user, the wall and the rights, and nothing changes the second time', async () => {
    // As 2.0.0 left it: tables without rules, and no user but the owner.
    for (const table of ['outbox_events', 'setting_values', 'setting_changes']) {
      for (const rule of ['tenant_wall', 'relay_reads', 'relay_locks']) await owner.query(`DROP POLICY IF EXISTS ${rule} ON ${table}`);
      await owner.query(`ALTER TABLE ${table} NO FORCE ROW LEVEL SECURITY, DISABLE ROW LEVEL SECURITY`);
    }
    await setUpApplicationRole(owner, SPARE, MODULES);
    const first = await policies();
    expect(first).toHaveLength(5);

    const spare = await openForApplication(createDataSource(addressOf(SPARE), ...MODULES));
    try {
      await as(() => addToOutbox(spare.manager, 'test', {}));
      expect(await as(() => tenantRows(spare.manager, OutboxEvent).find({}, 9), OTHER)).toEqual([]);
      expect(await as(() => tenantRows(spare.manager, OutboxEvent).find({}, 9))).toHaveLength(1);
    } finally {
      await spare.destroy();
    }
    await setUpApplicationRole(owner, SPARE, MODULES);
    expect(await policies()).toEqual(first);
  });

  it('gets a new password, and the old one ends', async () => {
    await setUpApplicationRole(owner, SPARE, MODULES);
    await setUpApplicationRole(owner, { ...SPARE, password: 'second' }, MODULES);
    await expect(openForApplication(createDataSource(addressOf(SPARE), ...MODULES))).rejects.toThrow('password authentication failed');
    await (await openForApplication(createDataSource(addressOf({ ...SPARE, password: 'second' }), ...MODULES))).destroy();
  });

  it('loses a right that nobody declares, and gets back a rule that somebody changed', async () => {
    const { user } = testApplicationRole();
    await owner.query(`GRANT DELETE, TRUNCATE ON outbox_events TO ${user}`);
    await owner.query('ALTER POLICY tenant_wall ON outbox_events USING (true)');
    await setUpApplicationRole(owner, testApplicationRole(), MODULES);
    expect([await mayDo('outbox_events', 'DELETE'), await mayDo('outbox_events', 'TRUNCATE')]).toEqual([false, false]);
    await as(() => addToOutbox(app.manager, 'test', {}), OTHER);
    expect(await as(() => inTenant(app.manager, (m) => m.query('SELECT 1 FROM outbox_events')))).toEqual([]);
  });

  it('is served by an owner that is no superuser, whom the rules bind too', async () => {
    const source = await ownerWithoutSuperuser();
    try {
      await as(() => addToOutbox(app.manager, 'test', {}));
      await setUpApplicationRole(source, SPARE, MODULES);
      await setUpApplicationRole(source, SPARE, MODULES);
      // A migration that changes rows is stopped and does not pass as a change of nothing.
      await expect(source.query("UPDATE outbox_events SET topic = 'x'")).rejects.toThrow('would be affected by row-level security policy');
      await as(() => addToOutbox(source.manager, 'test', {}));
      expect(await as(() => tenantRows(source.manager, OutboxEvent).find({}, 9))).toHaveLength(2);
      await expect(openForApplication(createDataSource(addressOf(SPARE_OWNER), ...MODULES))).rejects.toThrow('not bound by the row rules');
    } finally {
      await source.destroy();
    }
  });

  it.each([
    ['everybody may read', 'pg_stat_statements'],
    ['the owner may not even read', 'pg_buffercache'],
  ])('may have an extension with views that %s, and an own view open to everybody still stops', async (_, extension) => {
    const source = await ownerWithoutSuperuser();
    try {
      await owner.query(`CREATE EXTENSION ${extension}`);
      await setUpApplicationRole(source, SPARE, MODULES);
      await (await openForApplication(createDataSource(addressOf(SPARE), ...MODULES))).destroy();

      await owner.query(`CREATE VIEW all_events AS SELECT * FROM outbox_events; ALTER VIEW all_events OWNER TO ${SPARE_OWNER.user}`);
      await source.query('GRANT SELECT ON all_events TO PUBLIC');
      await expect(setUpApplicationRole(source, SPARE, MODULES)).rejects.toThrow('no module declares: SELECT on all_events.');
    } finally {
      await source.destroy();
      await owner.query(`DROP VIEW IF EXISTS all_events; DROP EXTENSION IF EXISTS ${extension}`);
    }
  });
});

describe('what is refused', () => {
  it.each([
    ['is a superuser', 'SUPERUSER'],
    ['may bypass row rules', 'BYPASSRLS'],
    ['may create roles', 'CREATEROLE'],
    ['may create databases', 'CREATEDB'],
    ['may replicate', 'REPLICATION'],
    ['is a member of another role', 'IN ROLE pg_read_all_data'],
  ])('a user that %s', async (fault, attribute) => {
    await owner.query(`CREATE ROLE ${SPARE.user} ${attribute}`);
    await expect(setUpApplicationRole(owner, SPARE, MODULES)).rejects.toThrow(fault);
  });

  it('a user that owns a table, and the owner itself', async () => {
    await owner.query(`CREATE ROLE ${SPARE.user}`);
    await owner.query(`CREATE TABLE owned_table (id int); ALTER TABLE owned_table OWNER TO ${SPARE.user}`);
    try {
      await expect(setUpApplicationRole(owner, SPARE, MODULES)).rejects.toThrow('owns something');
    } finally {
      await owner.query('DROP TABLE owned_table');
    }
    const [me] = (await owner.query('SELECT current_user::text AS name')) as { name: string }[];
    await expect(setUpApplicationRole(owner, { user: me?.name ?? '', password: 'x' }, MODULES)).rejects.toThrow('is the owner of the tables');
  });

  it('a row rule that no module declares, and rights on something that is not a table', async () => {
    await owner.query('CREATE POLICY left_open ON outbox_events USING (true)');
    try {
      await expect(setUpApplicationRole(owner, testApplicationRole(), MODULES)).rejects.toThrow('left_open');
    } finally {
      await owner.query('DROP POLICY left_open ON outbox_events');
    }
    const more = (parts: Partial<DatabaseParts>): DatabaseParts[] => [...MODULES, { entities: [], migrations: [], rights: {}, ...parts }];
    await owner.query('CREATE VIEW all_events AS SELECT * FROM outbox_events');
    try {
      await expect(setUpApplicationRole(owner, testApplicationRole(), more({ rights: { all_events: ['SELECT'] } }))).rejects.toThrow('not a table');
    } finally {
      await owner.query('DROP VIEW all_events');
    }
    const stray = { table: 'migrations', name: 'stray', command: 'SELECT', using: 'true' } as const;
    await expect(setUpApplicationRole(owner, testApplicationRole(), more({ rowRules: [stray] }))).rejects.toThrow('stray');
  });

  const PLACES = [
    ['of the user', () => `ROLE ${SPARE.user}`],
    ['of the user in this database', (database: string) => `ROLE ${SPARE.user} IN DATABASE ${database}`],
    ['of the database', (database: string) => `DATABASE ${database}`],
  ] as const;
  const start = async () => (await openForApplication(createDataSource(addressOf(SPARE), ...MODULES))).destroy();

  it.each(
    PLACES.flatMap(([title, place]) => [
      [title, place, 'app.tenant_id', OTHER] as const,
      [title, place, 'app.outbox_relay', 'on'] as const,
    ]),
  )('a stored value %s that opens the wall from the start: $2', async (_, place, name, value) => {
    await setUpApplicationRole(owner, SPARE, MODULES);
    const target = place(new URL(url).pathname.slice(1));
    await owner.query(`ALTER ${target} SET ${name} = '${value}'`);
    try {
      await expect(setUpApplicationRole(owner, SPARE, MODULES)).rejects.toThrow(`ALTER ${target} RESET ${name}`);
      await expect(start()).rejects.toThrow(`ALTER ${target} RESET ${name}`);
    } finally {
      await owner.query(`ALTER ${target} RESET ${name}`);
    }
    await setUpApplicationRole(owner, SPARE, MODULES);
    await start();
  });

  it.each(PLACES)('no stored value %s that no row rule reads, until a rule reads it', async (_, place) => {
    await setUpApplicationRole(owner, SPARE, MODULES);
    const target = place(new URL(url).pathname.slice(1));
    await owner.query(`ALTER ${target} SET app.settings.region = 'eu'`);
    try {
      await setUpApplicationRole(owner, SPARE, MODULES);
      await start();
      const using = "(current_setting('app.settings.region'::text, true) = 'eu'::text)";
      const later: DatabaseParts = { entities: [], migrations: [], rights: {}, rowRules: [{ table: 'outbox_events', name: 'later_rule', command: 'SELECT', using }] };
      await expect(setUpApplicationRole(owner, SPARE, [...MODULES, later])).rejects.toThrow(`ALTER ${target} RESET app.settings.region`);
    } finally {
      await owner.query(`ALTER ${target} RESET app.settings.region`);
    }
  });

  it('a connection that brings the way of the relay with it', async () => {
    const source = new DataSource({ type: 'postgres', url: applicationUrl(url), extra: { options: '-c app.outbox_relay=on' } });
    await expect(openForApplication(source)).rejects.toThrow('app.outbox_relay already');
  });

  it.each([
    ['a view', 'SELECT ON all_events', 'SELECT on all_events'],
    ['one column of a view', 'SELECT (topic) ON all_events', 'SELECT (topic) on all_events'],
    ['more of a table than declared', 'DELETE ON outbox_events', 'DELETE on outbox_events'],
    ['more columns than declared', 'UPDATE (topic) ON outbox_events', 'UPDATE (topic) on outbox_events'],
  ])('%s that is open to everybody', async (_, grant, named) => {
    await owner.query('CREATE VIEW all_events AS SELECT * FROM outbox_events');
    await owner.query(`GRANT ${grant} TO PUBLIC`);
    try {
      await expect(setUpApplicationRole(owner, testApplicationRole(), MODULES)).rejects.toThrow(`no module declares: ${named}.`);
      await owner.query(`REVOKE ${grant} FROM PUBLIC, ${testApplicationRole().user}`);
      await setUpApplicationRole(owner, testApplicationRole(), MODULES);
    } finally {
      await owner.query(`REVOKE ${grant} FROM PUBLIC`);
      await owner.query('DROP VIEW all_events');
    }
  });

  it('a program that starts as the owner', async () => {
    await expect(openForApplication(createDataSource(url, ...MODULES))).rejects.toThrow('not bound by the row rules');
  });
});

describe('the relay', () => {
  const looking = <Result>(work: (manager: EntityManager) => Promise<Result>) =>
    app.transaction(async (manager) => {
      await manager.query("SELECT set_config('app.outbox_relay', 'on', true)");
      return work(manager);
    });
  const waiting = async () => ((await owner.query('SELECT count(*)::int AS n FROM outbox_events WHERE published_at IS NULL')) as { n: number }[])[0]?.n;

  beforeEach(async () => {
    await as(() => addToOutbox(app.manager, 'test', {}));
    await as(() => addToOutbox(app.manager, 'test', {}), OTHER);
  });

  it('publishes the events of every tenant, each in the context of its own', async () => {
    const seen: string[] = [];
    expect(await relayOutbox(app, async (event) => void seen.push(event.tenantId))).toBe(2);
    expect(seen.sort()).toEqual([MINE, OTHER]);
    expect(await waiting()).toBe(0);
  });

  it('sees waiting events only, and nothing when it is not looking', async () => {
    await owner.query('UPDATE outbox_events SET published_at = now() WHERE tenant_id = $1', [OTHER]);
    const tenants = (manager: EntityManager | DataSource) => manager.query('SELECT tenant_id FROM outbox_events') as Promise<unknown[]>;
    expect(await looking(tenants)).toEqual([{ tenant_id: MINE }]);
    expect(await tenants(app)).toEqual([]);
  });

  it('closes its way through the wall before it handles the first event', async () => {
    let relay: EntityManager | undefined;
    const watched = {
      transaction: (work: (manager: EntityManager) => Promise<number>) => app.transaction((manager) => work((relay = manager))),
    } as unknown as DataSource;
    const seen: unknown[] = [];
    // Asked while the event is handled, on the connection of the relay itself.
    const look = async () => void seen.push(await relay?.query("SELECT current_setting('app.outbox_relay') AS looks, count(*)::int AS events FROM outbox_events"));
    expect(await relayOutbox(watched, look)).toBe(2);
    expect(seen).toEqual([[{ looks: 'off', events: 0 }], [{ looks: 'off', events: 0 }]]);
  });

  it('changes nothing while it looks, and never the event of another tenant', async () => {
    await expect(looking((m) => m.query('UPDATE outbox_events SET published_at = now()'))).rejects.toThrow('violates row-level security policy');
    await as(() => inTenant(app.manager, (m) => m.query('UPDATE outbox_events SET published_at = now() WHERE tenant_id = $1', [OTHER])));
    expect(await waiting()).toBe(2);
  });
});

describe('work for one tenant', () => {
  it('leaves no tenant on a connection of the pool', async () => {
    const one = await openTestApplication(url, ...MODULES);
    try {
      await as(() => tenantRows(one.manager, OutboxEvent).find({}, 9));
      const left = (await one.query("SELECT NULLIF(current_setting('app.tenant_id', true), '') AS tenant")) as unknown[];
      expect(left).toEqual([{ tenant: null }]);
    } finally {
      await one.destroy();
    }
  });

  it('does not lock a row outside a transaction, where the lock would end at once', async () => {
    const id = randomUUIDv7();
    await expect(as(() => tenantRows(app.manager, OutboxEvent).one({ id }, true))).rejects.toThrow('transaction');
    expect(await as(() => app.transaction((manager) => tenantRows(manager, OutboxEvent).one({ id }, true)))).toBeNull();
  });
});
