/**
 * The daily matching of two lists: every kind of difference, a refund of the wrong amount among them, and no
 * difference where no money moved.
 */
import { describe, expect, it } from 'vitest';
import { reconcile } from './reconcile.js';

const record = (reference: string, state = 'captured', amountMinor = 100, currency = 'EGP') => ({ reference, state, amountMinor, currency });
/** One refund in the list of the provider: what this one refund gave back. */
const refund = (reference: string, amountMinor: number, refundId = 'r1', currency = 'EGP') => ({ ...record(reference, 'refunded', amountMinor, currency), refundId });
/** A refund for which the provider gave no ID. */
const unnamed = (reference: string, amountMinor: number, currency = 'EGP') => record(reference, 'refunded', amountMinor, currency);
/** What is reported for one currency of a refund that is not what has to go back. */
const wrong = (reference: string, ourMinor: number, theirMinor: number, currency = 'EGP') => ({ reference, kind: 'refund_amount', refund: { currency, ourMinor, theirMinor } });
/** What is reported when nothing of what has to go back was given back. */
const due = (reference: string, ourMinor = 100) => ({ reference, kind: 'refund_due', refund: { currency: 'EGP', ourMinor, theirMinor: 0 } });
const amount = { reference: 'a', kind: 'amount' };
const sold = { reference: 'a', kind: 'only_ours' };
const twice = { reference: 'a', kind: 'listed_twice' };
type Rows = Parameters<typeof reconcile>[1];
/** The same answer, in whatever order the provider lists its rows. */
const expectInEveryOrder = (ours: Rows, theirs: Rows, found: object[]) => {
  expect(reconcile(ours, theirs)).toEqual(found);
  expect(reconcile(ours, [...theirs].reverse())).toEqual(found);
};

describe('reconcile', () => {
  it('finds nothing when both lists agree, or when no money moved', () => {
    expect(reconcile([record('a'), record('b', 'failed'), record('c', 'unknown')], [record('a'), record('d', 'failed')])).toEqual([]);
  });

  it('is quiet about money that went back, unless we still count it as a sale', () => {
    const ours = [record('back', 'refund_due'), record('sold'), record('failed', 'failed')];
    const theirs = [record('back', 'refunded'), record('sold', 'refunded'), record('failed', 'refunded')];
    expect(reconcile(ours, theirs)).toEqual([{ reference: 'sold', kind: 'only_ours' }]);
  });

  it('names each difference with its payment', () => {
    const ours = [record('paid-only-here'), record('less'), record('dollars'), record('back', 'refund_due'), record('gone', 'refund_due'), record('lost', 'unknown'), record('twice'), record('twice', 'failed')];
    const theirs = [record('only-there'), record('less', 'captured', 99), record('dollars', 'captured', 100, 'USD'), record('back'), record('lost'), record('twice')];
    expect(reconcile(ours, theirs).sort((a, b) => a.reference.localeCompare(b.reference))).toEqual([
      due('back'),
      { reference: 'dollars', kind: 'amount' },
      { reference: 'gone', kind: 'only_ours' },
      { reference: 'less', kind: 'amount' },
      { reference: 'lost', kind: 'only_theirs' },
      { reference: 'only-there', kind: 'only_theirs' },
      { reference: 'paid-only-here', kind: 'only_ours' },
      { reference: 'twice', kind: 'listed_twice' },
    ]);
  });

  it('finds a refund of less or more than our record, also next to the row of the charge', () => {
    const ours = [record('a', 'refund_due')];
    expect(reconcile(ours, [refund('a', 99)])).toEqual([wrong('a', 100, 99)]);
    expect(reconcile(ours, [refund('a', 150)])).toEqual([wrong('a', 100, 150)]);
    expect(reconcile(ours, [record('a'), refund('a', 40)])).toEqual([wrong('a', 100, 40)]);
    expect(reconcile(ours, [record('a'), refund('a', 100)])).toEqual([]);
  });

  it('adds up the part refunds of one payment', () => {
    const ours = [record('a', 'refund_due')];
    expect(reconcile(ours, [record('a'), refund('a', 40), refund('a', 60, 'r2')])).toEqual([]);
    expect(reconcile(ours, [refund('a', 40), refund('a', 50, 'r2')])).toEqual([wrong('a', 100, 90)]);
    expect(reconcile(ours, [refund('a', 60), refund('a', 60, 'r2')])).toEqual([wrong('a', 100, 120)]);
  });

  it('measures what has to go back by what the provider took', () => {
    const ours = [record('a', 'refund_due')];
    const took = (minor: number, back: number) => [record('a', 'captured', minor), refund('a', back)];
    expect(reconcile(ours, took(200, 100))).toEqual([amount, wrong('a', 200, 100)]);
    expect(reconcile(ours, took(200, 200))).toEqual([amount]);
    expect(reconcile(ours, took(99, 99))).toEqual([amount]);
    expect(reconcile(ours, took(99, 100))).toEqual([amount, wrong('a', 99, 100)]);
    expect(reconcile(ours, [record('a', 'captured', 100, 'USD'), refund('a', 100, 'r1', 'USD')])).toEqual([amount]);
    // A row of a charge that failed took nothing: our record stays the measure, and no amount is compared.
    expect(reconcile(ours, [record('a', 'failed', 99), refund('a', 100)])).toEqual([]);
    expect(reconcile(ours, [record('a', 'captured', 99)])).toEqual([amount, due('a', 99)]);
    // A payment that we do not have, given back in full.
    expect(reconcile([], took(100, 100))).toEqual([{ reference: 'a', kind: 'only_theirs' }]);
  });

  it('calls a sale given back only when all that was taken went back', () => {
    const took = (minor: number, back: number) => [record('a', 'captured', minor), refund('a', back)];
    expect(reconcile([record('a')], took(120, 120))).toEqual([amount, sold]);
    expect(reconcile([record('a')], took(120, 100))).toEqual([amount, wrong('a', 0, 100)]);
    expectInEveryOrder([record('a')], [refund('a', 100), refund('a', 5, 'r2', 'USD')], [wrong('a', 0, 100), wrong('a', 0, 5, 'USD')]);
  });

  it('adds up refunds without an ID that differ in amount or currency', () => {
    const ours = [record('a', 'refund_due')];
    expectInEveryOrder(ours, [unnamed('a', 40), unnamed('a', 60)], []);
    expectInEveryOrder(ours, [unnamed('a', 100), unnamed('a', 40)], [wrong('a', 100, 140)]);
    expectInEveryOrder(ours, [unnamed('a', 100), unnamed('a', 5, 'USD')], [wrong('a', 0, 5, 'USD')]);
    expectInEveryOrder(ours, [unnamed('a', 100), unnamed('a', 100, 'USD')], [wrong('a', 0, 100, 'USD')]);
    // The same amount for two payments is two refunds.
    expectInEveryOrder([...ours, record('b', 'refund_due')], [unnamed('a', 100), unnamed('b', 100)], []);
  });

  it('counts once what cannot be told apart, and reports it', () => {
    const ours = [record('a', 'refund_due')];
    expectInEveryOrder(ours, [unnamed('a', 50), unnamed('a', 50)], [twice, wrong('a', 100, 50)]);
    expectInEveryOrder(ours, [refund('a', 50), unnamed('a', 50)], [twice, wrong('a', 100, 50)]);
    expectInEveryOrder(ours, [refund('a', 50), refund('a', 50, 'r2'), unnamed('a', 50)], [twice]);
    // One ID with two amounts is a list that contradicts itself.
    expectInEveryOrder(ours, [refund('a', 100), refund('a', 40)], [twice, wrong('a', 100, 140)]);
    expectInEveryOrder(ours, [refund('a', 60), refund('a', 40)], [twice]);
    // The same ID on two payments is two refunds.
    expectInEveryOrder([...ours, record('b', 'refund_due', 40)], [refund('a', 100), refund('b', 40)], []);
  });

  it('never adds a repeated row, however large it is', () => {
    const half = 2 ** 52;
    expect(reconcile([record('a', 'refund_due', half)], [refund('a', half), refund('a', half)])).toEqual([twice]);
  });

  it('counts one refund once, and reports the second row of it', () => {
    const ours = [record('a', 'refund_due')];
    expect(reconcile(ours, [refund('a', 50), refund('a', 50)])).toEqual([twice, wrong('a', 100, 50)]);
    expect(reconcile(ours, [record('a', 'refunded'), record('a', 'refunded')])).toEqual([twice]);
  });

  it('finds a refund that only the provider knows', () => {
    // A part of a sale, a part of a charge that we hold for failed, and a payment that we do not have.
    expect(reconcile([record('a')], [record('a'), refund('a', 40)])).toEqual([wrong('a', 0, 40)]);
    expect(reconcile([record('a', 'failed')], [refund('a', 40)])).toEqual([wrong('a', 100, 40)]);
    expect(reconcile([], [refund('a', 100)])).toEqual([wrong('a', 0, 100)]);
    // All of a sale: we still count money that went back.
    expect(reconcile([record('a')], [record('a'), refund('a', 40), refund('a', 60, 'r2')])).toEqual([{ reference: 'a', kind: 'only_ours' }]);
  });

  it('never adds or compares two currencies', () => {
    const ours = [record('a', 'refund_due')];
    expect(reconcile(ours, [refund('a', 100, 'r1', 'USD')])).toEqual([wrong('a', 100, 0), wrong('a', 0, 100, 'USD')]);
    expect(reconcile(ours, [refund('a', 100), refund('a', 5, 'r2', 'USD')])).toEqual([wrong('a', 0, 5, 'USD')]);
    expect(reconcile([record('a')], [refund('a', 100, 'r1', 'USD')])).toEqual([wrong('a', 0, 100, 'USD')]);
  });

  it('refuses a refund that is not a positive whole number, alone or summed up', () => {
    const ours = [record('a', 'refund_due')];
    for (const amount of [99.5, 0, -100]) expect(() => reconcile(ours, [refund('a', amount)])).toThrow('whole minor units');
    expect(() => reconcile(ours, [refund('a', Number.MAX_SAFE_INTEGER), refund('a', 1, 'r2')])).toThrow('whole minor units');
  });

  it('refuses an amount that is not a whole number of minor units', () => {
    expect(() => reconcile([record('a', 'captured', 1.5)], [])).toThrow('whole minor units');
  });
});
