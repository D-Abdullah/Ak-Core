/**
 * The daily matching of two lists: every kind of difference, and no difference where no money moved.
 */
import { describe, expect, it } from 'vitest';
import { reconcile } from './reconcile.js';

const record = (reference: string, state = 'captured', amountMinor = 100, currency = 'EGP') => ({ reference, state, amountMinor, currency });

describe('reconcile', () => {
  it('finds nothing when both lists agree, or when no money moved', () => {
    expect(reconcile([record('a'), record('b', 'failed'), record('c', 'unknown')], [record('a'), record('d', 'failed')])).toEqual([]);
  });

  it('is quiet about money that went back, unless we still count it as a sale', () => {
    const ours = [record('back', 'refund_due'), record('sold'), record('failed', 'failed')];
    const theirs = [record('back', 'refunded', 99), record('sold', 'refunded'), record('failed', 'refunded')];
    expect(reconcile(ours, theirs)).toEqual([{ reference: 'sold', kind: 'only_ours' }]);
  });

  it('names each difference with its payment', () => {
    const ours = [record('paid-only-here'), record('less'), record('dollars'), record('back', 'refund_due'), record('gone', 'refund_due'), record('lost', 'unknown'), record('twice'), record('twice', 'failed')];
    const theirs = [record('only-there'), record('less', 'captured', 99), record('dollars', 'captured', 100, 'USD'), record('back'), record('lost'), record('twice')];
    expect(reconcile(ours, theirs).sort((a, b) => a.reference.localeCompare(b.reference))).toEqual([
      { reference: 'back', kind: 'refund_due' },
      { reference: 'dollars', kind: 'amount' },
      { reference: 'gone', kind: 'only_ours' },
      { reference: 'less', kind: 'amount' },
      { reference: 'lost', kind: 'only_theirs' },
      { reference: 'only-there', kind: 'only_theirs' },
      { reference: 'paid-only-here', kind: 'only_ours' },
      { reference: 'twice', kind: 'listed_twice' },
    ]);
  });

  it('refuses an amount that is not a whole number of minor units', () => {
    expect(() => reconcile([record('a', 'captured', 1.5)], [])).toThrow('whole minor units');
  });
});
