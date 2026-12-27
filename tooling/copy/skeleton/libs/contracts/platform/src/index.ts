/**
 * Shapes that every part of the system shares: the trace ID, the tenant ID, the error codes and the error body.
 * It holds nothing of a single module and imports no framework, so the browser uses the same file.
 */
import { z } from 'zod';
import { CATALOGUE } from './catalogue.js';

export { CATALOGUE, type CatalogueEntry, type LogCode } from './catalogue.js';
export { redact } from './redact.js';
export * from './client-log.js';

/** HTTP header of W3C Trace Context. The page sends it; the API reads it and sends it back. */
export const TRACE_HEADER = 'traceparent';

/** One ID for one piece of work, from the click to the last job: 32 hex digits, never all zero. */
export const traceIdSchema = z.string().regex(/^(?!0{32})[0-9a-f]{32}$/);

/** A new random trace ID. */
export function newTraceId(): string {
  return randomHex(16);
}

/** The value of the trace header for a trace ID. */
export function toTraceparent(traceId: string): string {
  return `00-${traceId}-${randomHex(8)}-01`;
}

/** The trace ID inside a trace header, or nothing when the header is missing or malformed. */
export function readTraceparent(header: unknown): string | undefined {
  const match = typeof header === 'string' ? /^00-([0-9a-f]{32})-[0-9a-f]{16}-[0-9a-f]{2}$/.exec(header) : null;
  return traceIdSchema.safeParse(match?.[1]).data;
}

/** ID of a tenant. The brand stops it from being passed where another ID is expected. */
export const tenantIdSchema = z.uuid().brand<'TenantId'>();
/** A checked tenant ID. */
export type TenantId = z.infer<typeof tenantIdSchema>;

/** The tenant of a single-tenant install. Every row of such an install carries it. */
export const SINGLE_TENANT_ID: TenantId = tenantIdSchema.parse('01900000-0000-7000-8000-000000000001');

/**
 * The codes that an error answer of the API can carry. A caller may branch on a code; the title is only for
 * people. Each is in the catalogue.
 */
export const ERROR_TITLES = {
  REQUEST_INVALID: CATALOGUE.REQUEST_INVALID.meaning,
  NOT_FOUND: CATALOGUE.NOT_FOUND.meaning,
  REQUEST_TOO_LARGE: CATALOGUE.REQUEST_TOO_LARGE.meaning,
  SOLD_OUT: CATALOGUE.SOLD_OUT.meaning,
  HOLD_ENDED: CATALOGUE.HOLD_ENDED.meaning,
  KEY_REUSED: CATALOGUE.KEY_REUSED.meaning,
  PAYMENT_IN_PROGRESS: CATALOGUE.PAYMENT_IN_PROGRESS.meaning,
  FEATURE_OFF: CATALOGUE.FEATURE_OFF.meaning,
  RATE_LIMITED: CATALOGUE.RATE_LIMITED.meaning,
  SERVICE_UNAVAILABLE: CATALOGUE.SERVICE_UNAVAILABLE.meaning,
  INTERNAL_ERROR: CATALOGUE.INTERNAL_ERROR.meaning,
} as const;
/** A code that an error answer of the API can carry. */
export type ErrorCode = keyof typeof ERROR_TITLES;

/** Error body of the API (RFC 9457). It never carries internal details. */
export const problemSchema = z.object({
  type: z.string(),
  title: z.string(),
  status: z.number().int(),
  code: z.string(),
  traceId: traceIdSchema,
});
/** A checked error body. */
export type Problem = z.infer<typeof problemSchema>;

function randomHex(bytes: number): string {
  return Array.from(crypto.getRandomValues(new Uint8Array(bytes)), (b) => b.toString(16).padStart(2, '0')).join('');
}
