/**
 * The table of this module and its migration. Only this module reads or writes it.
 */
import { Column, Entity, PrimaryColumn } from 'typeorm';
import type { MigrationInterface, QueryRunner } from 'typeorm';
import type { TenantId } from '@app/contracts-platform';
import type { Ping, PingId } from '@app/contracts-ping';
import type { DatabaseParts } from '@app/platform';

@Entity('pings')
export class PingRow {
  @PrimaryColumn('uuid')
  id!: PingId;

  @Column('uuid', { name: 'tenant_id' })
  tenantId!: TenantId;

  /** Text that the person typed. It can hold personal data, so it is never logged. */
  @Column('text')
  label!: string;

  /** `pending` until the worker has run. */
  @Column('text')
  status!: Ping['status'];

  /** Trace of the request that created the row. */
  @Column('char', { name: 'trace_id', length: 32 })
  traceId!: string;

  @Column('timestamptz', { name: 'created_at' })
  createdAt!: Date;

  @Column('timestamptz', { name: 'processed_at', nullable: true })
  processedAt!: Date | null;
}

class CreatePings1798156800001 implements MigrationInterface {
  async up(runner: QueryRunner): Promise<void> {
    // The tenant of a single-tenant install, written out: a migration must not change with the code.
    await runner.query(`
      CREATE TABLE pings (
        id uuid PRIMARY KEY,
        tenant_id uuid NOT NULL DEFAULT '01900000-0000-7000-8000-000000000001',
        label text NOT NULL CHECK (char_length(label) BETWEEN 1 AND 80),
        status text NOT NULL CHECK (status IN ('pending', 'done', 'failed')),
        trace_id char(32) NOT NULL,
        created_at timestamptz NOT NULL DEFAULT now(),
        processed_at timestamptz
      )`);
    // Every query starts with the tenant, so the index does too.
    await runner.query('CREATE INDEX pings_tenant_newest ON pings (tenant_id, created_at DESC)');
  }

  async down(runner: QueryRunner): Promise<void> {
    await runner.query('DROP TABLE pings');
  }
}

export const pingDatabase: DatabaseParts = { entities: [PingRow], migrations: [CreatePings1798156800001] };
