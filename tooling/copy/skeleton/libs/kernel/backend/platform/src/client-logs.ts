/**
 * The log address of pages and other clients. It is public: anybody can post to it, so it limits how often and
 * how much, takes only the exact format, and writes each line as the word of a client, never as a fact. It
 * stores nothing and answers without content. Its limits are counted in the memory of one API process.
 */
import express from 'express';
import type { Request, RequestHandler, Response } from 'express';
import { CLIENT_BODY_LIMIT, CLIENT_CODES, ERROR_TITLES, clientBatchSchema, newTraceId } from '@app/contracts-platform';
import type { ClientBatch, ErrorCode, Problem, TenantId } from '@app/contracts-platform';
import { runInContext } from './context.js';
import { log } from './log.js';

/** How many requests may come: `burst` at once, then `perMinute`. */
export interface Rate {
  burst: number;
  perMinute: number;
}
export interface ClientLogLimits {
  /** For one address. */
  source: Rate;
  /** For everybody together, which holds even when the address is made up. */
  all: Rate;
}
export const CLIENT_LOG_LIMITS: ClientLogLimits = { source: { burst: 10, perMinute: 30 }, all: { burst: 100, perMinute: 600 } };

/** Addresses that are remembered. Beyond it the oldest is forgotten, so memory cannot be filled. */
const SOURCES_MAX = 1000;
/** Refused requests are reported together, at most this often: a flood must not fill the log. */
const REFUSED_EVERY_MS = 60_000;

/** A bucket of tokens for each key: a request takes one, and they come back with time. */
function limiter({ burst, perMinute }: Rate, now: () => number) {
  const buckets = new Map<string, { tokens: number; at: number }>();
  return (key: string): boolean => {
    const at = now();
    const bucket = buckets.get(key) ?? { tokens: burst, at };
    bucket.tokens = Math.min(burst, bucket.tokens + ((at - bucket.at) * perMinute) / 60_000);
    bucket.at = at;
    if (!buckets.has(key) && buckets.size >= SOURCES_MAX) buckets.delete(buckets.keys().next().value!);
    buckets.set(key, bucket);
    if (bucket.tokens < 1) return false;
    bucket.tokens -= 1;
    return true;
  };
}

/**
 * Who is asking, for the limit only; it is never logged. The last entry of X-Forwarded-For is the one that our
 * own proxy added. Without a proxy a caller can make it up, which the limit for everybody covers.
 */
function sourceOf(request: Request): string {
  const forwarded = String(request.headers['x-forwarded-for'] ?? '').split(',').at(-1)?.trim();
  return (forwarded || request.socket.remoteAddress || '').slice(0, 64);
}

export function clientLogs(
  tenantOf: (request: Request) => TenantId,
  limits: ClientLogLimits = CLIENT_LOG_LIMITS,
  now: () => number = Date.now,
): RequestHandler {
  const source = limiter(limits.source, now);
  const all = limiter(limits.all, now);
  // Compressed bodies are refused: a small one can unpack to a very large one.
  const readBody = express.json({ limit: CLIENT_BODY_LIMIT, inflate: false, type: 'application/json' });
  let refused = 0;
  let reportedAt = -REFUSED_EVERY_MS;

  const refuse = (response: Response, status: number, code: ErrorCode) => {
    refused += 1;
    if (now() - reportedAt >= REFUSED_EVERY_MS) {
      reportedAt = now();
      log.warn({ code: 'CLIENT_LOG_REFUSED', status, count: refused }, 'client.refused');
      refused = 0;
    }
    const problem: Problem = { type: 'about:blank', title: ERROR_TITLES[code], status, code, traceId: newTraceId() };
    response.status(status).type('application/problem+json').send(JSON.stringify(problem));
  };

  return (request, response) => {
    if (request.method !== 'POST') return refuse(response, 404, 'NOT_FOUND');
    // Before the body is read: a flood costs as little as possible. The address of one source is asked
    // first, so that one sender cannot use up the share of everybody.
    if (!source(sourceOf(request)) || !all('all')) return refuse(response, 429, 'RATE_LIMITED');

    readBody(request, response, (error?: unknown) => {
      if (error) {
        const tooLarge = (error as { status?: number }).status === 413;
        return refuse(response, tooLarge ? 413 : 400, tooLarge ? 'REQUEST_TOO_LARGE' : 'REQUEST_INVALID');
      }
      const batch = clientBatchSchema.safeParse(request.body);
      if (!batch.success) return refuse(response, 400, 'REQUEST_INVALID');
      write(batch.data, tenantOf(request), now());
      response.status(204).end();
    });
  };
}

function write({ events, sentAt, release, device, browser, language }: ClientBatch, tenantId: TenantId, received: number) {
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
    runInContext({ traceId, tenantId }, () =>
      log[CLIENT_CODES[code]](
        // The service is set here: a client cannot claim to be the server.
        { ...fields, service: 'web', code, error, release, device, browser, language, occurredAt: new Date(received - age).toISOString() },
        'client.report',
      ),
    );
  }
}
