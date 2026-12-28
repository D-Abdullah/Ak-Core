/**
 * Signs a message that we send and checks one that arrives, in the form of Standard Webhooks 1.0.0:
 * HMAC-SHA256 over `id.timestamp.body`, where the body is the bytes as they were sent. Uses node:crypto only.
 * A provider with a form of its own is read as its documents say; the order of the checks stays.
 */
import { createHmac, timingSafeEqual } from 'node:crypto';

/** How far the clock of the sender may be from ours, in either direction. */
export const TOLERANCE_SECONDS = 300;

/** No dot: the dot separates the signed parts. */
const MESSAGE_ID = /^[A-Za-z0-9_-]{1,200}$/;

/** The three headers, as they arrived: `webhook-id`, `webhook-timestamp`, `webhook-signature`. */
export interface SignedHeaders {
  id: unknown;
  timestamp: unknown;
  signature: unknown;
}

/**
 * The signed headers from `request.headersDistinct`: each must have arrived exactly once. One signature header may
 * still hold several signatures, while a secret is replaced.
 */
export function signedHeaders(distinct: Record<string, string[] | undefined>): SignedHeaders {
  const one = (name: string) => (distinct[name]?.length === 1 ? distinct[name][0] : undefined);
  return { id: one('webhook-id'), timestamp: one('webhook-timestamp'), signature: one('webhook-signature') };
}

/** What the check found. `reason` is for the log, never for the sender. */
export type Verdict = { ok: true; id: string } | { ok: false; reason: 'headers' | 'too_old' | 'too_new' | 'signature' };

/** The bytes of a secret. A badly set secret throws: it is our fault, not a wrong signature. */
export function secretKey(secret: string): Buffer {
  const text = secret.startsWith('whsec_') ? secret.slice('whsec_'.length) : '';
  const key = Buffer.from(text, 'base64');
  // Decoding skips what does not fit, so the key is encoded again and compared, with and without padding.
  const canonical = key.toString('base64');
  if ((text !== canonical && text !== canonical.replace(/=+$/, '')) || key.length < 24) throw new Error('A webhook secret is whsec_ and base64 of 24 bytes or more');
  return key;
}

function mac(key: Buffer, id: string, timestamp: string, body: Uint8Array): Buffer {
  return createHmac('sha256', key).update(`${id}.${timestamp}.`).update(body).digest();
}

/** The headers of one attempt. A retry keeps the ID and gets a new time. Two secrets while one is replaced. */
export function sign(secrets: string[], id: string, nowSeconds: number, body: Uint8Array): Record<string, string> {
  if (secrets.length === 0 || !MESSAGE_ID.test(id)) throw new Error('A message needs a secret and an ID without dots or spaces');
  const timestamp = String(Math.floor(nowSeconds));
  const signatures = secrets.map((secret) => `v1,${mac(secretKey(secret), id, timestamp, body).toString('base64')}`);
  return { 'webhook-id': id, 'webhook-timestamp': timestamp, 'webhook-signature': signatures.join(' ') };
}

/** Checks the time and the signature. It does not know whether the message was seen before. */
export function verify(secrets: string[], headers: SignedHeaders, body: Uint8Array, nowSeconds: number): Verdict {
  const keys = secrets.map(secretKey);
  if (keys.length === 0) throw new Error('No secret: nothing can be checked');
  const { id, timestamp, signature } = headers;
  if (typeof id !== 'string' || !MESSAGE_ID.test(id) || typeof timestamp !== 'string' || !/^\d{1,12}$/.test(timestamp) || typeof signature !== 'string') {
    return { ok: false, reason: 'headers' };
  }
  const age = Math.floor(nowSeconds) - Number(timestamp);
  if (age > TOLERANCE_SECONDS) return { ok: false, reason: 'too_old' };
  if (age < -TOLERANCE_SECONDS) return { ok: false, reason: 'too_new' };
  const given = signature
    .split(' ')
    .filter((part) => part.startsWith('v1,'))
    .map((part) => Buffer.from(part.slice(3), 'base64'));
  const matches = keys.some((key) => {
    const expected = mac(key, id, timestamp, body);
    // timingSafeEqual throws on another length, so the length is compared first.
    return given.some((candidate) => candidate.length === expected.length && timingSafeEqual(candidate, expected));
  });
  return matches ? { ok: true, id } : { ok: false, reason: 'signature' };
}

/** Where accepted messages are remembered. */
export interface Inbox {
  /**
   * In one transaction: stores the ID (unique for tenant and provider) with the text of the body, and puts the
   * work into the outbox. `repeated` when the ID is stored already. It throws when nothing was stored.
   */
  accept(id: string, text: string): Promise<'accepted' | 'repeated'>;
}

/** What to answer. Every 2xx tells the sender to stop sending this message. */
export type Answer =
  | { status: 200; result: 'accepted' | 'repeated' }
  | { status: 400; result: 'no_body' | 'wrong_form' }
  | { status: 401; result: 'headers' | 'too_old' | 'too_new' | 'signature' };

/**
 * The receiving side in its order: raw bytes, signature and time, form, then remember. `fits` says whether the
 * parsed body has the shape of the contract. Nothing that fails a check is remembered.
 */
export async function receive(
  secrets: string[],
  headers: SignedHeaders,
  body: unknown,
  nowSeconds: number,
  fits: (value: unknown) => boolean,
  inbox: Inbox,
): Promise<Answer> {
  if (body === undefined) return { status: 400, result: 'no_body' };
  // A parsed object here means the raw reader is not set for this path. An error makes the sender try again.
  if (!(body instanceof Uint8Array)) throw new Error('The webhook address did not get the raw body');
  const verdict = verify(secrets, headers, body, nowSeconds);
  if (!verdict.ok) return { status: 401, result: verdict.reason };
  let text: string;
  let value: unknown;
  try {
    text = new TextDecoder('utf-8', { fatal: true }).decode(body);
    value = JSON.parse(text);
  } catch {
    return { status: 400, result: 'wrong_form' };
  }
  if (!fits(value)) return { status: 400, result: 'wrong_form' };
  return { status: 200, result: await inbox.accept(verdict.id, text) };
}
