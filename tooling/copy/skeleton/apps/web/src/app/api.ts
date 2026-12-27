/**
 * The one way the page calls the API: it opens a trace for each action, checks the answer against the
 * contract and turns every failure into an error with a code and that trace ID.
 */
import { newTraceId, problemSchema, toTraceparent, TRACE_HEADER } from '@app/contracts-platform';
import { pingListSchema, pingSchema } from '@app/contracts-ping';
import type { Ping, PingList } from '@app/contracts-ping';

/** Longest wait for an answer. */
const TIMEOUT_MS = 10_000;

/** Told about every call: the recorder of the page listens here. */
export type CallListener = (method: 'GET' | 'POST', path: string, status: number, ms: number, traceId: string, usable: boolean) => void;
let listener: CallListener = () => undefined;
/** Sets the one listener that is told about every call; a second call replaces the first. */
export function onCall(next: CallListener): void {
  listener = next;
}

/** A failed call. `code` is a code of the API, or UNREACHABLE when no answer came. */
export class ApiError extends Error {
  constructor(
    readonly code: string,
    readonly traceId: string,
  ) {
    super(code);
  }
}

async function call<Answer>(schema: { parse(body: unknown): Answer }, path: string, init: RequestInit = {}): Promise<Answer> {
  const traceId = newTraceId();
  const method = init.method === 'POST' ? 'POST' : 'GET';
  const started = performance.now();
  const told = (status: number, usable: boolean) => listener(method, path, status, performance.now() - started, traceId, usable);
  let response: Response;
  try {
    response = await fetch(`/api/v1/${path}`, {
      ...init,
      headers: { 'content-type': 'application/json', [TRACE_HEADER]: toTraceparent(traceId) },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
  } catch {
    told(0, false);
    throw new ApiError('UNREACHABLE', traceId);
  }

  const body: unknown = await response.json().catch(() => undefined);
  if (!response.ok) {
    told(response.status, false);
    // A proxy can answer for a stopped API, without a problem body.
    const problem = problemSchema.safeParse(body);
    throw new ApiError(problem.success ? problem.data.code : 'SERVICE_UNAVAILABLE', problem.data?.traceId ?? traceId);
  }
  let answer: Answer;
  try {
    answer = schema.parse(body);
  } catch {
    // The server said yes, but not in the shape of the contract.
    told(response.status, false);
    throw new ApiError('INTERNAL_ERROR', traceId);
  }
  told(response.status, true);
  return answer;
}

/** The latest checks of the tenant. */
export function listPings(): Promise<PingList> {
  return call(pingListSchema, 'pings');
}

/** Asks for a new check; the worker finishes it later. */
export function createPing(label: string): Promise<Ping> {
  return call(pingSchema, 'pings', { method: 'POST', body: JSON.stringify({ label }) });
}
