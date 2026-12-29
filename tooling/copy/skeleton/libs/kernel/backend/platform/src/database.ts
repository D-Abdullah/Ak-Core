/**
 * The database connection and the one way to touch a table that belongs to tenants. It owns no table and
 * no business rule. The database itself keeps the tenants apart too: app-role.ts sets up its rules, and
 * `inTenant` here tells it for which tenant the work is.
 */
import { DataSource, PessimisticLockTransactionRequiredError, QueryFailedError, Raw } from 'typeorm';
import type { EntityManager, FindOptionsOrder, FindOptionsWhere, MigrationInterface, ObjectLiteral, Repository } from 'typeorm';
import type { TenantId } from '@app/contracts-platform';
import { currentContext } from './context.js';

/** Longest wait to connect and longest run of one statement. Nothing waits without an end. */
const TIMEOUT_MS = 5000;

/** What the application may do with a table. There is no right to empty one, and none to change a schema. */
export type Right = 'SELECT' | 'INSERT' | 'UPDATE' | 'DELETE' | `UPDATE (${string})`;

/** One more way to the rows of a tenant table, beside the rule that every such table gets (app-role.ts). */
export interface RowRule {
  table: string;
  name: string;
  command: 'SELECT' | 'UPDATE';
  /** Which rows can be reached. */
  using: string;
  /** How a changed row may look; `false` lets nothing be written this way. */
  check?: string;
}

/** What a module brings to the database. */
export interface DatabaseParts {
  entities: (new () => object)[];
  migrations: (new () => MigrationInterface)[];
  /**
   * The tables that the application uses, each with only the rights that it needs. For the key use an identity
   * column or a UUID; a `serial` column needs a right on its sequence, which cannot be declared.
   */
  rights: Record<string, readonly Right[]>;
  /** Only for work that has to see several tenants; each one is a hole in the wall, so keep it small. */
  rowRules?: readonly RowRule[];
}

/** A connection of a running program, not open yet. The schema changes only through migrations. */
export const createDataSource = (url: string, ...modules: DatabaseParts[]) => connection(url, modules, { statement_timeout: TIMEOUT_MS, max: 10 });

/**
 * A connection for migrations only. A statement may run as long as it needs, because building an index on a
 * large table takes minutes; it still gives up when it waits too long for a lock, so that it does not hold
 * up the programs that are running. It connects as the owner of the tables. Where that is not a superuser,
 * the row rules bind it too: `row_security=off` turns a change of data that they would hide into an error
 * instead of a change of nothing.
 */
export const createMigrationSource = (url: string, ...modules: DatabaseParts[]) =>
  connection(url, modules, { lock_timeout: TIMEOUT_MS, max: 1, options: '-c row_security=off' });

function connection(url: string, modules: DatabaseParts[], extra: Record<string, number | string>): DataSource {
  return new DataSource({
    type: 'postgres',
    url,
    entities: modules.flatMap((module) => module.entities),
    migrations: modules.flatMap((module) => module.migrations),
    // Each migration has its own transaction. One that must run without (CREATE INDEX CONCURRENTLY) says
    // `transaction = false`, which TypeORM refuses when all of them share one.
    migrationsTransactionMode: 'each',
    synchronize: false,
    connectTimeoutMS: TIMEOUT_MS,
    extra,
  });
}

// Times are compared by the clock of the database: the clocks of two servers differ.
/** A time that has passed. */
export const ended = () => Raw((column) => `${column} <= now()`);
/** A time that has not come yet. */
export const stillRunning = () => Raw((column) => `${column} > now()`);
/** The value of a time column this many seconds from now. */
export const secondsFromNow = (seconds: number) => {
  if (!Number.isSafeInteger(seconds)) throw new Error('A whole number of seconds');
  return (() => `now() + make_interval(secs => ${seconds})`) as unknown as Date;
};

/** The name of the database rule that refused a statement, or nothing for any other error. */
export function violatedConstraint(error: unknown): string | undefined {
  if (!(error instanceof QueryFailedError)) return undefined;
  const { code, constraint } = error.driverError as { code?: string; constraint?: string };
  // 23: a rule of the schema (unique, check, foreign key).
  return code?.startsWith('23') ? constraint : undefined;
}

/** A row that belongs to one tenant. */
export interface TenantOwned {
  tenantId: TenantId;
}

const inTransaction = (manager: EntityManager): boolean => manager.queryRunner?.isTransactionActive === true;

// Row rules on, because the connection for migrations has them off and then refuses to read past them.
// MATERIALIZED makes PostgreSQL read the earlier values before it sets the new ones.
const ENTER_TENANT = `
  WITH before AS MATERIALIZED (SELECT coalesce(current_setting('app.tenant_id', true), '') AS tenant, current_setting('row_security') AS rules)
  SELECT tenant, rules, set_config('app.tenant_id', $1, true), set_config('row_security', 'on', true) FROM before`;

/**
 * Runs the work for one tenant, in the running transaction or in one of its own. The tenant is set for the
 * transaction only, so the next request on the same connection of the pool does not inherit it. In a running
 * transaction the earlier tenant comes back when the work has ended. Calls on one transaction must therefore
 * wait for each other: two at the same time would change the tenant under each other.
 */
async function asTenant<Result>(manager: EntityManager, tenantId: TenantId, work: (manager: EntityManager) => Promise<Result>): Promise<Result> {
  if (!inTransaction(manager)) {
    return manager.transaction(async (running) => {
      await running.query(ENTER_TENANT, [tenantId]);
      return work(running);
    });
  }

  const [before] = await manager.query<{ tenant: string; rules: string }[]>(ENTER_TENANT, [tenantId]);
  const putBack = () =>
    manager.query("SELECT set_config('app.tenant_id', $1, true), set_config('row_security', $2, true)", [before?.tenant, before?.rules]);

  let result: Result;
  try {
    result = await work(manager);
  } catch (error) {
    // After a refused statement this one is refused too. Only a rollback can follow then, and it puts the
    // earlier values back by itself, also when it goes back to a savepoint. The first error is the one to tell.
    await putBack().catch(() => undefined);
    throw error;
  }
  await putBack();
  return result;
}

/**
 * Runs SQL for the current tenant: without this, the database shows the application no row of a tenant and
 * takes none. It throws outside a work context. Module code uses `tenantRows`, which does this by itself.
 */
export async function inTenant<Result>(manager: EntityManager, work: (manager: EntityManager) => Promise<Result>): Promise<Result> {
  return asTenant(manager, currentContext().tenantId, work);
}

/**
 * Reads and writes the rows of the current tenant only. It throws outside a work context. Module code uses
 * this instead of the repository: in libs/domain, lint refuses the direct ways to the database
 * (tooling/eslint/tenant-rows.mjs). What lint cannot see, the row rules of the database refuse.
 */
export function tenantRows<Row extends TenantOwned & ObjectLiteral>(manager: EntityManager, entity: new () => Row) {
  const { tenantId } = currentContext();
  // The tenant comes last so that a caller cannot replace it.
  const own = (where: FindOptionsWhere<Row> = {}): FindOptionsWhere<Row> => ({ ...where, tenantId });
  const rows = <Result>(work: (repository: Repository<Row>) => Promise<Result>) =>
    asTenant(manager, tenantId, (running) => work(running.getRepository(entity)));

  return {
    find: (order: FindOptionsOrder<Row>, take: number, where?: FindOptionsWhere<Row>): Promise<Row[]> =>
      rows((repository) => repository.find({ where: own(where), order, take })),
    /**
     * The one row that matches, or nothing. `lock` holds it until the transaction ends, so that two
     * requests cannot both decide from the same state.
     */
    one: async (where: FindOptionsWhere<Row>, lock = false): Promise<Row | null> => {
      // In a transaction of its own the lock would be gone again before the caller decides anything.
      if (lock && !inTransaction(manager)) throw new PessimisticLockTransactionRequiredError();
      return rows((repository) => repository.findOne({ where: own(where), ...(lock && { lock: { mode: 'pessimistic_write' } }) }));
    },
    insert: async (row: Omit<Row, 'tenantId'>): Promise<void> => {
      await rows((repository) => repository.insert({ ...row, tenantId } as Row));
    },
    /** Changes the rows that match and says how many there were. */
    update: async (where: FindOptionsWhere<Row>, change: Partial<Omit<Row, 'tenantId'>>): Promise<number> => {
      // The tenant last here too: a change that carries another tenant must not move the row.
      const result = await rows((repository) => repository.update(own(where), { ...change, tenantId } as Row));
      return result.affected ?? 0;
    },
  };
}
