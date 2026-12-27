/**
 * The one way to the payment provider. The sample knows this shape only; each real provider is an adapter of
 * it in `adapters/`, and lint refuses a provider anywhere else. It talks to nobody itself.
 */
import type { ProviderMessage } from '@app/contracts-ping';

/** What is asked of the provider for one payment. */
export interface ChargeRequest {
  /** Our payment ID, which the provider puts into its messages. */
  reference: string;
  /** Unique over all tenants. The provider must charge one time for one key, however often it is asked. */
  idempotencyKey: string;
  amountMinor: number;
  currency: string;
}

/** The direct answer of the provider. */
export interface ChargeResult {
  status: 'captured' | 'refused' | 'pending';
  /**
   * The money as the provider states it, which an adapter reads from its answer and never copies from the
   * request: with `captured` it is compared with what we asked for.
   */
  amountMinor: number;
  currency: string;
}

/** What every adapter of a payment provider does. */
export abstract class PaymentProvider {
  /** Takes the money. An error or no answer means "not known", never "not charged". */
  abstract charge(request: ChargeRequest, signal: AbortSignal): Promise<ChargeResult>;
  /** Checks the signature and the form of a message of the provider; throws `ProviderMessageRefused`. */
  abstract readMessage(body: string, signature: string): ProviderMessage;
}

/** A message with a wrong signature or a wrong form; nothing of it is used. */
export class ProviderMessageRefused extends Error {
  override name = 'ProviderMessageRefused';
}

/** The provider did not answer in time, so it is not known whether money was taken. */
export class ProviderTimeout extends Error {
  override name = 'ProviderTimeout';
}

/** Waits `ms` at most, also for an adapter that ignores the signal it is given. */
export async function withTimeLimit<Result>(ms: number, work: (signal: AbortSignal) => Promise<Result>): Promise<Result> {
  const limit = new AbortController();
  let timer: NodeJS.Timeout | undefined;
  const late = new Promise<never>((_resolve, reject) => {
    timer = setTimeout(() => {
      limit.abort();
      reject(new ProviderTimeout(`No answer within ${ms} ms`));
    }, ms);
  });
  try {
    return await Promise.race([work(limit.signal), late]);
  } finally {
    clearTimeout(timer);
  }
}
