/**
 * The tables of the sample of limited stock: items, holds that end, payments, and the provider messages that
 * were handled. The database itself keeps the last item from being sold twice: a trigger counts every hold
 * on its item, and a check refuses a count above the stock, whatever code wrote the hold.
 */
import { Column, Entity, PrimaryColumn } from 'typeorm';
import type { MigrationInterface, QueryRunner, ValueTransformer } from 'typeorm';
import type { Hold, Payment } from '@app/contracts-ping';
import type { DatabaseParts } from '@app/platform';

/** PostgreSQL hands a `bigint` over as text; a number past the exact range is refused, never rounded. */
const minorUnits: ValueTransformer = {
  to: (value: unknown) => value,
  from: (value: string) => {
    const number = Number(value);
    if (!Number.isSafeInteger(number)) throw new Error('An amount of money is out of range');
    return number;
  },
};

/** An item of limited stock. */
@Entity('stock_items')
export class StockItemRow {
  /** ID of the item. */
  @PrimaryColumn('uuid')
  id!: string;

  /** Owner of the item. */
  @Column('uuid', { name: 'tenant_id' })
  tenantId!: import('@app/contracts-platform').TenantId;

  /** How many exist. The database refuses more holds than this. */
  @Column('int')
  total!: number;

  /** Holds that are running or paid. Only the trigger on the holds writes it. */
  @Column({ type: 'int', insert: false, update: false })
  taken!: number;

  /** Price of one, in minor units. */
  @Column('bigint', { name: 'price_minor', transformer: minorUnits })
  priceMinor!: number;

  /** Currency of the price, three capital letters. */
  @Column('char', { length: 3 })
  currency!: string;
}

/** A claim of a buyer on one item. */
@Entity('stock_holds')
export class HoldRow {
  /** ID of the hold. */
  @PrimaryColumn('uuid')
  id!: string;

  /** Owner of the hold. */
  @Column('uuid', { name: 'tenant_id' })
  tenantId!: import('@app/contracts-platform').TenantId;

  /** The item that is claimed. */
  @Column('uuid', { name: 'item_id' })
  itemId!: string;

  /** `held` and `paid` count against the stock, `expired` does not. */
  @Column('text')
  state!: Hold['state'];

  /** Key of the request, unique per tenant, so that a retry takes no second item. */
  @Column('text', { name: 'idempotency_key' })
  idempotencyKey!: string;

  /** When the claim ends unless it is paid, by the clock of the database. */
  @Column('timestamptz', { name: 'expires_at' })
  expiresAt!: Date;
}

/** One attempt to pay for a hold. It is saved before the provider is asked. */
@Entity('stock_payments')
export class PaymentRow {
  /** ID of the payment, and the reference by which the provider names it. */
  @PrimaryColumn('uuid')
  id!: string;

  /** Owner of the payment. */
  @Column('uuid', { name: 'tenant_id' })
  tenantId!: import('@app/contracts-platform').TenantId;

  /** The hold that is paid. */
  @Column('uuid', { name: 'hold_id' })
  holdId!: string;

  /** Key of the request, unique per tenant, so that a retry charges nothing twice. */
  @Column('text', { name: 'idempotency_key' })
  idempotencyKey!: string;

  /** Money asked for, in minor units: the price at the time of payment. */
  @Column('bigint', { name: 'amount_minor', transformer: minorUnits })
  amountMinor!: number;

  /** Currency of the amount. */
  @Column('char', { length: 3 })
  currency!: string;

  /** See `Payment` in the contracts. */
  @Column('text')
  state!: Payment['state'];
}

/** Provider messages that changed something, so that a repeat changes nothing. */
@Entity('stock_provider_messages')
export class ProviderMessageRow {
  /** Owner of the message. */
  @PrimaryColumn('uuid', { name: 'tenant_id' })
  tenantId!: import('@app/contracts-platform').TenantId;

  /** ID that the provider gave the message. */
  @PrimaryColumn('text', { name: 'message_id' })
  messageId!: string;

  /** The payment that the message was about. */
  @Column('uuid', { name: 'payment_id' })
  paymentId!: string;
}

class CreateStock1798387200001 implements MigrationInterface {
  async up(runner: QueryRunner): Promise<void> {
    await runner.query(`
      CREATE TABLE stock_items (
        id uuid PRIMARY KEY,
        tenant_id uuid NOT NULL,
        total int NOT NULL,
        taken int NOT NULL DEFAULT 0,
        price_minor bigint NOT NULL CHECK (price_minor > 0),
        currency char(3) NOT NULL,
        UNIQUE (tenant_id, id),
        CONSTRAINT ck_stock_items_taken CHECK (taken >= 0 AND taken <= total)
      )`);
    await runner.query(`
      CREATE TABLE stock_holds (
        id uuid PRIMARY KEY,
        tenant_id uuid NOT NULL,
        item_id uuid NOT NULL,
        state text NOT NULL CHECK (state IN ('held', 'paid', 'expired')),
        idempotency_key text NOT NULL,
        expires_at timestamptz NOT NULL,
        UNIQUE (tenant_id, id),
        CONSTRAINT ux_stock_holds_key UNIQUE (tenant_id, idempotency_key),
        FOREIGN KEY (tenant_id, item_id) REFERENCES stock_items (tenant_id, id)
      )`);
    await runner.query('CREATE INDEX stock_holds_of_item ON stock_holds (tenant_id, item_id, state, expires_at)');
    await runner.query(`
      CREATE TABLE stock_payments (
        id uuid PRIMARY KEY,
        tenant_id uuid NOT NULL,
        hold_id uuid NOT NULL,
        idempotency_key text NOT NULL,
        amount_minor bigint NOT NULL CHECK (amount_minor > 0),
        currency char(3) NOT NULL,
        state text NOT NULL CHECK (state IN ('started', 'unknown', 'pending', 'captured', 'failed', 'refund_due')),
        CONSTRAINT ux_stock_payments_key UNIQUE (tenant_id, idempotency_key),
        FOREIGN KEY (tenant_id, hold_id) REFERENCES stock_holds (tenant_id, id)
      )`);
    // One payment of a hold is open at a time, and one hold is paid once.
    await runner.query(
      "CREATE UNIQUE INDEX ux_stock_payments_open ON stock_payments (tenant_id, hold_id) WHERE state IN ('started', 'unknown', 'pending')",
    );
    await runner.query("CREATE UNIQUE INDEX ux_stock_payments_captured ON stock_payments (tenant_id, hold_id) WHERE state = 'captured'");
    await runner.query(`
      CREATE TABLE stock_provider_messages (
        tenant_id uuid NOT NULL,
        message_id text NOT NULL,
        payment_id uuid NOT NULL,
        CONSTRAINT pk_stock_provider_messages PRIMARY KEY (tenant_id, message_id)
      )`);
    // The count of an item follows its holds. A paid hold stays paid: freeing it would sell the item again.
    await runner.query(`
      CREATE FUNCTION count_stock_holds() RETURNS trigger LANGUAGE plpgsql AS $$
      BEGIN
        IF TG_OP <> 'INSERT' THEN
          IF OLD.state = 'paid' AND (TG_OP = 'DELETE' OR NEW.state <> 'paid' OR NEW.item_id <> OLD.item_id) THEN
            RAISE EXCEPTION 'a paid hold stays paid';
          END IF;
          IF OLD.state IN ('held', 'paid') THEN
            UPDATE stock_items SET taken = taken - 1 WHERE tenant_id = OLD.tenant_id AND id = OLD.item_id;
          END IF;
        END IF;
        IF TG_OP <> 'DELETE' THEN
          IF NEW.state IN ('held', 'paid') THEN
            UPDATE stock_items SET taken = taken + 1 WHERE tenant_id = NEW.tenant_id AND id = NEW.item_id;
          END IF;
        END IF;
        RETURN NULL;
      END $$`);
    await runner.query(`
      CREATE TRIGGER stock_holds_counted AFTER INSERT OR UPDATE OR DELETE ON stock_holds
      FOR EACH ROW EXECUTE FUNCTION count_stock_holds()`);
    // Nothing else writes the count, so that no code can make room by setting it back.
    await runner.query(`
      CREATE FUNCTION keep_stock_count() RETURNS trigger LANGUAGE plpgsql AS $$
      BEGIN
        IF pg_trigger_depth() < 2 THEN
          RAISE EXCEPTION 'the count of an item follows its holds';
        END IF;
        RETURN NEW;
      END $$`);
    await runner.query(`
      CREATE TRIGGER stock_items_count_kept BEFORE UPDATE OF taken ON stock_items
      FOR EACH ROW EXECUTE FUNCTION keep_stock_count()`);
  }

  async down(runner: QueryRunner): Promise<void> {
    await runner.query('DROP TABLE stock_provider_messages');
    await runner.query('DROP TABLE stock_payments');
    await runner.query('DROP TABLE stock_holds');
    await runner.query('DROP TABLE stock_items');
    await runner.query('DROP FUNCTION count_stock_holds');
    await runner.query('DROP FUNCTION keep_stock_count');
  }
}

/** What the stock sample brings to the database. */
export const stockDatabase: DatabaseParts = {
  entities: [StockItemRow, HoldRow, PaymentRow, ProviderMessageRow],
  migrations: [CreateStock1798387200001],
  rights: {
    stock_items: ['SELECT', 'INSERT', 'UPDATE'],
    stock_holds: ['SELECT', 'INSERT', 'UPDATE'],
    stock_payments: ['SELECT', 'INSERT', 'UPDATE'],
    stock_provider_messages: ['SELECT', 'INSERT'],
  },
};
