/**
 * The daily matching: our payments against the list of the provider, as one function on two lists. It only
 * reads and compares; fetching the lists, running it each day and settling a difference are other work.
 */

/** One row of either list: a payment, or, in the list of the provider only, one refund of it. */
export interface MoneyRecord {
  /** Our payment ID, on both sides. */
  reference: string;
  /**
   * `captured`: money was taken. `refund_due`: taken and to be given back. `refunded`, in the list of the
   * provider: one refund, of all or a part, and `amountMinor` is what it gave back. Anything else: no money
   * moved.
   */
  state: string;
  amountMinor: number;
  currency: string;
  /** The ID that the provider gave a refund. Without it, two refunds of one payment cannot be told apart. */
  refundId?: string;
}

/** Something a person has to look at. */
export interface Difference {
  reference: string;
  kind: 'only_theirs' | 'only_ours' | 'amount' | 'refund_due' | 'listed_twice' | 'refund_amount';
  /** With `refund_amount`, in one currency: what has to go back by our record, and what the provider gave back. */
  refund?: { currency: string; ourMinor: number; theirMinor: number };
}

const tookMoney = (record: MoneyRecord | undefined) => record?.state === 'captured' || record?.state === 'refund_due';

/** Compares our payments with those of the provider and returns what differs. It changes nothing. */
export function reconcile(ours: readonly MoneyRecord[], theirs: readonly MoneyRecord[]): Difference[] {
  const found: Difference[] = [];
  const index = (records: readonly MoneyRecord[]) => {
    const map = new Map<string, MoneyRecord>();
    for (const record of records) {
      if (!Number.isSafeInteger(record.amountMinor)) throw new Error(`Amounts are whole minor units: ${record.reference}`);
      if (map.has(record.reference)) found.push({ reference: record.reference, kind: 'listed_twice' });
      // Of two rows with one reference, the one where money moved is compared.
      if (!tookMoney(map.get(record.reference))) map.set(record.reference, record);
    }
    return map;
  };
  /** What the provider gave back of each payment, summed up for each currency. */
  const sumRefunds = (records: readonly MoneyRecord[]) => {
    const sums = new Map<string, Map<string, number>>();
    const seen = new Set<string>();
    for (const { reference, refundId, amountMinor, currency } of records) {
      const ofPayment = sums.get(reference) ?? new Map<string, number>();
      const sum = (ofPayment.get(currency) ?? 0) + amountMinor;
      if (!Number.isSafeInteger(amountMinor) || amountMinor <= 0 || !Number.isSafeInteger(sum)) {
        throw new Error(`A refund is a positive number of whole minor units: ${reference}`);
      }
      const row = JSON.stringify([reference, refundId]);
      if (seen.has(row)) found.push({ reference, kind: 'listed_twice' });
      else sums.set(reference, ofPayment.set(currency, sum));
      seen.add(row);
    }
    return sums;
  };
  const [mine, provider] = [index(ours), index(theirs.filter((record) => record.state !== 'refunded'))];
  const refunds = sumRefunds(theirs.filter((record) => record.state === 'refunded'));
  for (const reference of new Set([...mine.keys(), ...provider.keys(), ...refunds.keys()])) {
    const [our, their, back] = [mine.get(reference), provider.get(reference), refunds.get(reference)];
    if (tookMoney(their) && !tookMoney(our)) found.push({ reference, kind: 'only_theirs' });
    // A refund says that the provider took the money, also when its list has no row for the charge.
    else if (tookMoney(our) && !tookMoney(their) && !back) found.push({ reference, kind: 'only_ours' });
    else if (our && their && tookMoney(our) && tookMoney(their) && (our.amountMinor !== their.amountMinor || our.currency !== their.currency)) {
      found.push({ reference, kind: 'amount' });
    }
    if (!back) {
      if (our?.state === 'refund_due' && tookMoney(their)) found.push({ reference, kind: 'refund_due' });
      continue;
    }
    // A sale of which all went back: we count money that we no longer have.
    if (our?.state === 'captured' && back.size === 1 && back.get(our.currency) === our.amountMinor) {
      found.push({ reference, kind: 'only_ours' });
      continue;
    }
    // Of a sale nothing is to go back. Of any other payment of ours, all of it, if the money was taken. Our
    // own list has no state for "it went back" and says `refund_due` for good.
    const due = our?.state === 'captured' ? undefined : our;
    for (const currency of new Set([...(due ? [due.currency] : []), ...back.keys()])) {
      const ourMinor = due?.currency === currency ? due.amountMinor : 0;
      const theirMinor = back.get(currency) ?? 0;
      if (ourMinor !== theirMinor) found.push({ reference, kind: 'refund_amount', refund: { currency, ourMinor, theirMinor } });
    }
  }
  return found;
}
