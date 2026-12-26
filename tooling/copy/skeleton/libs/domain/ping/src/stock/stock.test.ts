/**
 * Limited stock under pressure, against a real PostgreSQL: many buyers at once for one item, again and
 * again, and the ways to sell it twice that the database must refuse.
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { DataSource } from 'typeorm';
import { Refused, RuntimeSettings } from '@app/platform';
import { StockService } from './stock.service.js';
import { holdSeconds, showRemaining } from './stock.settings.js';
import { asTenant, newKey, startStockSystem } from './stock.testkit.js';
import type { StockSystem } from './stock.testkit.js';

const BUYERS = 50;
const ROUNDS = 10;

let system: StockSystem;
let crowded: DataSource;
let buyers: StockService;

beforeAll(async () => {
  system = await startStockSystem();
  crowded = await system.crowd(BUYERS + 5);
  buyers = new StockService(crowded, new RuntimeSettings(crowded, system.settings.registry));
});

afterAll(async () => {
  await crowded?.destroy();
  await system?.close();
});

const newItem = (quantity: number) => asTenant(() => system.stock.createItem({ quantity, priceMinor: 2500, currency: 'EGP' }));
const count = async (sql: string, value: string) => Number(((await system.dataSource.query(sql, [value])) as { n: string }[])[0]?.n);
const taken = (itemId: string) => count('SELECT taken AS n FROM stock_items WHERE id = $1', itemId);
const holdsOf = (itemId: string) => count("SELECT count(*) AS n FROM stock_holds WHERE item_id = $1 AND state <> 'expired'", itemId);

/** All buyers ask at once; what each one got. */
async function rush(itemId: string): Promise<{ won: number; soldOut: number }> {
  const answers = await Promise.allSettled(Array.from({ length: BUYERS }, () => asTenant(() => buyers.hold(itemId, newKey()))));
  const lost = answers.filter((answer) => answer.status === 'rejected');
  for (const { reason } of lost) {
    if (!(reason instanceof Refused && reason.code === 'SOLD_OUT')) throw reason;
  }
  return { won: answers.length - lost.length, soldOut: lost.length };
}

describe('the last item', () => {
  it(`is held by exactly one of ${BUYERS} buyers at the same moment, ${ROUNDS} times over`, async () => {
    for (let round = 0; round < ROUNDS; round += 1) {
      const { id } = await newItem(1);
      expect(await rush(id)).toEqual({ won: 1, soldOut: BUYERS - 1 });
      expect([await taken(id), await holdsOf(id)]).toEqual([1, 1]);
    }
  });

  it('and the last three are held three times, not more', async () => {
    const { id } = await newItem(3);
    expect(await rush(id)).toEqual({ won: 3, soldOut: BUYERS - 3 });
  });

  it('goes to exactly one buyer also when its earlier hold has just ended', async () => {
    const { id } = await newItem(1);
    const first = await asTenant(() => system.stock.hold(id, newKey()));
    await system.expire(first.id);
    expect(await rush(id)).toEqual({ won: 1, soldOut: BUYERS - 1 });
    expect([await taken(id), await holdsOf(id)]).toEqual([1, 1]);
  });

  it('is sold twice as soon as the rule of the database is taken out, so this test sees the fault', async () => {
    await system.dataSource.query('ALTER TABLE stock_items DROP CONSTRAINT ck_stock_items_taken');
    try {
      const { id } = await newItem(1);
      expect((await rush(id)).won).toBeGreaterThan(1);
    } finally {
      await system.dataSource.query('UPDATE stock_holds SET state = $1', ['expired']);
      await system.dataSource.query('ALTER TABLE stock_items ADD CONSTRAINT ck_stock_items_taken CHECK (taken >= 0 AND taken <= total)');
    }
  });

  it('cannot be taken twice past the program either', async () => {
    const { id } = await newItem(1);
    const hold = await asTenant(() => system.stock.hold(id, newKey()));
    const insert = `INSERT INTO stock_holds (id, tenant_id, item_id, state, idempotency_key, expires_at)
      SELECT gen_random_uuid(), tenant_id, item_id, $2, gen_random_uuid()::text, now() + interval '1 hour' FROM stock_holds WHERE id = $1`;
    await expect(system.dataSource.query(insert, [hold.id, 'held'])).rejects.toThrow('ck_stock_items_taken');
    await expect(system.dataSource.query(insert, [hold.id, 'paid'])).rejects.toThrow('ck_stock_items_taken');
    await expect(system.dataSource.query('UPDATE stock_items SET taken = 0 WHERE id = $1', [id])).rejects.toThrow('follows its holds');
    await expect(system.dataSource.query('UPDATE stock_items SET total = 0 WHERE id = $1', [id])).rejects.toThrow('ck_stock_items_taken');
    await system.dataSource.query("UPDATE stock_holds SET state = 'paid' WHERE id = $1", [hold.id]);
    for (const sql of ["UPDATE stock_holds SET state = 'expired' WHERE id = $1", 'DELETE FROM stock_holds WHERE id = $1']) {
      await expect(system.dataSource.query(sql, [hold.id])).rejects.toThrow('stays paid');
    }
    expect(await taken(id)).toBe(1);
  });
});

describe('a hold', () => {
  it('is the same one for the same key, also when the requests arrive together', async () => {
    const { id } = await newItem(5);
    const key = newKey();
    const holds = await Promise.all(Array.from({ length: 20 }, () => asTenant(() => buyers.hold(id, key))));
    expect(new Set(holds.map((hold) => hold.id)).size).toBe(1);
    expect(await taken(id)).toBe(1);
  });

  it('refuses a key that belongs to another item', async () => {
    const [one, two] = [await newItem(1), await newItem(1)];
    const key = newKey();
    await asTenant(() => system.stock.hold(one.id, key));
    await expect(asTenant(() => system.stock.hold(two.id, key))).rejects.toMatchObject({ code: 'KEY_REUSED' });
  });

  it('still works with the count switched off, and the count is then not shown', async () => {
    const { id } = await newItem(2);
    await asTenant(() => system.settings.set(showRemaining.key, false, { who: 'test', reason: 'off' }));
    await asTenant(() => system.stock.hold(id, newKey()));
    expect((await asTenant(() => system.stock.item(id))).remaining).toBeNull();
    await asTenant(() => system.settings.set(showRemaining.key, true, { who: 'test', reason: 'on' }));
    expect((await asTenant(() => system.stock.item(id))).remaining).toBe(1);
  });

  it('runs as long as the owner sets, within the limits', async () => {
    const { id } = await newItem(1);
    await asTenant(() => system.settings.set(holdSeconds.key, 30, { who: 'test', reason: 'short' }));
    const hold = await asTenant(() => system.stock.hold(id, newKey()));
    await asTenant(() => system.settings.set(holdSeconds.key, holdSeconds.default, { who: 'test', reason: 'back' }));
    const rows = (await system.dataSource.query('SELECT extract(epoch FROM expires_at - now()) AS s FROM stock_holds WHERE id = $1', [hold.id])) as { s: string }[];
    expect(Number(rows[0]?.s)).toBeGreaterThan(20);
    expect(Number(rows[0]?.s)).toBeLessThanOrEqual(30);
  });

  it('ends, and the item is free again', async () => {
    const { id } = await newItem(1);
    const first = await asTenant(() => system.stock.hold(id, newKey()));
    expect((await asTenant(() => system.stock.item(id))).remaining).toBe(0);
    await system.expire(first.id);
    expect((await asTenant(() => system.stock.item(id))).remaining).toBe(1);
  });

  it('that has ended says so when its key is sent again', async () => {
    const { id } = await newItem(1);
    const key = newKey();
    const hold = await asTenant(() => system.stock.hold(id, key));
    await system.expire(hold.id);
    expect(await asTenant(() => system.stock.hold(id, key))).toMatchObject({ id: hold.id, state: 'expired' });
  });

  it('answers over HTTP with codes, and needs a key and whole numbers', async () => {
    const created = await system.post('stock/items', { quantity: 1, priceMinor: 100, currency: 'EGP' });
    const { id } = (await created.json()) as { id: string };
    const code = async (response: Response) => [response.status, ((await response.json()) as { code?: string }).code];
    expect(await code(await system.post('stock/holds', { itemId: id }))).toEqual([400, 'REQUEST_INVALID']);
    expect(await code(await system.post('stock/holds', { itemId: id }, 'short'))).toEqual([400, 'REQUEST_INVALID']);
    expect((await system.post('stock/holds', { itemId: id }, newKey())).status).toBe(201);
    expect(await code(await system.post('stock/holds', { itemId: id }, newKey()))).toEqual([409, 'SOLD_OUT']);
    expect(await code(await system.post('stock/holds', { itemId: newKey() }, newKey()))).toEqual([404, 'NOT_FOUND']);
    for (const priceMinor of [0, -1, 2.5]) {
      expect((await system.post('stock/items', { quantity: 1, priceMinor, currency: 'EGP' })).status).toBe(400);
    }
  });
});
