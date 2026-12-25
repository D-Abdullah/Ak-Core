/**
 * The database connection and the one way to touch a table that belongs to tenants. It owns no table and
 * no business rule. Row-level security for many tenants is not set up; it would be added here.
 */
import { DataSource } from 'typeorm';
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

/** A connection that is not open yet. The schema changes only through migrations. */
export function createDataSource(url: string, ...modules: DatabaseParts[]): DataSource {
  return new DataSource({
    type: 'postgres',
    url,
    entities: modules.flatMap((module) => module.entities),
    migrations: modules.flatMap((module) => module.migrations),
    synchronize: false,
    connectTimeoutMS: TIMEOUT_MS,
    extra: { statement_timeout: TIMEOUT_MS, max: 10 },
  });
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
    find: (order: FindOptionsOrder<Row>, take: number) => repository.find({ where: own(), order, take }),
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
