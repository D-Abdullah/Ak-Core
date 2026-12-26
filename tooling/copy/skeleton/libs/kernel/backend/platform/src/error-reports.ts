/**
 * The adapter for an error tool. Every error and fatal line of the logger, also one a page reported, is handed
 * to one target as the same checked and cleaned fields. The local target does nothing more: the log line is
 * the local report, read with `errors` and `trace`, and needs no account. To add a tool, write one function
 * and pass it to `useErrorTarget` when the process starts. It samples nothing.
 */

/** One error as it may leave the process: only listed and cleaned fields, never the error object. */
export type ErrorReport = Readonly<Record<string, unknown>>;

/** Where error reports go. */
export type ErrorTarget = (report: ErrorReport) => void;

/** The log line that was just written is the report. */
export const localErrorTarget: ErrorTarget = () => {};

let target = localErrorTarget;

/** Replaces the target of this process. */
export function useErrorTarget(next: ErrorTarget): void {
  target = next;
}

/** Hands a report over. A target that fails is ignored: reporting must never break the work it reports on. */
export function sendError(report: ErrorReport): void {
  try {
    target(report);
  } catch {
    // The line is in the log already.
  }
}
