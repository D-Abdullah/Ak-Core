/**
 * The one logger: one JSON object per line on standard output, each with the service, the trace ID and the
 * tenant ID, and only the fields of the list below. Every text in a line is cleaned. The library behind it is
 * not handed out, because it has ways to write a line that go around both. It does not ship, store or search
 * logs, and it cannot know that a word in a listed field is a name.
 */
import { pino } from 'pino';
import { newTraceId, redact } from '@app/contracts-platform';
import { peekContext } from './context.js';
import { reportingFailed, sendError } from './error-reports.js';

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
  // Settings (the name only, never the value)
  'setting',
  // Framework messages and refusals
  'source', 'detail', 'count',
] as const;

const ALLOWED = new Set<string>(LOG_FIELDS);
/** Fields made of digits by nature. Only here a long number is not taken for a phone or card number. */
const NUMERIC = new Set([
  'traceId', 'tenantId', 'topic', 'jobId', 'eventId', 'businessId', 'deviceId', 'messageId', 'deviceTime', 'occurredAt', 'release',
]);

/** Keeps the listed fields with plain values and cleans every text. */
function shape(line: Record<string, unknown>): Record<string, unknown> {
  const result: Record<string, unknown> = {};
  const dropped: string[] = [];
  for (const [name, value] of Object.entries(line)) {
    if (value === undefined) continue;
    if (!ALLOWED.has(name)) dropped.push(name);
    else if (name === 'error') result.error = describeError(value);
    else if (name === 'steps' && Array.isArray(value)) result.steps = value.slice(-20).map((step) => redact(String(step), 80));
    // Only `detail` is meant for long text. The others stay short, so that cleaning each request stays cheap.
    else if (typeof value === 'string') result[name] = redact(value, name === 'detail' ? 2000 : 300, { numbers: !NUMERIC.has(name) });
    else if (value === null || typeof value === 'number' || typeof value === 'boolean') result[name] = value;
    else dropped.push(name);
  }
  // A field name can itself be data (a map keyed by an e-mail address), so only a plain name is written.
  if (dropped.length) result.dropped = dropped.slice(0, 10).map((name) => (/^[A-Za-z_$][\w$]{0,39}$/.test(name) ? redact(name) : '…'));
  return result;
}

/** What every line says about where it comes from. */
function origin() {
  const context = peekContext();
  return { service: serviceName, traceId: context?.traceId ?? processTraceId, tenantId: context?.tenantId ?? null };
}

const lines = pino(
  {
    base: undefined,
    messageKey: 'event',
    timestamp: pino.stdTimeFunctions.isoTime,
    formatters: { level: (label) => ({ level: label }), log: shape },
    mixin: origin,
  },
  // Written through process.stdout so that a test can read the lines.
  { write: (line: string) => void process.stdout.write(line) },
);

type Write = (fields: Record<string, unknown>, event: string) => void;
/** The name of an event, such as `job.giveup_failed`: small letters only, so that no sentence or number fits. */
const EVENT = /^(?=.{1,60}$)[a-z_]+(\.[a-z_]+)+$/;

/**
 * A write can also fail later, as an event on the stream and not as a throw: the reader of a pipe is gone, or
 * the disk is full. Node ends a process that does not listen, in the middle of whatever it does. The mark is on
 * the stream, so that there is one listener however often this module is loaded.
 */
function hearOutputErrors(stream: NodeJS.WriteStream & { [HEARD]?: boolean }, heard: () => void): void {
  if (stream[HEARD]) return;
  stream[HEARD] = true;
  stream.on('error', heard);
}
const HEARD = Symbol.for('app.platform.output-errors');
hearOutputErrors(process.stdout, reportingFailed);
// Nothing is written here: the note of a failure goes to this stream, so it would call itself again.
hearOutputErrors(process.stderr, () => {});

/**
 * A log call stands between a piece of work and its caller, so it never throws into either: a result would be
 * lost, or an error replaced by another.
 */
function safely(work: () => void): void {
  try {
    work();
  } catch {
    reportingFailed();
  }
}

/**
 * Whatever the caller hands over, only checked fields and a real event name go on: plain JavaScript or a cast
 * can pass an error or a sentence, and further arguments would be put into the line as they are.
 */
const writer =
  (level: 'debug' | 'info' | 'warn' | 'error' | 'fatal'): Write =>
  (first: unknown, second: unknown) =>
    safely(() => {
      const fields = first instanceof Error ? { error: first } : typeof first === 'object' && first ? (first as Record<string, unknown>) : {};
      const event = typeof first === 'string' ? first : second;
      const named = typeof event === 'string' && EVENT.test(event);
      const name = named ? event : 'log.event_refused';
      const written = named ? { ...fields } : { ...fields, detail: fields.detail ?? String(event) };
      // On its own, so that an error still reaches the tool when the output cannot be written.
      safely(() => lines[level](written, name));
      if (level === 'error' || level === 'fatal') sendError({ ...shape({ ...origin(), ...written }), level, event: name });
    });

/**
 * Write with `log.info({ fields }, 'module.event')`. Never pass secrets, personal data or whole objects from
 * outside; pass IDs. A warning or an error also names a `code` of the catalogue (lint checks it).
 */
export const log = {
  debug: writer('debug'),
  info: writer('info'),
  warn: writer('warn'),
  error: writer('error'),
  fatal: writer('fatal'),
};

/** Sets the name and level of this process. Call it first thing in `main`. */
export function configureLog(service: string, level: string): void {
  serviceName = service;
  lines.level = level;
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
