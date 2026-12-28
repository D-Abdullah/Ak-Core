/**
 * The fields of a client line that have a limit, and how a value is brought inside it. The page does this
 * before it sends. The server does it again with what arrives, before its strict check, because it trusts no
 * client, and because a page that is still open from before a deploy must lose no line for a long path.
 */
import { redact } from './redact.js';

/** Events of one request. */
export const CLIENT_BATCH_MAX = 10;
/** The longest time or measure that a line holds. */
export const AMOUNT_MAX = 3_600_000;
/** The longest route or API path that a line holds. */
const PATH_MAX = 80;
/** More of a path than a line can use. Longer text is not looked at. */
const PATH_READ = 2000;
/** Where a query or a fragment starts: `?`, `#` or `;`, also encoded, once or more often. */
const QUERY = /[?#;]|%(?:25)*(?:3f|23|3b)/i;

/** A path up to its query, from the first such sign on. */
export const withoutQuery = (text: unknown): string => String(text ?? '').split(QUERY, 1)[0]!;

/**
 * A path as a line takes it. The query goes first, so that no later cut hides where it starts. Then secrets are
 * hidden, before anything is covered or dropped. Then a part with any other character is `_` as a whole, and a
 * long path is cut between parts.
 */
export function safePath(text: unknown): string {
  const whole = withoutQuery(text);
  const long = whole.length > PATH_READ;
  const read = long ? whole.slice(0, whole.lastIndexOf('/', PATH_READ) + 1) : whole;
  const parts = redact(read, 2 * PATH_READ)
    .split('/')
    .map((part) => (/^[a-z0-9:_-]*$/i.test(part) ? part : '_'));
  if (long) parts[parts.length - 1] = '_';
  // `length` counts every kept part with the slash after it, so the joined path is one shorter.
  let length = 0;
  let kept = 0;
  while (kept < parts.length && length + parts[kept]!.length <= PATH_MAX) length += parts[kept++]!.length + 1;
  if (kept < parts.length) {
    // Room for the mark.
    while (length >= PATH_MAX) length -= parts[--kept]!.length + 1;
    parts.length = kept;
    parts.push('_');
  }
  return parts.join('/') || '_';
}

/** A release name as the server takes it: secrets hidden, then no other character, then not too long. */
export const safeRelease = (text: string): string =>
  redact(text, 200, { numbers: false }).replace(/[^A-Za-z0-9._+-]/g, '-').slice(0, 40) || 'unknown';

/** A very long wait, such as a computer that slept during a call, is still a failure to tell. */
export const safeMs = (ms: number): number => Math.min(Math.round(ms), AMOUNT_MAX);
/** A measure, up to the largest that a line holds. */
export const safeValue = (value: number): number => Math.min(value, AMOUNT_MAX);

type Change = (value: unknown) => unknown;
const text = (change: (value: string) => string): Change => (value) => (typeof value === 'string' ? change(value) : value);
const amount = (change: (value: number) => number): Change => (value) => (typeof value === 'number' ? change(value) : value);

/** An object with the named fields changed; every other field, and anything that is no object, as it came. */
function withBounds(input: unknown, bounds: Record<string, Change>): unknown {
  if (typeof input !== 'object' || input === null || Array.isArray(input)) return input;
  const result: Record<string, unknown> = { ...input };
  for (const [name, change] of Object.entries(bounds)) if (Object.hasOwn(result, name)) result[name] = change(result[name]);
  return result;
}

const EVENT_BOUNDS = { page: text(safePath), path: text(safePath), ms: amount(safeMs), value: amount(safeValue) };

/**
 * A body as it arrived, with its limited fields inside their limits. It repairs nothing else: a wrong shape, an
 * unknown field and a wrong type stay as they are, and the schema refuses them. So does a list of too many events,
 * which costs no work here.
 */
export function boundedBatch(body: unknown): unknown {
  return withBounds(body, {
    release: text(safeRelease),
    events: (events) => (Array.isArray(events) && events.length <= CLIENT_BATCH_MAX ? events.map((event) => withBounds(event, EVENT_BOUNDS)) : events),
  });
}
