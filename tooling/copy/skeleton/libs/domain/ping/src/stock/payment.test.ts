/**
 * Payment steps with a provider that is slow, down, late, out of order or repeats itself. Nothing changes
 * twice, and money that comes too late is marked to go back.
 */
import { randomUUIDv7 } from 'node:crypto';
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Payment } from '@app/contracts-ping';
import { newTraceId, tenantIdSchema } from '@app/contracts-platform';
import { log, runInContext } from '@app/platform';
import { paymentTimeoutMs, paymentsOn } from './stock.settings.js';
import { asTenant, newKey, startStockSystem } from './stock.testkit.js';
import type { StockSystem } from './stock.testkit.js';

let system: StockSystem;

beforeAll(async () => {
  system = await startStockSystem();
});

beforeEach(async () => {
  system.provider.behaviour = 'succeed';
  await asTenant(() => system.settings.set(paymentsOn.key, true, { who: 'test', reason: 'start' }));
  await asTenant(() => system.settings.set(paymentTimeoutMs.key, 300, { who: 'test', reason: 'start' }));
});

afterAll(async () => {
  await system?.close();
});

async function held(quantity = 1) {
  const item = await asTenant(() => system.stock.createItem({ quantity, priceMinor: 2500, currency: 'EGP' }));
  const hold = await asTenant(() => system.stock.hold(item.id, newKey()));
  return { item, hold };
}
const pay = (holdId: string, key = newKey()) => asTenant(() => system.payments.start(holdId, key));
const deliver = (message: { body: string; signature: string }) => asTenant(() => system.payments.message(message.body, message.signature));
const said = (payment: Payment, status: 'captured' | 'failed' | 'pending', messageId?: string, amountMinor = payment.amountMinor) =>
  system.provider.message(payment.id, status, { amountMinor, currency: payment.currency }, messageId);
const stored = async (id: string) =>
  ((await system.dataSource.query('SELECT state FROM stock_payments WHERE id = $1', [id])) as { state: string }[])[0]?.state;
const holdState = async (id: string) =>
  ((await system.dataSource.query('SELECT state FROM stock_holds WHERE id = $1', [id])) as { state: string }[])[0]?.state;
/** How often the provider took money for one of our payments, whatever key it was asked with. */
const charges = (id: string) => [...system.provider.ledger.values()].filter((entry) => entry.reference === id && entry.status === 'captured').length;

/** The warning about a provider that took other money than it was asked for. */
const differs = (id: string) => [{ code: 'PAYMENT_AMOUNT_DIFFERS', businessId: id }, 'payment.amount_differs'];

describe('a payment', () => {
  it('takes the price of the item once, however often its key is sent', async () => {
    const { hold } = await held();
    const key = newKey();
    const first = await pay(hold.id, key);
    expect(first).toMatchObject({ state: 'captured', amountMinor: 2500, currency: 'EGP' });
    const size = system.provider.ledger.size;
    expect(await pay(hold.id, key)).toEqual(first);
    expect(system.provider.ledger.size).toBe(size);
    expect(await holdState(hold.id)).toBe('paid');
    await expect(pay(hold.id)).rejects.toMatchObject({ code: 'HOLD_ENDED' });
    await expect(pay((await held()).hold.id, key)).rejects.toMatchObject({ code: 'KEY_REUSED' });
  });

  it('pays once when the same key arrives many times at once', async () => {
    const { hold } = await held();
    const key = newKey();
    const before = system.provider.ledger.size;
    const answers = await Promise.all(Array.from({ length: 10 }, () => pay(hold.id, key)));
    expect(new Set(answers.map((answer) => answer.id)).size).toBe(1);
    expect(system.provider.ledger.size).toBe(before + 1);
    expect(await stored(answers[0]!.id)).toBe('captured');
  });

  it('takes the money of one hold once, whatever keys arrive at the same moment', async () => {
    for (let round = 0; round < 15; round += 1) {
      const { hold } = await held();
      const before = system.provider.ledger.size;
      const answers = await Promise.allSettled(Array.from({ length: 8 }, () => pay(hold.id)));
      for (const answer of answers) {
        if (answer.status === 'rejected') expect(['PAYMENT_IN_PROGRESS', 'HOLD_ENDED']).toContain((answer.reason as { code?: string }).code);
      }
      expect(system.provider.ledger.size - before).toBe(1);
    }
  });

  it('takes the money once when a second key was checked before the first payment ended', async () => {
    const { hold } = await held();
    const late = 'key-of-the-slow-second-try';
    // Holds the second request between its checks and its insert, while the first one pays.
    await system.dataSource.query(`CREATE FUNCTION wait_a_little() RETURNS trigger LANGUAGE plpgsql AS
      'BEGIN IF NEW.idempotency_key = ''${late}'' THEN PERFORM pg_sleep(0.5); END IF; RETURN NEW; END'`);
    await system.dataSource.query('CREATE TRIGGER slow_insert BEFORE INSERT ON stock_payments FOR EACH ROW EXECUTE FUNCTION wait_a_little()');
    try {
      const before = system.provider.ledger.size;
      const second = pay(hold.id, late);
      await new Promise((resolve) => setTimeout(resolve, 150));
      await Promise.allSettled([second, pay(hold.id)]);
      expect(system.provider.ledger.size - before).toBe(1);
    } finally {
      await system.dataSource.query('DROP TRIGGER slow_insert ON stock_payments');
      await system.dataSource.query('DROP FUNCTION wait_a_little');
    }
  });

  it('is charged for each tenant, also when two of them send the same key', async () => {
    const key = newKey();
    const paid: Payment[] = [];
    for (let tenant = 0; tenant < 2; tenant += 1) {
      const buy = async () => {
        const item = await system.stock.createItem({ quantity: 1, priceMinor: 2500, currency: 'EGP' });
        return system.payments.start((await system.stock.hold(item.id, key)).id, key);
      };
      paid.push(await runInContext({ tenantId: tenantIdSchema.parse(randomUUIDv7()), traceId: newTraceId() }, buy));
    }
    expect(paid.map((payment) => [payment.state, charges(payment.id)])).toEqual([
      ['captured', 1],
      ['captured', 1],
    ]);
  });

  it('sells nothing when the provider answers at once that it took another amount', async () => {
    const { hold } = await held();
    system.provider.behaviour = 'other_amount';
    const payment = await pay(hold.id);
    expect(payment).toMatchObject({ state: 'refund_due', amountMinor: 2500 });
    expect(await holdState(hold.id)).toBe('held');
  });

  it('asks the provider no more once the hold has ended', async () => {
    const { hold } = await held();
    const key = newKey();
    system.provider.behaviour = 'down';
    const open = await pay(hold.id, key);
    system.provider.behaviour = 'succeed';
    await system.expire(hold.id);
    expect(await pay(hold.id, key)).toEqual(open);
    expect(charges(open.id)).toBe(0);
  });

  it('can be tried again with a new key after a refusal', async () => {
    const { hold } = await held();
    system.provider.behaviour = 'refuse';
    expect((await pay(hold.id)).state).toBe('failed');
    system.provider.behaviour = 'succeed';
    expect((await pay(hold.id)).state).toBe('captured');
  });

  it.each(['slow', 'down'] as const)('stays unknown when the provider is %s, and is settled with the same key', async (behaviour) => {
    const { hold } = await held();
    const key = newKey();
    system.provider.behaviour = behaviour;
    const started = performance.now();
    const first = await pay(hold.id, key);
    expect(first.state).toBe('unknown');
    expect(performance.now() - started).toBeLessThan(3000);
    // A second key would be a second charge: refused while the first is open.
    await expect(pay(hold.id)).rejects.toMatchObject({ code: 'PAYMENT_IN_PROGRESS' });
    system.provider.behaviour = 'succeed';
    expect(await pay(hold.id, key)).toMatchObject({ id: first.id, state: 'captured' });
    expect(charges(first.id)).toBe(1);
  });

  it('starts nothing while payments are off, and still shows what was started', async () => {
    const { hold } = await held();
    const key = newKey();
    system.provider.behaviour = 'down';
    const open = await pay(hold.id, key);
    await asTenant(() => system.settings.set(paymentsOn.key, false, { who: 'test', reason: 'off' }));
    system.provider.behaviour = 'succeed';
    const before = system.provider.ledger.size;
    await expect(pay((await held()).hold.id)).rejects.toMatchObject({ code: 'FEATURE_OFF' });
    expect(await pay(hold.id, key)).toEqual(open);
    expect(system.provider.ledger.size).toBe(before);
    // What the provider already did still arrives.
    expect(await deliver(said(open, 'captured'))).toBe('applied');
    expect(await stored(open.id)).toBe('captured');
  });
});

describe('a provider message', () => {
  async function open() {
    const { item, hold } = await held();
    system.provider.behaviour = 'down';
    const payment = await pay(hold.id);
    system.provider.behaviour = 'succeed';
    return { item, hold, payment };
  }

  it('changes nothing when it comes again, also many at once', async () => {
    const { hold, payment } = await open();
    const message = said(payment, 'captured');
    const results = await Promise.all(Array.from({ length: 10 }, () => deliver(message)));
    expect(results.filter((result) => result === 'applied')).toHaveLength(1);
    expect(results.filter((result) => result === 'repeated')).toHaveLength(9);
    expect([await stored(payment.id), await holdState(hold.id)]).toEqual(['captured', 'paid']);
  });

  it('that the fake sends twice is handled once', async () => {
    const { hold } = await held();
    system.provider.behaviour = 'repeat';
    system.provider.sent.length = 0;
    await pay(hold.id);
    expect(system.provider.sent).toHaveLength(2);
    expect(await deliver(system.provider.sent[0]!)).toBe('applied');
    expect(await deliver(system.provider.sent[1]!)).toBe('repeated');
  });

  it('of an earlier step that arrives late does not undo the end', async () => {
    const { hold, payment } = await open();
    await deliver(said(payment, 'captured'));
    await deliver(said(payment, 'failed'));
    await deliver(said(payment, 'pending'));
    expect([await stored(payment.id), await holdState(hold.id)]).toEqual(['captured', 'paid']);
  });

  it('that says money was taken counts, also after one that said it failed', async () => {
    const { payment } = await open();
    await deliver(said(payment, 'failed'));
    await deliver(said(payment, 'pending'));
    expect(await stored(payment.id)).toBe('failed');
    await deliver(said(payment, 'captured'));
    expect(await stored(payment.id)).toBe('captured');
  });

  it('after the hold ended marks the money to go back and sells nothing', async () => {
    const { item, hold, payment } = await open();
    await system.expire(hold.id);
    // Someone else takes the item first.
    const next = await asTenant(() => system.stock.hold(item.id, newKey()));
    await deliver(said(payment, 'captured'));
    expect([await stored(payment.id), await holdState(hold.id)]).toEqual(['refund_due', 'expired']);
    expect((await pay(next.id)).state).toBe('captured');
    // Also before anyone released the hold.
    const late = await open();
    await system.expire(late.hold.id);
    await deliver(said(late.payment, 'captured'));
    expect(await stored(late.payment.id)).toBe('refund_due');
  });

  it('with another amount buys nothing', async () => {
    const { hold, payment } = await open();
    expect(await deliver(said(payment, 'captured', undefined, payment.amountMinor - 1))).toBe('other_amount');
    expect([await stored(payment.id), await holdState(hold.id)]).toEqual(['refund_due', 'held']);
  });

  it.each([
    { amountMinor: 2499, currency: 'EGP' },
    { amountMinor: 2500, currency: 'USD' },
  ])('that names $amountMinor $currency for an item paid with 2500 EGP is reported, and the sale stays', async (money) => {
    const { hold } = await held();
    const payment = await pay(hold.id);
    expect(payment.state).toBe('captured');
    const warned = vi.spyOn(log, 'warn');
    try {
      // The same money again is no news.
      expect(await deliver(said(payment, 'captured'))).toBe('applied');
      expect(warned).not.toHaveBeenCalled();
      const message = system.provider.message(payment.id, 'captured', money);
      expect(await deliver(message)).toBe('other_amount');
      expect(warned.mock.calls).toEqual([differs(payment.id)]);
      expect(await deliver(message)).toBe('repeated');
      expect([await stored(payment.id), await holdState(hold.id)]).toEqual(['captured', 'paid']);
    } finally {
      warned.mockRestore();
    }
  });

  it('that overtakes a direct answer with another amount does not hide it', async () => {
    const { hold } = await held();
    const warned = vi.spyOn(log, 'warn');
    const answer = system.provider.charge.bind(system.provider);
    // The message is handled while the call to the provider still waits.
    const overtaken = vi.spyOn(system.provider, 'charge').mockImplementation(async (request, signal) => {
      const result = await answer(request, signal);
      await deliver(system.provider.message(request.reference, 'captured', { amountMinor: 2500, currency: 'EGP' }));
      return result;
    });
    try {
      system.provider.behaviour = 'other_amount';
      const payment = await pay(hold.id);
      expect(payment.state).toBe('captured');
      expect(warned.mock.calls).toEqual([differs(payment.id)]);
    } finally {
      overtaken.mockRestore();
      warned.mockRestore();
    }
  });

  it('with a wrong signature or a changed body is refused', async () => {
    const { payment } = await open();
    const message = said(payment, 'captured');
    expect(await deliver({ ...message, signature: 'a'.repeat(64) })).toBe('refused');
    expect(await deliver({ ...message, body: message.body.replace('captured', 'failed') })).toBe('refused');
    expect(await stored(payment.id)).toBe('unknown');
    expect(await deliver(message)).toBe('applied');
  });

  it('about a payment we do not know can be sent again later', async () => {
    const stranger = system.provider.message(newKey(), 'captured', { amountMinor: 1, currency: 'EGP' }, 'stranger-1');
    expect(await deliver(stranger)).toBe('unknown_payment');
    expect(await deliver(stranger)).toBe('unknown_payment');
  });
});
