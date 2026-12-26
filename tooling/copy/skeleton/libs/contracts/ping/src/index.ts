/**
 * What the ping module accepts, returns and publishes. The API, the worker and the web page all check their
 * data with these schemas. It holds no behaviour.
 */
import { z } from 'zod';

/** ID of a ping. The brand stops it from being passed where another ID is expected. */
export const pingIdSchema = z.uuid().brand<'PingId'>();
/** A checked ping ID. */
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
/** A checked request for a new ping. */
export type CreatePing = z.infer<typeof createPingSchema>;

/** A ping as the API returns it. */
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
/** A ping as the API returns it. */
export type Ping = z.infer<typeof pingSchema>;

/** Answer of GET /api/v1/pings. */
export const pingListSchema = z.object({ items: z.array(pingSchema) });
/** A checked list of pings. */
export type PingList = z.infer<typeof pingListSchema>;

/** Event that a new ping publishes. */
export const PING_REQUESTED = 'ping.requested';
/** Data of the event: the ID only, so that the handler reads the current row. */
export const pingRequestedSchema = z.strictObject({ pingId: pingIdSchema });

// The sample of limited stock and payments.
export * from './stock.js';
