/**
 * A payment provider that lives in this process, for local work and tests. It can succeed, refuse, be slow,
 * be down, take another amount than it was asked for, or send its message twice. Its messages wait in
 * `sent` until someone delivers them. It moves no money, and its signing secret is made new at each start.
 */
import { createHmac, randomBytes, randomUUID, timingSafeEqual } from 'node:crypto';
import { providerMessageSchema } from '@app/contracts-ping';
import type { ProviderMessage } from '@app/contracts-ping';
import { PaymentProvider, ProviderMessageRefused } from '../payment-provider.js';
import type { ChargeRequest, ChargeResult } from '../payment-provider.js';

/** How the fake provider answers the next charge. */
export type FakeBehaviour = 'succeed' | 'refuse' | 'slow' | 'down' | 'other_amount' | 'repeat';

/** The provider of local work and tests; see the head of this file. */
export class FakePaymentProvider extends PaymentProvider {
  behaviour: FakeBehaviour = 'succeed';
  readonly sent: { body: string; signature: string }[] = [];
  /** What was charged, by idempotency key: the other list of the daily matching. */
  readonly ledger = new Map<string, ChargeRequest & { status: ChargeResult['status'] }>();
  private readonly secret = randomBytes(32);

  async charge(request: ChargeRequest, signal: AbortSignal): Promise<ChargeResult> {
    if (this.behaviour === 'down') throw new Error('The payment provider is down');
    let entry = this.ledger.get(request.idempotencyKey);
    if (!entry) {
      const amountMinor = this.behaviour === 'other_amount' ? request.amountMinor - 1 : request.amountMinor;
      entry = { ...request, amountMinor, status: this.behaviour === 'refuse' ? 'refused' : 'captured' };
      this.ledger.set(request.idempotencyKey, entry);
      const message = this.message(entry.reference, entry.status === 'captured' ? 'captured' : 'failed', entry);
      this.sent.push(message);
      if (this.behaviour === 'repeat') this.sent.push(message);
    }
    // Slow: the money is taken, and the answer does not come in time.
    if (this.behaviour === 'slow') await new Promise((_resolve, reject) => signal.addEventListener('abort', () => reject(new Error('aborted'))));
    return { status: entry.status, amountMinor: entry.amountMinor, currency: entry.currency };
  }

  /** A signed message as this provider would send it. */
  message(reference: string, status: ProviderMessage['status'], money: { amountMinor: number; currency: string }, messageId: string = randomUUID()) {
    const body = JSON.stringify({ messageId, reference, status, amountMinor: money.amountMinor, currency: money.currency });
    return { body, signature: this.sign(body) };
  }

  readMessage(body: string, signature: string): ProviderMessage {
    const expected = Buffer.from(this.sign(body));
    const given = Buffer.from(signature);
    if (given.length !== expected.length || !timingSafeEqual(given, expected)) throw new ProviderMessageRefused('The signature is wrong');
    let value: unknown;
    try {
      value = JSON.parse(body);
    } catch {
      throw new ProviderMessageRefused('The message is not JSON');
    }
    const message = providerMessageSchema.safeParse(value);
    if (!message.success) throw new ProviderMessageRefused('The message has the wrong form');
    return message.data;
  }

  private sign(body: string): string {
    return createHmac('sha256', this.secret).update(body).digest('hex');
  }
}
