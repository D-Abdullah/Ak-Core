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
  /**
   * Whole minor units. The adapter hands over a refund as a positive number; a refund that is not a positive
   * whole number stops the whole comparison, with the reference in the message.
   */
  amountMinor: number;
  currency: string;
  /**
   * The ID that the provider gave this refund. Needed when one payment can get two refunds of the same amount:
   * without it such rows cannot be told apart, count as one and are reported as `listed_twice` for a person.
   * Beside rows of that amount with an ID, a row without one is not added; one ID with two amounts adds both.
   * Both are reported in the same way.
   */
  refundId?: string;
}

/** Something a person has to look at. */
export interface Difference {
  reference: string;
  kind: 'only_theirs' | 'only_ours' | 'amount' | 'refund_due' | 'listed_twice' | 'refund_amount';
  /**
   * With `refund_amount` and `refund_due`, in one currency: `ourMinor` is what has to go back (of what the
   * provider took by its row of the charge, and without that row by our record), `theirMinor` what it gave back.
   */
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
    const refused = (reference: string) => new Error(`A refund is a positive number of whole minor units: ${reference}`);
    // First the rows of one payment, currency and amount together, so that their order decides nothing.
    const alike = new Map<string, { row: MoneyRecord; rows: number; ids: Set<string> }>();
    const amountOfId = new Map<string, string>();
    const doubtful = new Set<string>();
    for (const row of records) {
      const { reference, refundId, amountMinor, currency } = row;
      if (!Number.isSafeInteger(amountMinor) || amountMinor <= 0) throw refused(reference);
      const same = JSON.stringify([reference, currency, amountMinor]);
      const group = alike.get(same) ?? { row, rows: 0, ids: new Set<string>() };
      alike.set(same, group);
      group.rows++;
      if (!refundId) continue;
      group.ids.add(refundId);
      const id = JSON.stringify([reference, refundId]);
      // One ID with two amounts: both are added, and a person has to look.
      if ((amountOfId.get(id) ?? same) !== same) doubtful.add(reference);
      amountOfId.set(id, same);
    }
    const sums = new Map<string, Map<string, number>>();
    for (const { row, rows, ids } of alike.values()) {
      // As many refunds as there are IDs, one without any. A row more is a repetition, or cannot be told apart.
      const refunds = Math.max(ids.size, 1);
      if (rows > refunds) doubtful.add(row.reference);
      const ofPayment = sums.get(row.reference) ?? new Map<string, number>();
      const sum = (ofPayment.get(row.currency) ?? 0) + row.amountMinor * refunds;
      if (!Number.isSafeInteger(sum)) throw refused(row.reference);
      sums.set(row.reference, ofPayment.set(row.currency, sum));
    }
    for (const reference of doubtful) found.push({ reference, kind: 'listed_twice' });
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
      if (our?.state === 'refund_due' && their && tookMoney(their)) {
        found.push({ reference, kind: 'refund_due', refund: { currency: their.currency, ourMinor: their.amountMinor, theirMinor: 0 } });
      }
      continue;
    }
    // What the provider took: by its row of the charge, and without one by what our record says.
    const taken = tookMoney(their) ? their : our;
    const sale = our?.state === 'captured';
    // A sale of which all went back: we count money that we no longer have.
    if (sale && back.size === 1 && back.get(taken!.currency) === taken!.amountMinor) {
      found.push({ reference, kind: 'only_ours' });
      continue;
    }
    // Of a sale nothing is to go back. Of anything else that was taken, all of it. Our own list has no state
    // for "it went back" and says `refund_due` for good.
    const due = sale ? undefined : taken;
    // Sorted, so that the order of the rows of the provider does not show in the answer.
    for (const currency of [...new Set([...(due ? [due.currency] : []), ...back.keys()])].sort()) {
      const ourMinor = due?.currency === currency ? due.amountMinor : 0;
      const theirMinor = back.get(currency) ?? 0;
      if (ourMinor !== theirMinor) found.push({ reference, kind: 'refund_amount', refund: { currency, ourMinor, theirMinor } });
    }
  }
  return found;
}
