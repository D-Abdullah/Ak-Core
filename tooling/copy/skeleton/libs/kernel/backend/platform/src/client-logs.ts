/**
 * The log address of pages and other clients. It is public: anybody can post to it, so it limits how often and
 * how much, takes only the exact format (a field over its limit is first brought inside it), and writes each
 * line as the word of a client, never as a fact. It stores nothing and answers without content. Its limits are
 * counted in the memory of one API process, and they hold for the lines of clients, not for the line that the
 * API writes about every other request.
 */
import { isIPv6 } from 'node:net';
import express from 'express';
import type { Request, RequestHandler, Response } from 'express';
import { CLIENT_BATCH_MAX, CLIENT_BODY_LIMIT, CLIENT_CODES, ERROR_TITLES, boundedBatch, clientBatchSchema, newTraceId } from '@app/contracts-platform';
import type { ClientBatch, ErrorCode, Problem, TenantId } from '@app/contracts-platform';
import { log } from './log.js';

/** How much may come: `burst` at once, then `perMinute`. */
export interface Rate {
  burst: number;
  perMinute: number;
}
/** How much the public log address accepts. */
export interface ClientLogLimits {
  /** For one address. */
  source: Rate;
  /** For everybody together, which holds even when the address is made up. */
  all: Rate;
  /** Bytes of log that the lines of one address may take. */
  sourceBytes?: Rate;
  /** Bytes of log that the lines of everybody together may take. */
  bytes?: Rate;
}

/** What a line has besides the text of its event: names of fields, time, service, tenant and level. */
const LINE_OVERHEAD = 450;
/** The most that one permitted batch counts for. */
const FULL_BATCH = CLIENT_BODY_LIMIT + CLIENT_BATCH_MAX * LINE_OVERHEAD;

/**
 * The API keeps 30 MB of log (three files of 10 MB, compose.yaml), and the lines of the server must stay in
 * it. 50 kB a minute is 3 MB an hour, a tenth of that: a flood that never stops needs ten hours to push the
 * server lines out, time enough to see `client.refused`. It is still about 50 full lines of 1 kB, or 100 short
 * ones, every minute. With the burst, no minute writes more than 100 kB.
 */
const LOG_BYTES: Rate = { burst: 50_000, perMinute: 50_000 };
/**
 * One full batch every minute, 21 kB, is less than half of what everybody may write. A smaller burst would
 * refuse a full batch for ever.
 *
 * Shares alone would not do: three such addresses want more than there is. So an address that has written
 * lately must also leave room in the common budget for one that was quiet: what two full batches leave of the
 * burst, 8 kB or about ten short lines, so that two senders of full batches do not stand in each other's way.
 */
const SOURCE_LOG_BYTES: Rate = { burst: FULL_BATCH, perMinute: FULL_BATCH };
/**
 * What an address has written lately is remembered this many times over, up to as many full batches, and is
 * forgotten at a tenth of the common rate. It must leave that much in the common budget, and at most the room
 * above: little after a small report, all of it for about a quarter of an hour after a full batch. So addresses
 * that keep sending leave room for a quiet one. This slows a flood down and does not stop it: every new address
 * has its first batch like a quiet one, a full batch of a quiet one may still have to wait, and very many
 * addresses that each wait long enough fill the budget as before.
 */
const REMEMBERED = 4;
/** The limits in use; a test passes smaller ones. */
export const CLIENT_LOG_LIMITS: ClientLogLimits = {
  source: { burst: 10, perMinute: 30 },
  all: { burst: 100, perMinute: 600 },
  sourceBytes: SOURCE_LOG_BYTES,
  bytes: LOG_BYTES,
};

/** Addresses that are remembered. Beyond it the oldest is forgotten, so memory cannot be filled. */
const SOURCES_MAX = 1000;
/** Refused requests are reported together, at most this often: a flood must not fill the log. */
const REFUSED_EVERY_MS = 60_000;

/** A bucket of tokens for each key: what is taken, a request or bytes, comes back with time. */
function limiter({ burst, perMinute }: Rate, ticks: () => number) {
  const buckets = new Map<string, { tokens: number; at: number }>();
  const bucketOf = (key: string) => {
    const at = ticks();
    const bucket = buckets.get(key) ?? { tokens: burst, at };
    // A reading that goes back gives nothing and takes nothing, and no span of time is paid for twice.
    if (at > bucket.at) {
      bucket.tokens = Math.min(burst, bucket.tokens + ((at - bucket.at) * perMinute) / 60_000);
      bucket.at = at;
    }
    if (!buckets.has(key) && buckets.size >= SOURCES_MAX) buckets.delete(buckets.keys().next().value!);
    buckets.set(key, bucket);
    return bucket;
  };
  return {
    /**
     * Takes `amount`, unless less than `keep` would then be left. A refused request takes nothing, and a
     * negative amount gives back what was taken.
     */
    take(key: string, amount = 1, keep = 0): boolean {
      const bucket = bucketOf(key);
      if (bucket.tokens - amount < keep) return false;
      bucket.tokens -= amount;
      return true;
    },
    /** Takes what is there, up to `amount`. */
    spend(key: string, amount: number): void {
      const bucket = bucketOf(key);
      bucket.tokens = Math.max(0, bucket.tokens - amount);
    },
    /** How much has been taken and has not come back. */
    used: (key: string): number => burst - bucketOf(key).tokens,
  };
}

/**
 * Who is asking, for the limit only; it is never logged. The last entry of X-Forwarded-For is the one that our
 * own proxy added. Without a proxy a caller can make it up, which the limits for everybody cover.
 */
function sourceOf(request: Request): string {
  const forwarded = String(request.headers['x-forwarded-for'] ?? '').split(',').at(-1)?.trim();
  return networkOf((forwarded || request.socket.remoteAddress || '').slice(0, 64));
}

/** One subscriber of version 6 has a whole /64 network, so its addresses count as one. */
function networkOf(address: string): string {
  const plain = address.replace(/^\[|\](?::\d+)?$|%.*$/g, '').toLowerCase();
  if (!isIPv6(plain)) return plain;
  const old = /^::ffff:(\d+\.\d+\.\d+\.\d+)$/.exec(plain);
  if (old) return old[1]!;
  // An address of version 4 at the end takes the place of two groups; its value is outside the first four.
  const [head = '', tail] = plain.replace(/\d+\.\d+\.\d+\.\d+$/, '0:0').split('::');
  const groups = (part = '') => part.split(':').filter(Boolean);
  const zeros = tail === undefined ? 0 : 8 - groups(head).length - groups(tail).length;
  return [...groups(head), ...Array<string>(zeros).fill('0'), ...groups(tail)]
    .slice(0, 4)
    .map((group) => parseInt(group, 16).toString(16))
    .join(':');
}

/**
 * The handler of the public log address: limits first, then the format, then one log line per event. `ticks`
 * counts the limits and only goes forward, also when the clock of the machine is set back. `now` is the time of
 * day, which the lines carry.
 */
export function clientLogs(
  tenantOf: (request: Request) => TenantId,
  limits: ClientLogLimits = CLIENT_LOG_LIMITS,
  ticks: () => number = () => performance.now(),
  now: () => number = Date.now,
): RequestHandler {
  const source = limiter(limits.source, ticks);
  const all = limiter(limits.all, ticks);
  const sourceBytes = limiter(limits.sourceBytes ?? SOURCE_LOG_BYTES, ticks);
  const common = limits.bytes ?? LOG_BYTES;
  const bytes = limiter(common, ticks);
  // What each address has written lately, and the room that it then leaves: see SOURCE_LOG_BYTES.
  const lately = limiter({ burst: REMEMBERED * FULL_BATCH, perMinute: common.perMinute / 10 }, ticks);
  const room = Math.max(0, common.burst - 2 * FULL_BATCH);
  // Compressed bodies are refused: a small one can unpack to a very large one.
  const readBody = express.json({ limit: CLIENT_BODY_LIMIT, inflate: false, type: 'application/json' });
  let refused = 0;
  let reportedAt = -REFUSED_EVERY_MS;

  const refuse = (response: Response, status: number, code: ErrorCode) => {
    refused += 1;
    if (ticks() - reportedAt >= REFUSED_EVERY_MS) {
      reportedAt = ticks();
      log.warn({ code: 'CLIENT_LOG_REFUSED', status, count: refused }, 'client.refused');
      refused = 0;
    }
    const problem: Problem = { type: 'about:blank', title: ERROR_TITLES[code], status, code, traceId: newTraceId() };
    response.status(status).type('application/problem+json').send(JSON.stringify(problem));
  };

  // Errors happen before sign-in too: a line without a tenant is worth more than no line.
  const tenantOrNone = (request: Request): TenantId | null => {
    try {
      return tenantOf(request);
    } catch {
      return null;
    }
  };

  return (request, response) => {
    if (request.method !== 'POST') return refuse(response, 404, 'NOT_FOUND');
    // Before the body is read: a flood costs as little as possible. The address of one source is asked
    // first, here and for the bytes below, so that one sender cannot use up the share of everybody.
    const from = sourceOf(request);
    if (!source.take(from) || !all.take('all')) return refuse(response, 429, 'RATE_LIMITED');

    readBody(request, response, (error?: unknown) => {
      if (error) {
        const tooLarge = (error as { status?: number }).status === 413;
        return refuse(response, tooLarge ? 413 : 400, tooLarge ? 'REQUEST_TOO_LARGE' : 'REQUEST_INVALID');
      }
      // This runs after the reader of the body, where a thrown error would end the process.
      try {
        // The page brings its fields inside their limits and hides secrets; this server does not rely on it.
        const batch = clientBatchSchema.safeParse(boundedBatch(request.body));
        if (!batch.success) return refuse(response, 400, 'REQUEST_INVALID');
        // All or nothing: the client keeps a batch that is refused here and sends it later.
        const size = sizeOf(batch.data);
        if (!sourceBytes.take(from, size)) return refuse(response, 429, 'RATE_LIMITED');
        if (!bytes.take('all', size, Math.min(room, lately.used(from)))) {
          // Nothing was written, so the address keeps its share for the next try.
          sourceBytes.take(from, -size);
          return refuse(response, 429, 'RATE_LIMITED');
        }
        lately.spend(from, REMEMBERED * size);
        write(batch.data, tenantOrNone(request), now());
        response.status(204).end();
      } catch {
        refuse(response, 500, 'INTERNAL_ERROR');
      }
    });
  };
}

/**
 * The bytes that the lines of a batch take in the log, rather too many than too few. Numbers can be longer here
 * than in the body (`3e6`), and a permitted batch must still fit in the share of its address.
 */
const sizeOf = ({ events }: ClientBatch) =>
  Math.min(FULL_BATCH, events.reduce((sum, event) => sum + Buffer.byteLength(JSON.stringify(event)) + LINE_OVERHEAD, 0));

function write({ events, sentAt, release, device, browser, language }: ClientBatch, tenantId: TenantId | null, received: number) {
  for (const event of events) {
    const { code, traceId, at, name, message, frames, ...fields } = event;
    // How long ago it happened by the clock of the client, taken from the clock of the server, so that a
    // wrong client clock does not disorder the timeline. An age of more than a week is not believed.
    const age = Math.min(Math.max(sentAt - at, 0), 7 * 24 * 3600 * 1000);
    const error = name && {
      name,
      message: message ?? '(message not recorded)',
      ...(frames && { stack: frames.map((frame) => `    at ${frame.replace(/^(\S+) (.*)$/, '$1 ($2)')}`).join('\n') }),
    };
    log[CLIENT_CODES[code]](
      // The service is set here: a client cannot claim to be the server.
      { ...fields, service: 'web', traceId, tenantId, code, error, release, device, browser, language, occurredAt: new Date(received - age).toISOString() },
      'client.report',
    );
  }
}
