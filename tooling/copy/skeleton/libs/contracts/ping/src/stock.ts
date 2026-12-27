/**
 * What the sample of limited stock accepts and returns, and the message of its payment provider. Money is a
 * whole number of minor units with its currency, never a fraction. It holds no behaviour.
 */
import { z } from 'zod';

/** Largest amount or count that is accepted: far below the largest whole number a browser can hold. */
const MAX_AMOUNT = 1_000_000_000_000;

/** An amount of money in minor units, at least one. */
export const amountSchema = z.int().min(1).max(MAX_AMOUNT);
/** Three capital letters, as in ISO 4217. It does not check that the currency exists. */
export const currencySchema = z.string().regex(/^[A-Z]{3}$/);

/** Body of POST /api/v1/stock/items. */
export const createItemSchema = z.strictObject({
  quantity: z.int().min(0).max(1_000_000),
  priceMinor: amountSchema,
  currency: currencySchema,
});
/** A checked request for a new item. */
export type CreateItem = z.infer<typeof createItemSchema>;

/** Body of POST /api/v1/stock/holds. */
export const createHoldSchema = z.strictObject({ itemId: z.uuid() });

/** The `Idempotency-Key` header: one new key for each new step, the same one for every retry of it. */
export const idempotencyKeySchema = z.string().regex(/^[A-Za-z0-9_-]{16,100}$/);

/** An item of limited stock as the API returns it. */
export interface StockItem {
  id: string;
  total: number;
  /** Null while the owner has switched the count off. */
  remaining: number | null;
  priceMinor: number;
  currency: string;
}

/** A claim of a buyer on one item, which ends at `expiresAt` unless it is paid. */
export interface Hold {
  id: string;
  itemId: string;
  state: 'held' | 'paid' | 'expired';
  expiresAt: string;
}

/** One attempt to pay for a hold. */
export interface Payment {
  id: string;
  holdId: string;
  /** `unknown`: the provider did not answer. `refund_due`: money arrived that must go back. */
  state: 'started' | 'unknown' | 'pending' | 'captured' | 'failed' | 'refund_due';
  amountMinor: number;
  currency: string;
}

/** A message that the payment provider sends about one payment; `reference` is our payment ID. */
export const providerMessageSchema = z.strictObject({
  messageId: z.string().min(1).max(100),
  reference: z.uuid(),
  status: z.enum(['captured', 'failed', 'pending']),
  amountMinor: amountSchema,
  currency: currencySchema,
});
/** A checked message of the payment provider. */
export type ProviderMessage = z.infer<typeof providerMessageSchema>;
