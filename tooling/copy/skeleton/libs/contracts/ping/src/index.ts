/**
 * What the ping module accepts, returns and publishes. The API, the worker and the web page all check their
 * data with these schemas. It holds no behaviour.
 */
import { z } from 'zod';

export const pingIdSchema = z.uuid().brand<'PingId'>();
export type PingId = z.infer<typeof pingIdSchema>;

/** Longest label that is accepted. */
export const PING_LABEL_MAX = 80;

/** Body of POST /api/v1/pings. Unknown fields are refused. */
export const createPingSchema = z.strictObject({
  // PostgreSQL text cannot hold the character NUL.
  label: z
    .string()
    .trim()
    .min(1)
    .max(PING_LABEL_MAX)
    .refine((label) => !label.includes('\u0000')),
});
export type CreatePing = z.infer<typeof createPingSchema>;

export const pingSchema = z.object({
  id: pingIdSchema,
  label: z.string(),
  status: z.enum(['pending', 'done', 'failed']),
  /** Trace of the request that created the ping. */
  traceId: z.string(),
  createdAt: z.iso.datetime(),
  /** When the worker finished it; null while it waits. */
  processedAt: z.iso.datetime().nullable(),
});
export type Ping = z.infer<typeof pingSchema>;

export const pingListSchema = z.object({ items: z.array(pingSchema) });
export type PingList = z.infer<typeof pingListSchema>;

/** Event that a new ping publishes. */
export const PING_REQUESTED = 'ping.requested';
export const pingRequestedSchema = z.strictObject({ pingId: pingIdSchema });

// The sample of limited stock and payments.
export * from './stock.js';
