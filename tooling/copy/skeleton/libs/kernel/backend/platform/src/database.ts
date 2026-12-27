/**
 * The database connection and the one way to touch a table that belongs to tenants. It owns no table and
 * no business rule. Row-level security for many tenants is not set up; it would be added here.
 */
import { DataSource, QueryFailedError, Raw } from 'typeorm';
import type { EntityManager, FindOptionsOrder, FindOptionsWhere, MigrationInterface, ObjectLiteral } from 'typeorm';
import type { TenantId } from '@app/contracts-platform';
import { currentContext } from './context.js';

/** Longest wait to connect and longest run of one statement. Nothing waits without an end. */
const TIMEOUT_MS = 5000;

/** Entities and migrations that a module brings. */
export interface DatabaseParts {
  entities: (new () => object)[];
  migrations: (new () => MigrationInterface)[];
}

/** A connection of a running program, not open yet. The schema changes only through migrations. */
export const createDataSource = (url: string, ...modules: DatabaseParts[]) => connection(url, modules, { statement_timeout: TIMEOUT_MS, max: 10 });

/**
 * A connection for migrations only. A statement may run as long as it needs, because building an index on a
 * large table takes minutes; it still gives up when it waits too long for a lock, so that it does not hold
 * up the programs that are running.
 */
export const createMigrationSource = (url: string, ...modules: DatabaseParts[]) => connection(url, modules, { lock_timeout: TIMEOUT_MS, max: 1 });

function connection(url: string, modules: DatabaseParts[], extra: Record<string, number>): DataSource {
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

/**
 * Reads and writes the rows of the current tenant only. It throws outside a work context. Module code uses
 * this instead of the repository: in libs/domain, lint refuses the direct ways to the database
 * (tooling/eslint/tenant-rows.mjs). Lint cannot see through `any`, and it does not look outside libs/domain;
 * only row-level security would.
 */
export function tenantRows<Row extends TenantOwned & ObjectLiteral>(manager: EntityManager, entity: new () => Row) {
  const { tenantId } = currentContext();
  // The tenant comes last so that a caller cannot replace it.
  const own = (where: FindOptionsWhere<Row> = {}): FindOptionsWhere<Row> => ({ ...where, tenantId });
  const repository = manager.getRepository(entity);

  return {
    find: (order: FindOptionsOrder<Row>, take: number, where?: FindOptionsWhere<Row>) => repository.find({ where: own(where), order, take }),
    /**
     * The one row that matches, or nothing. `lock` holds it until the transaction ends, so that two
     * requests cannot both decide from the same state.
     */
    one: (where: FindOptionsWhere<Row>, lock = false): Promise<Row | null> =>
      repository.findOne({ where: own(where), ...(lock && { lock: { mode: 'pessimistic_write' } }) }),
    insert: async (row: Omit<Row, 'tenantId'>): Promise<void> => {
      await repository.insert({ ...row, tenantId } as Row);
    },
    /** Changes the rows that match and says how many there were. */
    update: async (where: FindOptionsWhere<Row>, change: Partial<Omit<Row, 'tenantId'>>): Promise<number> => {
      // The tenant last here too: a change that carries another tenant must not move the row.
      const result = await repository.update(own(where), { ...change, tenantId } as Row);
      return result.affected ?? 0;
    },
  };
}
