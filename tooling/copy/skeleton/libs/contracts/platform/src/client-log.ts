/**
 * What a page (or later a mobile or desktop client) may send to the log address, and the small queue that
 * keeps it until it is sent. The client and the server use this one file: the client builds lines with it,
 * and the server trusts none of them and checks each again. It touches no screen, storage or network itself.
 *
 * Nothing typed, no name, no token and no card or phone number may be in a line. That is why there is no free
 * text: a message is kept only when it is one of the known messages of the browser itself, a stack keeps only
 * function names and positions, and everything else is a fixed word, a number or an ID.
 */
import { z } from 'zod';

/** Path of the log address, under the API. */
export const CLIENT_LOG_PATH = '/api/v1/client-logs';
/** Events of one request. */
export const CLIENT_BATCH_MAX = 10;
/** Events that wait on a device without a connection; the oldest is dropped first. */
export const CLIENT_QUEUE_MAX = 50;
/** Largest body the address reads. */
export const CLIENT_BODY_LIMIT = 16_384;
/** A batch is closed before this length, so that it always fits in the body limit. */
const BATCH_CHARS = 14_000;
/** Events that one visit may record. A page in a loop of errors must not fill the logs. */
const VISIT_MAX = 200;
/** The same failure is recorded once in this time. */
const REPEAT_MS = 60_000;

/** The codes a client may send, and how serious each is. The server decides the level from this table. */
export const CLIENT_CODES = {
  CLIENT_UNCAUGHT: 'error',
  CLIENT_REJECTION: 'error',
  CLIENT_API_FAILED: 'error',
  CLIENT_API_SLOW: 'warn',
  CLIENT_BLANK_SCREEN: 'error',
  CLIENT_ASSET_FAILED: 'error',
  CLIENT_FORM_FAILED: 'warn',
  CLIENT_STORAGE: 'warn',
  CLIENT_SERVICE_WORKER: 'warn',
  CLIENT_SLOW_PAGE: 'warn',
  CLIENT_LINES_DROPPED: 'warn',
} as const;
/** A code that a page or another client may send. */
export type ClientCode = keyof typeof CLIENT_CODES;

const ERROR_NAMES = [
  'Error', 'TypeError', 'ReferenceError', 'RangeError', 'SyntaxError', 'URIError', 'EvalError', 'AggregateError',
  'AbortError', 'TimeoutError', 'NetworkError', 'NotAllowedError', 'QuotaExceededError', 'SecurityError',
  'ChunkLoadError', 'ZodError',
] as const;

/** Messages that the browser writes itself, without anything of the user in them. */
const FIXED_MESSAGES = [
  'Failed to fetch',
  'Load failed',
  'NetworkError when attempting to fetch resource.',
  'Maximum call stack size exceeded',
  'Unexpected end of JSON input',
  'signal timed out',
  'The operation was aborted.',
];

/**
 * The part of a message that is safe, or nothing. A property name in "Cannot read properties of undefined"
 * can be a value that somebody typed (it is the key that was looked up), so it is cut off; the stack still
 * says where it happened.
 */
export function safeMessage(message: unknown): string | undefined {
  if (typeof message !== 'string') return undefined;
  if (FIXED_MESSAGES.includes(message)) return message;
  const read = /^Cannot (read|set) properties of (undefined|null)/.exec(message);
  if (read) return read[0];
  // The name is the text of the source code, such as `this.items.map`.
  return /^[A-Za-z_$][\w$]{0,30}(\.[A-Za-z_$][\w$]{0,30}){0,4} is (not a function|not defined|not iterable)$/.exec(message)?.[0];
}

const FRAME = /^([A-Za-z_$<][\w$.<>]{0,60} )?[\w-][\w.-]{0,60}\.(m?js|ts):\d{1,7}:\d{1,7}$/;

/** The positions of a stack as `function file:line:column`, without addresses, queries or the message. */
export function safeFrames(stack: unknown, message?: unknown): string[] {
  if (typeof stack !== 'string') return [];
  // The message stands at the head of the stack, and a message of several lines could look like frames.
  const rest = typeof message === 'string' && message ? stack.replace(message, '') : stack;
  return rest
    .split('\n')
    .flatMap((line) => {
      // Chrome: "at name (https://host/path/file.js:1:2)"; Firefox and Safari: "name@https://host/file.js:1:2".
      const found = /^\s*(?:at (?:async |new )?(?:(.*?) \()?|([^@\s]*)@)(?:\S*\/)?([^/\s()]+?)(?:[?#][^\s:()]*)?:(\d+):(\d+)\)?\s*$/.exec(line);
      if (!found) return [];
      const [, chrome, other, file, row, column] = found;
      const name = (chrome ?? other ?? '').replace(/^Object\./, '');
      const where = `${file}:${row}:${column}`;
      const frame = /^[A-Za-z_$<][\w$.<>]{0,60}$/.test(name) ? `${name} ${where}` : where;
      return FRAME.test(frame) ? [frame] : [];
    })
    .slice(0, 8);
}

/** The longest time or measure that a line holds. */
const AMOUNT_MAX = 3_600_000;

const word = z.string().regex(/^[A-Za-z][A-Za-z0-9.-]{0,39}$/);
/** A route or an API path: no query, no free text. */
const path = z.string().regex(/^[a-z0-9/:_-]{1,80}$/i);
const step = z.string().regex(/^(click|submit|api|online|offline|shown|hidden)( [A-Za-z0-9./:_-]{1,40}){0,3}$/);
const time = z.number().int().min(0).max(8_640_000_000_000);

/** One line of a client. Every field is limited and listed, so that no free text or personal data gets in. */
export const clientEventSchema = z.strictObject({
  code: z.enum(Object.keys(CLIENT_CODES) as [ClientCode, ...ClientCode[]]),
  traceId: z.string().regex(/^(?!0{32})[0-9a-f]{32}$/),
  /** When it happened, by the clock of the client. */
  at: time,
  page: path,
  online: z.boolean(),
  name: z.enum(ERROR_NAMES).optional(),
  message: z.string().max(200).refine((text) => safeMessage(text) === text).optional(),
  frames: z.array(z.string().regex(FRAME)).max(8).optional(),
  method: z.enum(['GET', 'POST', 'PUT', 'PATCH', 'DELETE']).optional(),
  path: path.optional(),
  status: z.number().int().min(0).max(599).optional(),
  ms: z.number().int().min(0).max(AMOUNT_MAX).optional(),
  measure: z.enum(['LCP', 'CLS', 'INP']).optional(),
  value: z.number().min(0).max(AMOUNT_MAX).optional(),
  component: word.optional(),
  count: z.number().int().min(1).max(100_000).optional(),
  steps: z.array(step).max(10).optional(),
});
/** A checked line of a client. */
export type ClientEvent = z.infer<typeof clientEventSchema>;

/** One request to the log address. */
export const clientBatchSchema = z.strictObject({
  /** The clock of the client when it sends, so that the server can correct the times of the events. */
  sentAt: time,
  release: z.string().regex(/^[A-Za-z0-9._+-]{1,40}$/),
  device: z.enum(['phone', 'tablet', 'desktop']),
  browser: z.string().regex(/^(Chrome|Firefox|Safari|Edge|Other) \d{1,4}$/),
  language: z.string().regex(/^[a-z]{2,3}(-[A-Z]{2})?$/),
  events: z.array(clientEventSchema).min(1).max(CLIENT_BATCH_MAX),
});
/** A checked batch of lines. */
export type ClientBatch = z.infer<typeof clientBatchSchema>;
/** What is true for every line of one page: release, kind of device, browser and language. */
export type ClientInfo = Omit<ClientBatch, 'events' | 'sentAt'>;

/** What a caller reports. Only the listed fields are read; an error is taken apart, never copied. */
export type Report = Pick<ClientEvent, 'code' | 'traceId' | 'page' | 'online' | 'method' | 'path' | 'status' | 'ms' | 'measure' | 'value' | 'component' | 'count' | 'steps'> & {
  error?: unknown;
};

/** A path as a line takes it: no query; a part with any other character is `_` as a whole; cut between parts. */
function safePath(text: string): string {
  const parts = text.split(/[?#]/)[0]!.split('/').map((part) => (/^[a-z0-9:_-]*$/i.test(part) ? part : '_'));
  let result = parts.join('/');
  while (result.length > 80) {
    parts.pop();
    result = [...parts, '_'].join('/');
  }
  return result || '_';
}

/** Builds a line that is safe to keep and send, or nothing when a field is not acceptable. */
export function toClientEvent(report: Report, at: number): ClientEvent | undefined {
  const { name, message, stack } = (report.error ?? {}) as { name?: unknown; message?: unknown; stack?: unknown };
  const frames = safeFrames(stack, message);
  const line = {
    code: report.code,
    traceId: report.traceId,
    at,
    page: safePath(report.page),
    online: report.online,
    name: report.error === undefined ? undefined : ((ERROR_NAMES as readonly unknown[]).includes(name) ? name : 'Error'),
    message: safeMessage(message),
    frames: frames.length ? frames : undefined,
    method: report.method,
    path: report.path === undefined ? undefined : safePath(report.path),
    status: report.status,
    // A very long wait, such as a computer that slept during a call, is still a failure to tell.
    ms: report.ms === undefined ? undefined : Math.min(Math.round(report.ms), AMOUNT_MAX),
    measure: report.measure,
    value: report.value === undefined ? undefined : Math.min(report.value, AMOUNT_MAX),
    component: word.safeParse(report.component).data,
    count: report.count,
    steps: report.steps?.filter((s) => step.safeParse(s).success).slice(-10),
  };
  const result = clientEventSchema.safeParse(JSON.parse(JSON.stringify(line)));
  return result.success ? result.data : undefined;
}

/** What the queue needs from the place it runs in, so that it can be tested without a browser. */
export interface QueueParts {
  info: ClientInfo;
  /** Where waiting events survive a reload. Both may throw; the queue then works in memory. */
  load(): string | null;
  save(text: string): void;
  /** Sends one batch and answers the HTTP status, or 0 when nothing answered. */
  send(body: string): Promise<number>;
  now(): number;
}

/** A release name as the server takes it: for a name that it does not take, it refuses every batch of a page. */
const safeRelease = (text: string) => text.replace(/[^A-Za-z0-9._+-]/g, '-').slice(0, 40) || 'unknown';

/** Keeps events until the server has taken them. One per page. */
export class ClientQueue {
  private events: ClientEvent[] = [];
  private dropped = 0;
  private recorded = 0;
  private sending = false;
  private readonly seen = new Map<string, number>();

  constructor(private readonly parts: QueueParts) {
    try {
      const stored: unknown = JSON.parse(parts.load() ?? '[]');
      // Storage may hold lines of an older release, or anything else: only what passes today is kept.
      if (Array.isArray(stored)) {
        this.events = stored.flatMap((line) => clientEventSchema.safeParse(line).data ?? []).slice(-CLIENT_QUEUE_MAX);
      }
    } catch {
      this.events = [];
    }
  }

  get waiting(): number {
    return this.events.length;
  }

  /**
   * Records one thing. It returns the line, or nothing when it was refused or is a repeat. `shown` says that
   * the user sees the trace ID: such a line is refused only when that ID is recorded already, because an ID
   * that somebody reads out must be found.
   */
  add(report: Report, shown = false): ClientEvent | undefined {
    const at = this.parts.now();
    const line = toClientEvent(report, at);
    if (!line) return undefined;
    const key = [line.code, line.message, line.frames?.[0], line.method, line.path, line.status, line.component, line.measure].join('|');
    const id = `${line.code}|${line.traceId}`;
    if (shown ? this.seen.has(id) : at - (this.seen.get(key) ?? -REPEAT_MS) < REPEAT_MS) return undefined;
    this.seen.set(key, at);
    if (++this.recorded > VISIT_MAX && !shown) {
      this.dropped += 1;
      return undefined;
    }
    this.seen.set(id, at);
    this.events.push(line);
    while (this.events.length > CLIENT_QUEUE_MAX) {
      this.events.shift();
      this.dropped += 1;
    }
    this.keep();
    return line;
  }

  /**
   * Sends one batch. True when something was taken off the queue. A batch that the server calls wrong is
   * thrown away, because it would be refused for ever; on every other failure it stays for later.
   */
  async flush(): Promise<boolean> {
    if (this.sending || !this.events.length) return false;
    this.sending = true;
    try {
      let count = 0;
      let length = 0;
      while (count < Math.min(this.events.length, CLIENT_BATCH_MAX)) {
        length += JSON.stringify(this.events[count]).length;
        if (count && length > BATCH_CHARS) break;
        count += 1;
      }
      const batch = this.events.slice(0, count);
      const body: ClientBatch = { ...this.parts.info, release: safeRelease(this.parts.info.release), sentAt: this.parts.now(), events: batch };
      const status = await this.parts.send(JSON.stringify(body));
      const taken = status >= 200 && status < 300;
      if (!taken && ![400, 413, 415].includes(status)) return false;
      // By identity: lines may have been added, and old ones dropped, while the batch was on its way.
      const sent = new Set(batch);
      this.events = this.events.filter((line) => !sent.has(line));
      const lost = this.dropped;
      const last = batch.at(-1)!;
      if (taken && lost) {
        this.dropped = 0;
        const note = toClientEvent({ code: 'CLIENT_LINES_DROPPED', traceId: last.traceId, page: last.page, online: true, count: lost }, this.parts.now());
        if (note) this.events.push(note);
      }
      this.keep();
      return true;
    } catch {
      return false;
    } finally {
      this.sending = false;
    }
  }

  private keep(): void {
    try {
      this.parts.save(JSON.stringify(this.events));
    } catch {
      // Storage is refused or full: the lines stay in memory for this visit.
    }
  }
}
