/**
 * The daily matching: our payments against the list of the provider, as one function on two lists. It only
 * reads and compares; fetching the lists, running it each day and settling a difference are other work.
 */

/** One payment in either of the two lists. */
export interface MoneyRecord {
  /** Our payment ID, on both sides. */
  reference: string;
  /**
   * `captured`: money was taken. `refund_due`: taken and to be given back. `refunded`, in the list of the
   * provider: taken and given back in full. Anything else: no money moved.
   */
  state: string;
  amountMinor: number;
  currency: string;
}

/** Something a person has to look at. */
export interface Difference {
  reference: string;
  kind: 'only_theirs' | 'only_ours' | 'amount' | 'refund_due' | 'listed_twice';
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
  const [mine, provider] = [index(ours), index(theirs)];
  for (const reference of new Set([...mine.keys(), ...provider.keys()])) {
    const [our, their] = [mine.get(reference), provider.get(reference)];
    // Settled: we owed it, and it went back. Our own list has no state for that and says `refund_due` for good.
    if (our?.state === 'refund_due' && their?.state === 'refunded') continue;
    if (tookMoney(their) && !tookMoney(our)) found.push({ reference, kind: 'only_theirs' });
    else if (tookMoney(our) && !tookMoney(their)) found.push({ reference, kind: 'only_ours' });
    else if (our && their && tookMoney(our) && (our.amountMinor !== their.amountMinor || our.currency !== their.currency)) {
      found.push({ reference, kind: 'amount' });
    }
    if (our?.state === 'refund_due' && tookMoney(their)) found.push({ reference, kind: 'refund_due' });
  }
  return found;
}
