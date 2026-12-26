/**
 * The payment steps: start one, hear from the provider, and settle what both say. Every step can be repeated
 * or arrive late or out of order and changes nothing twice. Money that arrives for a hold that has ended is
 * never turned into a sale: the payment is marked `refund_due`. It does not refund by itself.
 */
import { randomUUIDv7 } from 'node:crypto';
import { Injectable, NotFoundException } from '@nestjs/common';
import { DataSource } from 'typeorm';
import type { EntityManager } from 'typeorm';
import type { Payment, ProviderMessage } from '@app/contracts-ping';
import { log, Refused, RuntimeSettings, stillRunning, timed, tenantRows, violatedConstraint } from '@app/platform';
import { PaymentProvider, ProviderMessageRefused, withTimeLimit } from './payment-provider.js';
import type { ChargeResult } from './payment-provider.js';
import { HoldRow, PaymentRow, ProviderMessageRow, StockItemRow } from './stock.entity.js';
import { paymentsOn, paymentTimeoutMs } from './stock.settings.js';

/**
 * What a message of the provider did. `other_amount`: it was handled, and the money taken is not the money
 * asked for. It never makes a sale and never undoes one; a person has to look at it.
 */
export type MessageResult = 'applied' | 'other_amount' | 'repeated' | 'unknown_payment' | 'refused';

/** What the provider says about a payment. `refused` is its word for a failed charge. */
type Outcome = 'captured' | 'failed' | 'refused' | 'pending';

interface Money {
  amountMinor: number;
  currency: string;
}

/** The states in which the provider can still be asked: it has not told us the end. */
const UNSETTLED: Payment['state'][] = ['started', 'unknown'];

class UnknownPayment extends Error {}

/** The rules of paying for a hold. */
@Injectable()
export class PaymentService {
  constructor(
    private readonly dataSource: DataSource,
    private readonly settings: RuntimeSettings,
    private readonly provider: PaymentProvider,
  ) {}

  /**
   * Pays a running hold at the price of its item. The same key returns the same payment, and asks the
   * provider again (as the same charge) only while its answer is missing and the hold still runs: asking for a
   * hold that has ended could take money that buys nothing.
   */
  async start(holdId: string, key: string): Promise<Payment> {
    const before = await this.byKey(key, holdId);
    const on = await this.settings.isOn(paymentsOn);
    if (before) {
      const again = on && UNSETTLED.includes(before.state) && (await this.running(this.dataSource.manager, holdId));
      return again ? this.charge(before) : toPayment(before);
    }
    if (!on) throw new Refused('FEATURE_OFF');

    let row: Omit<PaymentRow, 'tenantId'>;
    try {
      // Saved and committed before the provider is asked: whatever happens next, we know that we asked.
      row = await timed('db.transaction', 'payment.open', () => this.dataSource.transaction((manager) => this.open(manager, holdId, key)));
    } catch (error) {
      // A request with the same key may have been first; it is then the answer to this one too.
      const twin = await this.byKey(key, holdId);
      if (twin) return toPayment(twin);
      if (violatedConstraint(error) === 'ux_stock_payments_open') throw new Refused('PAYMENT_IN_PROGRESS');
      throw error;
    }
    log.info({ businessId: row.id }, 'payment.started');
    return this.charge(row);
  }

  /**
   * Writes a new payment while the hold is locked. Without the lock, a second request could see the hold as
   * unpaid, wait, and charge after the first one has paid it.
   */
  private async open(manager: EntityManager, holdId: string, key: string): Promise<Omit<PaymentRow, 'tenantId'>> {
    const hold = await tenantRows(manager, HoldRow).one({ id: holdId }, true);
    if (!hold) throw new NotFoundException();
    if (!(await this.running(manager, holdId))) throw new Refused('HOLD_ENDED');
    const item = (await tenantRows(manager, StockItemRow).one({ id: hold.itemId }))!;
    const row: Omit<PaymentRow, 'tenantId'> = {
      id: randomUUIDv7(),
      holdId,
      idempotencyKey: key,
      amountMinor: item.priceMinor,
      currency: item.currency,
      state: 'started',
    };
    await tenantRows(manager, PaymentRow).insert(row);
    return row;
  }

  private async running(manager: EntityManager, holdId: string): Promise<boolean> {
    return (await tenantRows(manager, HoldRow).one({ id: holdId, state: 'held', expiresAt: stillRunning() })) !== null;
  }

  /** Handles one message of the provider. Safe to call again with the same message. */
  async message(body: string, signature: string): Promise<MessageResult> {
    let message: ProviderMessage;
    try {
      message = this.provider.readMessage(body, signature);
    } catch (error) {
      if (!(error instanceof ProviderMessageRefused)) throw error;
      log.warn({ code: 'PROVIDER_MESSAGE_REFUSED', error }, 'payment.message_refused');
      return 'refused';
    }
    try {
      const asked = await timed('db.transaction', 'payment.message', () =>
        this.dataSource.transaction(async (manager) => {
          // Remembered in the same transaction as its effect: both happen or neither.
          await tenantRows(manager, ProviderMessageRow).insert({ messageId: message.messageId, paymentId: message.reference });
          return this.apply(manager, message.reference, message.status, message);
        }),
      );
      return asked ? 'applied' : 'other_amount';
    } catch (error) {
      if (violatedConstraint(error) === 'pk_stock_provider_messages') return 'repeated';
      // Not remembered, so that the provider can send it again later.
      if (error instanceof UnknownPayment) return 'unknown_payment';
      throw error;
    }
  }

  private async charge(row: Omit<PaymentRow, 'tenantId'>): Promise<Payment> {
    const limit = await this.settings.integer(paymentTimeoutMs);
    let answer: ChargeResult;
    try {
      // The provider has one space of keys for all our tenants, and the key of a client is unique in its
      // tenant only. Our own ID is unique everywhere and stays the same when the payment is tried again.
      const request = { reference: row.id, idempotencyKey: row.id, amountMinor: row.amountMinor, currency: row.currency };
      answer = await timed('provider.call', 'payment', () => withTimeLimit(limit, (signal) => this.provider.charge(request, signal)));
    } catch (error) {
      // No answer is not a "no": the money may be taken. It stays open until the provider says.
      await tenantRows(this.dataSource.manager, PaymentRow).update({ id: row.id, state: 'started' }, { state: 'unknown' });
      log.warn({ code: 'PAYMENT_UNKNOWN', businessId: row.id, error }, 'payment.no_answer');
      return this.read(row.id);
    }
    await timed('db.transaction', 'payment.settle', () => this.dataSource.transaction((manager) => this.apply(manager, row.id, answer.status, answer)));
    return this.read(row.id);
  }

  /**
   * Moves a payment on, for the direct answer and for a message alike. A payment whose money was taken never
   * moves again, "failed" and "pending" never replace it, and "pending" never replaces "failed". Returns
   * false when the provider took other money than we asked for; that is reported in every state, because the
   * first answer about taken money decides the sale and a later one could contradict it.
   */
  private async apply(manager: EntityManager, id: string, outcome: Outcome, money: Money): Promise<boolean> {
    const payments = tenantRows(manager, PaymentRow);
    const known = await payments.one({ id });
    if (!known) throw new UnknownPayment();
    // The hold first and the payment second, the order in which `open` takes them: no deadlock.
    await tenantRows(manager, HoldRow).one({ id: known.holdId }, true);
    const payment = (await payments.one({ id }, true))!;
    const asked = outcome !== 'captured' || (money.amountMinor === payment.amountMinor && money.currency === payment.currency);
    if (!asked) log.warn({ code: 'PAYMENT_AMOUNT_DIFFERS', businessId: id }, 'payment.amount_differs');
    if (payment.state === 'captured' || payment.state === 'refund_due') return asked;

    if (outcome === 'pending') {
      if (UNSETTLED.includes(payment.state)) await payments.update({ id }, { state: 'pending' });
      return asked;
    }
    if (outcome !== 'captured') {
      await payments.update({ id }, { state: 'failed' });
      return asked;
    }
    // Money was taken, whatever we thought before. It buys the item only at the price asked and in time.
    const sold = asked && (await tenantRows(manager, HoldRow).update({ id: payment.holdId, state: 'held', expiresAt: stillRunning() }, { state: 'paid' })) === 1;
    await payments.update({ id }, { state: sold ? 'captured' : 'refund_due' });
    if (sold) log.info({ businessId: id }, 'payment.captured');
    else log.warn({ code: 'PAYMENT_REFUND_DUE', businessId: id }, 'payment.refund_due');
    return asked;
  }

  private async byKey(key: string, holdId: string): Promise<PaymentRow | undefined> {
    const row = await tenantRows(this.dataSource.manager, PaymentRow).one({ idempotencyKey: key });
    if (!row) return undefined;
    if (row.holdId !== holdId) throw new Refused('KEY_REUSED');
    return row;
  }

  private async read(id: string): Promise<Payment> {
    return toPayment((await tenantRows(this.dataSource.manager, PaymentRow).one({ id }))!);
  }
}

function toPayment(row: Omit<PaymentRow, 'tenantId'>): Payment {
  return { id: row.id, holdId: row.holdId, state: row.state, amountMinor: row.amountMinor, currency: row.currency };
}
