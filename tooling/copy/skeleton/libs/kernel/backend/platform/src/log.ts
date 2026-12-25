/**
 * The one logger: one JSON object per line on standard output, each with the service, the trace ID and the
 * tenant ID. It does not ship, store or search logs. The log catalogue and OpenTelemetry belong here.
 */
import { pino } from 'pino';
import { newTraceId } from '@app/contracts-platform';
import { peekContext } from './context.js';

let serviceName = 'app';

// Lines written outside a request or job (start and stop) share one trace ID for this run of the process.
const processTraceId = newTraceId();

/**
 * Write with `log.info({ fields }, 'module.event')`. Never pass secrets, personal data or whole objects from
 * outside; pass IDs.
 */
export const log = pino(
  {
    base: undefined,
    messageKey: 'event',
    timestamp: pino.stdTimeFunctions.isoTime,
    formatters: { level: (label) => ({ level: label }) },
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
 * personal data, so the error object itself is never logged.
 */
export function describeError(error: unknown): { name: string; message: string; stack?: string } {
  if (!(error instanceof Error)) return { name: 'Unknown', message: 'A value that is not an Error was thrown' };
  return { name: error.name, message: error.message, stack: error.stack };
}
