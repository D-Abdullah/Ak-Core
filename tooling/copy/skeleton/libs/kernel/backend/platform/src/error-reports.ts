/**
 * The adapter for an error tool. Every error and fatal line of the logger, also one a page reported, is handed
 * to one target as the same checked and cleaned fields. The local target does nothing more: the log line is
 * the local report, read with `errors` and `trace`, and needs no account. To add a tool, write one function
 * and pass it to `useErrorTarget` when the process starts. It samples nothing, waits for no delivery and
 * tries nothing again.
 */

/** One error as it may leave the process: only listed and cleaned fields, never the error object. */
export type ErrorReport = Readonly<Record<string, unknown>>;

/** Where error reports go. It may send at once, or be async: what it returns is only watched for a failure. */
export type ErrorTarget = (report: ErrorReport) => void;

/** The log line that was just written is the report. */
export const localErrorTarget: ErrorTarget = () => {};

let target = localErrorTarget;
let said = false;

/** Replaces the target of this process. */
export function useErrorTarget(next: ErrorTarget): void {
  target = next;
}

/**
 * Says once on the error output that a log line or a report was lost. Once, because whatever fails here tends
 * to fail every time. The cause is left out: it can hold data that the logger would have removed.
 */
export function reportingFailed(): void {
  if (said) return;
  said = true;
  try {
    process.stderr.write('A log line or an error report failed. Further failures are not reported.\n');
  } catch {
    // There is nowhere left to say it.
  }
}

/**
 * Hands a report over without waiting for it. A target that throws or rejects is heard here: reporting must
 * never break the work it reports on, and a rejection that nobody handles ends the process.
 */
export function sendError(report: ErrorReport): void {
  try {
    // An async function passes for one that returns nothing, so the type cannot tell us that it did.
    Promise.resolve(target(report) as unknown).catch(reportingFailed);
  } catch {
    reportingFailed();
  }
}
