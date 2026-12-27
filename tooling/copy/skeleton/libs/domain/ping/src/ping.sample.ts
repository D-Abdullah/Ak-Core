/**
 * Sample rows, so that a new install shows something. A second tenant gets one too: it must never appear on
 * the page of the single tenant.
 */
import type { DataSource } from 'typeorm';
import { SINGLE_TENANT_ID, newTraceId, tenantIdSchema } from '@app/contracts-platform';
import type { TenantId } from '@app/contracts-platform';
import { pingIdSchema } from '@app/contracts-ping';
import { PingRow } from './ping.entity.js';

const OTHER_TENANT_ID: TenantId = tenantIdSchema.parse('01900000-0000-7000-8000-000000000002');

const SAMPLES: { id: string; tenantId: TenantId; label: string }[] = [
  { id: '01900000-0000-7000-8000-00000000a001', tenantId: SINGLE_TENANT_ID, label: 'تجربة الاتصال الأولى' },
  { id: '01900000-0000-7000-8000-00000000a002', tenantId: SINGLE_TENANT_ID, label: 'First connection check' },
  { id: '01900000-0000-7000-8000-00000000a003', tenantId: OTHER_TENANT_ID, label: 'Sample of another tenant' },
];

/** Adds the sample rows that are not there yet. */
export async function seedPings(dataSource: DataSource): Promise<void> {
  const now = new Date();
  await dataSource
    .createQueryBuilder()
    .insert()
    .into(PingRow)
    .values(
      SAMPLES.map((sample) => ({
        ...sample,
        id: pingIdSchema.parse(sample.id),
        status: 'done' as const,
        traceId: newTraceId(),
        createdAt: now,
        processedAt: now,
      })),
    )
    .orIgnore()
    .execute();
}
