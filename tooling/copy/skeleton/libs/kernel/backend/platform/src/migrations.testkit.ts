/**
 * Migrations that only the test of migrations runs. They stand apart from it because the migration guard
 * wants a file with a migration to declare and do nothing else.
 */
import type { MigrationInterface, QueryRunner } from 'typeorm';
import type { DatabaseParts } from './database.js';

class BuildIndex1700000000001 implements MigrationInterface {
  transaction = false as const;

  async up(runner: QueryRunner): Promise<void> {
    await runner.query('CREATE UNIQUE INDEX CONCURRENTLY parcels_code ON parcels (slowly(code))');
  }

  async down(runner: QueryRunner): Promise<void> {
    await runner.query('DROP INDEX parcels_code');
  }
}

class BuildPlain1700000000002 implements MigrationInterface {
  transaction = false as const;

  async up(runner: QueryRunner): Promise<void> {
    await runner.query('CREATE UNIQUE INDEX CONCURRENTLY parcels_code_key ON parcels (code)');
  }

  async down(runner: QueryRunner): Promise<void> {
    await runner.query('ALTER TABLE parcels DROP CONSTRAINT parcels_code_key');
  }
}

class UseIndex1700000000003 implements MigrationInterface {
  async up(runner: QueryRunner): Promise<void> {
    await runner.query('ALTER TABLE parcels ADD CONSTRAINT parcels_code_key UNIQUE USING INDEX parcels_code_key');
  }

  async down(runner: QueryRunner): Promise<void> {
    await runner.query('ALTER TABLE parcels DROP CONSTRAINT parcels_code_key');
  }
}

class FailHalfway1700000000004 implements MigrationInterface {
  async up(runner: QueryRunner): Promise<void> {
    await runner.query('CREATE TABLE half (id int)');
    await runner.query("INSERT INTO parcels (code) VALUES ('a')");
  }

  async down(runner: QueryRunner): Promise<void> {
    await runner.query('DROP TABLE half');
  }
}

/** An index that takes longer than a running program lets a statement run. */
export const slowIndex: DatabaseParts = { entities: [], migrations: [BuildIndex1700000000001], rights: {} };
/** A unique rule on a filled table: the index first, the rule in the next migration. */
export const twoSteps: DatabaseParts = { entities: [], migrations: [BuildPlain1700000000002, UseIndex1700000000003], rights: {} };
/** A migration that fails after it has made a table. */
export const failing: DatabaseParts = { entities: [], migrations: [FailHalfway1700000000004], rights: {} };
