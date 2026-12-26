/**
 * Times the steps that the debug kit shows as spans and counts: a database transaction and a call of an
 * outside provider. Each writes one line when it ends. Requests and jobs time themselves. It sends nothing
 * and keeps nothing: `export-otlp` builds spans and metrics from the lines.
 */
import { log } from './log.js';

/** The two kinds of step that are timed here. */
export type StepEvent = 'db.transaction' | 'provider.call';

/** Runs the work and writes how long it took and whether it threw. What it returns or throws is unchanged. */
export async function timed<Result>(event: StepEvent, component: string, work: () => Promise<Result>): Promise<Result> {
  const started = performance.now();
  let outcome = 'failed';
  try {
    const result = await work();
    outcome = 'ok';
    return result;
  } finally {
    log.info({ component, outcome, ms: Math.round(performance.now() - started) }, event);
  }
}
