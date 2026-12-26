/**
 * The rules of a ping: create one and ask for its processing, list the latest, finish it.
 * It knows nothing about HTTP or the queue.
 */
import { randomUUIDv7 } from 'node:crypto';
import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { PING_REQUESTED, pingIdSchema } from '@app/contracts-ping';
import type { CreatePing, Ping, PingId } from '@app/contracts-ping';
import { addToOutbox, currentContext, log, tenantRows } from '@app/platform';
import { PingRow } from './ping.entity.js';

/** Pings returned by the list. */
const LIST_SIZE = 10;

/** The rules of a ping, for the API and the worker. */
@Injectable()
export class PingService {
  constructor(private readonly dataSource: DataSource) {}

  /** Saves the ping and its event in one transaction, so that neither exists without the other. */
  async create(input: CreatePing): Promise<Ping> {
    const row: Omit<PingRow, 'tenantId'> = {
      id: pingIdSchema.parse(randomUUIDv7()),
      label: input.label,
      status: 'pending',
      traceId: currentContext().traceId,
      createdAt: new Date(),
      processedAt: null,
    };
    await this.dataSource.transaction(async (manager) => {
      await tenantRows(manager, PingRow).insert(row);
      await addToOutbox(manager, PING_REQUESTED, { pingId: row.id });
    });
    log.info({ businessId: row.id }, 'ping.created');
    return toPing(row);
  }

  /** The newest pings of the current tenant. */
  async list(): Promise<Ping[]> {
    const rows = await tenantRows(this.dataSource.manager, PingRow).find({ createdAt: 'DESC', id: 'DESC' }, LIST_SIZE);
    return rows.map(toPing);
  }

  /** Marks a waiting ping as done. A second delivery of the same event changes nothing. */
  async complete(id: PingId): Promise<void> {
    await this.finish(id, 'done');
  }

  /** Marks a waiting ping as failed, after the last attempt. */
  async fail(id: PingId): Promise<void> {
    await this.finish(id, 'failed');
  }

  private async finish(id: PingId, status: 'done' | 'failed'): Promise<void> {
    const changed = await tenantRows(this.dataSource.manager, PingRow).update(
      { id, status: 'pending' },
      { status, processedAt: new Date() },
    );
    // Nothing changes when the ping is finished already, or belongs to another tenant.
    log.info({ businessId: id, outcome: status }, changed ? 'ping.finished' : 'ping.skipped');
  }
}

/** The row as the API shows it: without the tenant. */
function toPing(row: Omit<PingRow, 'tenantId'>): Ping {
  return {
    id: row.id,
    label: row.label,
    status: row.status,
    traceId: row.traceId,
    createdAt: row.createdAt.toISOString(),
    processedAt: row.processedAt?.toISOString() ?? null,
  };
}
