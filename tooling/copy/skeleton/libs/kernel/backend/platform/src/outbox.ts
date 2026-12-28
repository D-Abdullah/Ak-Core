/**
 * Outbox: an event is written in the same transaction as the change that caused it, and published to the
 * queue later. So no event is lost and none is published for a change that was rolled back.
 * Publishing can repeat; whoever consumes an event must cope with that.
 */
import { randomUUIDv7 } from 'node:crypto';
import { Column, Entity, IsNull, PrimaryColumn } from 'typeorm';
import type { DataSource, EntityManager, MigrationInterface, QueryRunner } from 'typeorm';
import type { TenantId } from '@app/contracts-platform';
import { currentContext, runInContext } from './context.js';
import { inTenant } from './database.js';
import type { DatabaseParts } from './database.js';
import { log } from './log.js';

/** Events published in one pass. */
const BATCH = 50;

/** One event that waits for the queue or is on it. */
@Entity('outbox_events')
export class OutboxEvent {
  /** Also the ID of the job, so that a repeated publish does not add a second job. */
  @PrimaryColumn('uuid')
  id!: string;

  /** Tenant of the change that wrote the event; the job runs for it. */
  @Column('uuid', { name: 'tenant_id' })
  tenantId!: TenantId;

  /** Trace of the work that wrote the event. */
  @Column('char', { name: 'trace_id', length: 32 })
  traceId!: string;

  /** Name of the event, such as `ping.requested`. */
  @Column('text')
  topic!: string;

  /** Data of the event: IDs, not copies of records. */
  @Column('jsonb')
  payload!: object;

  /** Each relay takes the oldest first. */
  @Column('timestamptz', { name: 'created_at', default: () => 'now()' })
  createdAt!: Date;

  /** Null until the event is on the queue. */
  @Column('timestamptz', { name: 'published_at', nullable: true })
  publishedAt!: Date | null;
}

class CreateOutbox1798156800000 implements MigrationInterface {
  async up(runner: QueryRunner): Promise<void> {
    // The tenant of a single-tenant install, written out: a migration must not change with the code.
    await runner.query(`
      CREATE TABLE outbox_events (
        id uuid PRIMARY KEY,
        tenant_id uuid NOT NULL DEFAULT '01900000-0000-7000-8000-000000000001',
        trace_id char(32) NOT NULL,
        topic text NOT NULL,
        payload jsonb NOT NULL,
        created_at timestamptz NOT NULL DEFAULT now(),
        published_at timestamptz
      )`);
    await runner.query('CREATE INDEX outbox_events_unpublished ON outbox_events (created_at) WHERE published_at IS NULL');
  }

  // Undoing drops events that are not published yet: publish them first where they matter.
  async down(runner: QueryRunner): Promise<void> {
    await runner.query('DROP TABLE outbox_events');
  }
}

// True only while the relay looks for work, see `relayOutbox`.
const RELAY_LOOKS = "((published_at IS NULL) AND (current_setting('app.outbox_relay'::text, true) = 'on'::text))";

/** What the outbox brings to the database. */
export const outboxDatabase: DatabaseParts = {
  entities: [OutboxEvent],
  migrations: [CreateOutbox1798156800000],
  rights: { outbox_events: ['SELECT', 'INSERT', 'UPDATE (published_at)'] },
  // The relay finds the waiting events of all tenants and locks them. PostgreSQL asks for a rule for changes
  // before it locks a row; this one lets nothing be changed.
  rowRules: [
    { table: 'outbox_events', name: 'relay_reads', command: 'SELECT', using: RELAY_LOOKS },
    { table: 'outbox_events', name: 'relay_locks', command: 'UPDATE', using: RELAY_LOOKS, check: 'false' },
  ],
};

/** Writes an event for the current tenant and trace. Call it with the manager of the running transaction. */
export async function addToOutbox(manager: EntityManager, topic: string, payload: object): Promise<void> {
  const { tenantId, traceId } = currentContext();
  const id = randomUUIDv7();
  await inTenant(manager, (running) => running.insert(OutboxEvent, { id, tenantId, traceId, topic, payload }));
  // Written before the commit on purpose: `trace` then shows an event that was added and never published.
  log.info({ topic, eventId: id }, 'outbox.added');
}

/** Where the relay puts an event. */
export type Publish = (event: OutboxEvent) => Promise<void>;

/**
 * Publishes waiting events, oldest first, and returns how many. This is the one read across all tenants, and
 * the database allows it for waiting events only: each event is then handled in the context of its own tenant.
 */
export async function relayOutbox(dataSource: DataSource, publish: Publish): Promise<number> {
  return dataSource.transaction(async (manager) => {
    await manager.query("SELECT set_config('app.outbox_relay', 'on', true)");
    // SKIP LOCKED lets several workers relay at once without publishing the same rows.
    const events = await manager.find(OutboxEvent, {
      where: { publishedAt: IsNull() },
      order: { createdAt: 'ASC' },
      take: BATCH,
      lock: { mode: 'pessimistic_write', onLocked: 'skip_locked' },
    });
    await manager.query("SELECT set_config('app.outbox_relay', 'off', true)");
    for (const event of events) {
      await runInContext(event, async () => {
        await publish(event);
        await inTenant(manager, (running) => running.update(OutboxEvent, { id: event.id }, { publishedAt: new Date() }));
        log.info({ topic: event.topic, eventId: event.id }, 'outbox.published');
      });
    }
    return events.length;
  });
}
