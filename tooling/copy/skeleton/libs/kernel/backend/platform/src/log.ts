/**
 * The one logger: one JSON object per line on standard output, each with the service, the trace ID and the
 * tenant ID, and only the fields of the list below. It does not ship, store or search logs.
 */
import { pino } from 'pino';
import { newTraceId, redact } from '@app/contracts-platform';
import { peekContext } from './context.js';

let serviceName = 'app';

// Lines written outside a request or job (start and stop) share one trace ID for this run of the process.
const processTraceId = newTraceId();

/**
 * Every field a line may have, besides `time`, `level` and `event`. A field that is not listed is left out and
 * named in `dropped`, so that nothing reaches a log by accident (an object from outside, a name, a body).
 * `businessId` is the ID of the record the line is about, such as an order or a payment.
 */
export const LOG_FIELDS = [
  'service', 'traceId', 'tenantId', 'code', 'error',
  // HTTP
  'method', 'path', 'status', 'ms', 'port',
  // Events and jobs
  'topic', 'jobId', 'eventId', 'attempt', 'attempts', 'businessId', 'outcome',
  // Devices
  'deviceId', 'messageId', 'seq', 'deviceTime', 'skewMs',
  // The browser and other clients
  'occurredAt', 'release', 'page', 'device', 'browser', 'language', 'online', 'steps', 'measure', 'value', 'component',
  // Framework messages and refusals
  'source', 'detail', 'count',
] as const;

const ALLOWED = new Set<string>(LOG_FIELDS);
/** Fields that can hold text written by somebody else, so they are cleaned. */
const FREE_TEXT = new Set(['detail', 'path', 'source']);

/** Keeps the listed fields with plain values and cleans free text. */
function shape(line: Record<string, unknown>): Record<string, unknown> {
  const result: Record<string, unknown> = {};
  const dropped: string[] = [];
  for (const [name, value] of Object.entries(line)) {
    if (value === undefined) continue;
    if (!ALLOWED.has(name)) dropped.push(name);
    else if (name === 'error') result.error = describeError(value);
    else if (name === 'steps' && Array.isArray(value)) result.steps = value.slice(-20).map((step) => redact(String(step), 80));
    // A path is chosen by the caller and logged for every request, so cleaning it must stay cheap.
    else if (typeof value === 'string') result[name] = FREE_TEXT.has(name) ? redact(value, name === 'path' ? 300 : 2000) : value.slice(0, 2000);
    else if (value === null || typeof value === 'number' || typeof value === 'boolean') result[name] = value;
    else dropped.push(name);
  }
  // A field name can itself be data (a map keyed by an e-mail address), so it is cleaned too.
  if (dropped.length) result.dropped = dropped.slice(0, 10).map((name) => redact(name, 40));
  return result;
}

/**
 * Write with `log.info({ fields }, 'module.event')`. Never pass secrets, personal data or whole objects from
 * outside; pass IDs. A warning or an error also names a `code` of the catalogue (lint checks it).
 */
export const log = pino(
  {
    base: undefined,
    messageKey: 'event',
    timestamp: pino.stdTimeFunctions.isoTime,
    formatters: { level: (label) => ({ level: label }), log: shape },
    mixin: () => {
      const context = peekContext();
      return {
        service: serviceName,
        traceId: context?.traceId ?? processTraceId,
        tenantId: context?.tenantId ?? null,
      };
    },
  },
  // Written through process.stdout so that a test can read the lines.
  { write: (line: string) => void process.stdout.write(line) },
);

/** Sets the name and level of this process. Call it first thing in `main`. */
export function configureLog(service: string, level: string): void {
  serviceName = service;
  log.level = level;
}

/**
 * The parts of an error that are safe to log. Database errors also carry the query values, which can hold
 * personal data, so the error object itself is never logged, and the message and stack are cleaned.
 */
export function describeError(error: unknown): { name: string; message: string; stack?: string } {
  const { name, message, stack } = (error ?? {}) as { name?: unknown; message?: unknown; stack?: unknown };
  if (typeof name !== 'string' || typeof message !== 'string') return { name: 'Unknown', message: 'A value that is not an Error was thrown' };
  return {
    name: redact(name, 80),
    message: redact(message, 500),
    ...(typeof stack === 'string' && { stack: redact(stack, 4000) }),
  };
}
