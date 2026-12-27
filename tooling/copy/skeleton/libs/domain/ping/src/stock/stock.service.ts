/**
 * Items and holds. Whether an item is free is decided by the database (stock.entity.ts), not here. There is
 * no scheduler: a hold that has ended is released the next time somebody reads or takes the same item.
 */
import { randomUUIDv7 } from 'node:crypto';
import { Injectable, NotFoundException } from '@nestjs/common';
import { DataSource } from 'typeorm';
import type { CreateItem, Hold, StockItem } from '@app/contracts-ping';
import { ended, log, Refused, RuntimeSettings, secondsFromNow, tenantRows, violatedConstraint } from '@app/platform';
import { HoldRow, StockItemRow } from './stock.entity.js';
import { holdSeconds, showRemaining } from './stock.settings.js';

/** The rules of items and holds. */
@Injectable()
export class StockService {
  constructor(
    private readonly dataSource: DataSource,
    private readonly settings: RuntimeSettings,
  ) {}

  async createItem(input: CreateItem): Promise<StockItem> {
    const id = randomUUIDv7();
    await tenantRows(this.dataSource.manager, StockItemRow).insert({ id, total: input.quantity, taken: 0, priceMinor: input.priceMinor, currency: input.currency });
    log.info({ businessId: id }, 'stock.item_created');
    return this.item(id);
  }

  async item(id: string): Promise<StockItem> {
    await this.releaseEnded(id);
    const row = await this.existing(id);
    const shown = await this.settings.isOn(showRemaining);
    return { id, total: row.total, remaining: shown ? row.total - row.taken : null, priceMinor: row.priceMinor, currency: row.currency };
  }

  /** Takes one item for a while. The same key gives the same hold again, also after it has ended. */
  async hold(itemId: string, key: string): Promise<Hold> {
    const seconds = await this.settings.integer(holdSeconds);
    // First, so that the answer to a key whose hold has ended says `expired` and not `held`.
    await this.releaseEnded(itemId);
    const before = await this.byKey(key, itemId);
    if (before) return before;
    await this.existing(itemId);

    const id = randomUUIDv7();
    try {
      await tenantRows(this.dataSource.manager, HoldRow).insert({ id, itemId, state: 'held', idempotencyKey: key, expiresAt: secondsFromNow(seconds) });
    } catch (error) {
      const rule = violatedConstraint(error);
      // Two requests with one key at the same moment: the second one gets the hold of the first.
      const twin = rule === 'ux_stock_holds_key' ? await this.byKey(key, itemId) : undefined;
      if (twin) return twin;
      if (rule === 'ck_stock_items_taken') throw new Refused('SOLD_OUT');
      throw error;
    }
    log.info({ businessId: id }, 'stock.held');
    return toHold((await tenantRows(this.dataSource.manager, HoldRow).one({ id }))!);
  }

  private async releaseEnded(itemId: string): Promise<void> {
    await tenantRows(this.dataSource.manager, HoldRow).update({ itemId, state: 'held', expiresAt: ended() }, { state: 'expired' });
  }

  private async existing(id: string): Promise<StockItemRow> {
    const row = await tenantRows(this.dataSource.manager, StockItemRow).one({ id });
    if (!row) throw new NotFoundException();
    return row;
  }

  private async byKey(key: string, itemId: string): Promise<Hold | undefined> {
    const row = await tenantRows(this.dataSource.manager, HoldRow).one({ idempotencyKey: key });
    if (!row) return undefined;
    if (row.itemId !== itemId) throw new Refused('KEY_REUSED');
    return toHold(row);
  }
}

function toHold(row: HoldRow): Hold {
  return { id: row.id, itemId: row.itemId, state: row.state, expiresAt: row.expiresAt.toISOString() };
}
