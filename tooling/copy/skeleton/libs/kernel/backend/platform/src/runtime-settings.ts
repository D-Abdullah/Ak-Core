/**
 * Switches and business numbers that the owner changes without a release: a typed registry in the code,
 * values for each tenant in the database, and a history of every change that the database writes itself.
 * Values are read from the database each time (no cache). It does not sign anyone in: whoever calls `set`
 * says who is asking, and the history keeps the database user beside that name. The user of the program cannot
 * change the tables, their triggers or the history, but it can add to the history; the owner of the tables can
 * do anything. It is not the feature flag module of the product (no targeting, no rollout), and it holds no
 * secret.
 */
import { DataSource } from 'typeorm';
import type { MigrationInterface, QueryRunner } from 'typeorm';
import { currentContext } from './context.js';
import { inTenant } from './database.js';
import type { DatabaseParts } from './database.js';
import { log } from './log.js';

/** An on/off switch of a feature. */
export interface SwitchDefinition {
  readonly kind: 'switch';
  /** `<module>.<name>`, never renamed: the stored value and the history carry it. */
  readonly key: string;
  readonly default: boolean;
  /** False for what keeps money or data right: the server answers "on" whatever is stored. */
  readonly canBeOff: boolean;
  /** The answer when the stored value cannot be read or is not a yes or no: choose the safe side. */
  readonly whenUnreadable: boolean;
  /** What no longer works while it is off, in words for the owner. */
  readonly stops: string;
}

/** A whole number that is a business rule or a limit. */
export interface IntegerDefinition {
  readonly kind: 'integer';
  readonly key: string;
  readonly default: number;
  readonly min: number;
  readonly max: number;
  /** Used when the stored value cannot be read or is outside the limits. */
  readonly whenUnreadable: number;
  /** What the number decides, in words for the owner. */
  readonly what: string;
}

/** A switch or a number. */
export type SettingDefinition = SwitchDefinition | IntegerDefinition;

/** Defines an on or off setting; the registry checks it. */
export const switchSetting = (definition: Omit<SwitchDefinition, 'kind'>): SwitchDefinition =>
  Object.freeze({ kind: 'switch', ...definition });
/** Defines a number with its limits; the registry checks it. */
export const integerSetting = (definition: Omit<IntegerDefinition, 'kind'>): IntegerDefinition =>
  Object.freeze({ kind: 'integer', ...definition });

const KEY = /^[a-z][a-z0-9_]*(\.[a-z][a-z0-9_]*)+$/;

/** Puts the settings of the modules together, and stops the program on a definition that contradicts itself. */
export function buildRegistry(...modules: readonly SettingDefinition[][]): ReadonlyMap<string, SettingDefinition> {
  const registry = new Map<string, SettingDefinition>();
  for (const definition of modules.flat()) {
    const refuse = (why: string) => new Error(`Setting ${definition.key}: ${why}`);
    if (!KEY.test(definition.key)) throw refuse('the key is <module>.<name>');
    if (registry.has(definition.key)) throw refuse('two settings have this key');
    if (!(definition.kind === 'switch' ? definition.stops : definition.what).trim()) throw refuse('it says in words what it stops or decides');
    if (definition.kind === 'switch') {
      if (!definition.canBeOff && !(definition.default && definition.whenUnreadable)) throw refuse('what cannot be switched off is on');
    } else {
      // The test that switches every feature off finds switches only.
      if (definition.min === 0 && definition.max === 1) throw refuse('a choice between 0 and 1 is a switch');
      for (const value of [definition.default, definition.whenUnreadable]) {
        if (!fits(definition, value)) throw refuse('the default and the fallback are whole numbers within the limits');
      }
    }
    registry.set(definition.key, definition);
  }
  return registry;
}

function fits(definition: SettingDefinition, value: unknown): boolean {
  if (definition.kind === 'switch') return typeof value === 'boolean';
  return Number.isSafeInteger(value) && (value as number) >= definition.min && (value as number) <= definition.max;
}

/** A change that the server does not accept. */
export class SettingRefused extends Error {
  override name = 'SettingRefused';
}

/** Reads and changes the values of the current tenant. */
export class RuntimeSettings {
  constructor(
    private readonly dataSource: DataSource,
    readonly registry: ReadonlyMap<string, SettingDefinition>,
  ) {}

  /** Whether the feature is on for the current tenant. What cannot be switched off is always on. */
  async isOn(definition: SwitchDefinition): Promise<boolean> {
    this.known(definition);
    if (!definition.canBeOff) return true;
    return (await this.read(definition)) as boolean;
  }

  async integer(definition: IntegerDefinition): Promise<number> {
    this.known(definition);
    return (await this.read(definition)) as number;
  }

  /**
   * Stores a value for the current tenant, or refuses it: unknown key, wrong type, outside the limits, or
   * off for what cannot be off. `who` and `reason` go into the history and are never logged.
   */
  async set(key: string, value: unknown, change: { who: string; reason: string }): Promise<void> {
    const definition = this.registry.get(key);
    if (!definition) throw new SettingRefused(`There is no setting ${key}`);
    if (!fits(definition, value)) {
      const wanted = definition.kind === 'switch' ? 'true or false' : `a whole number from ${definition.min} to ${definition.max}`;
      throw new SettingRefused(`${key} takes ${wanted}`);
    }
    if (definition.kind === 'switch' && !definition.canBeOff && value !== true) throw new SettingRefused(`${key} cannot be switched off`);
    const who = change.who.trim();
    const reason = change.reason.trim();
    if (!who || !reason || who.length > 200 || reason.length > 500) throw new SettingRefused('A change names who asks and why');

    const { tenantId } = currentContext();
    await inTenant(this.dataSource.manager, (manager) =>
      manager.query(
        `INSERT INTO setting_values (tenant_id, key, value, changed_by, reason, changed_at)
         VALUES ($1, $2, $3::jsonb, $4, $5, clock_timestamp())
         ON CONFLICT (tenant_id, key) DO UPDATE
         SET value = excluded.value, changed_by = excluded.changed_by, reason = excluded.reason, changed_at = excluded.changed_at`,
        [tenantId, key, JSON.stringify(value), who, reason],
      ),
    );
    log.info({ setting: key }, 'settings.changed');
  }

  /** A definition from anywhere else would have limits and fallbacks that nobody checked. */
  private known(definition: SettingDefinition): void {
    if (this.registry.get(definition.key) !== definition) throw new Error(`Setting ${definition.key} is not in the registry of this program`);
  }

  private async read(definition: SettingDefinition): Promise<unknown> {
    // Outside the try: a read without a work context is a mistake in the program, not a store that is down.
    const { tenantId } = currentContext();
    let rows: { value: unknown }[];
    try {
      rows = await inTenant(this.dataSource.manager, (manager) =>
        manager.query<{ value: unknown }[]>('SELECT value FROM setting_values WHERE tenant_id = $1 AND key = $2', [tenantId, definition.key]),
      );
    } catch (error) {
      log.warn({ code: 'SETTING_UNREADABLE', setting: definition.key, error }, 'settings.unreadable');
      return definition.whenUnreadable;
    }
    const [row] = rows;
    if (!row) return definition.default;
    // Someone may have written it past `set`, straight into the database.
    if (fits(definition, row.value)) return row.value;
    log.warn({ code: 'SETTING_INVALID', setting: definition.key }, 'settings.invalid');
    return definition.whenUnreadable;
  }
}

class CreateSettings1798300800000 implements MigrationInterface {
  async up(runner: QueryRunner): Promise<void> {
    await runner.query(`
      CREATE TABLE setting_values (
        tenant_id uuid NOT NULL,
        key text NOT NULL,
        value jsonb NOT NULL,
        changed_by text NOT NULL CHECK (changed_by <> ''),
        reason text NOT NULL CHECK (reason <> ''),
        changed_at timestamptz NOT NULL DEFAULT clock_timestamp(),
        PRIMARY KEY (tenant_id, key)
      )`);
    await runner.query(`
      CREATE TABLE setting_changes (
        id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
        tenant_id uuid NOT NULL,
        key text NOT NULL,
        old_value jsonb,
        new_value jsonb,
        changed_by text NOT NULL,
        reason text NOT NULL,
        changed_at timestamptz NOT NULL DEFAULT clock_timestamp(),
        database_user text NOT NULL DEFAULT session_user
      )`);
    // The database writes the history, so that a change made past the program is in it too. Such a change can
    // carry any name in changed_by; database_user is who was really connected.
    await runner.query(`
      CREATE FUNCTION record_setting_change() RETURNS trigger LANGUAGE plpgsql AS $$
      BEGIN
        IF TG_OP = 'DELETE' THEN
          INSERT INTO setting_changes (tenant_id, key, old_value, changed_by, reason)
          VALUES (OLD.tenant_id, OLD.key, OLD.value, 'database user ' || current_user, 'removed in the database');
        ELSIF TG_OP = 'UPDATE' AND NEW.changed_at = OLD.changed_at THEN
          INSERT INTO setting_changes (tenant_id, key, old_value, new_value, changed_by, reason)
          VALUES (NEW.tenant_id, NEW.key, OLD.value, NEW.value, 'database user ' || current_user, 'changed in the database');
        ELSIF TG_OP = 'UPDATE' THEN
          INSERT INTO setting_changes (tenant_id, key, old_value, new_value, changed_by, reason)
          VALUES (NEW.tenant_id, NEW.key, OLD.value, NEW.value, NEW.changed_by, NEW.reason);
        ELSE
          INSERT INTO setting_changes (tenant_id, key, new_value, changed_by, reason)
          VALUES (NEW.tenant_id, NEW.key, NEW.value, NEW.changed_by, NEW.reason);
        END IF;
        RETURN NULL;
      END $$`);
    await runner.query(`
      CREATE TRIGGER setting_values_history AFTER INSERT OR UPDATE OR DELETE ON setting_values
      FOR EACH ROW EXECUTE FUNCTION record_setting_change()`);
    await runner.query(`
      CREATE FUNCTION keep_history() RETURNS trigger LANGUAGE plpgsql AS $$
      BEGIN
        RAISE EXCEPTION 'the history of settings is only added to';
      END $$`);
    await runner.query(`
      CREATE TRIGGER setting_changes_kept BEFORE UPDATE OR DELETE ON setting_changes
      FOR EACH ROW EXECUTE FUNCTION keep_history()`);
    await runner.query(`
      CREATE TRIGGER setting_changes_not_emptied BEFORE TRUNCATE ON setting_changes
      FOR EACH STATEMENT EXECUTE FUNCTION keep_history()`);
    // Emptying the table at once fires no trigger for its rows, so those removals would not be in the history.
    await runner.query(`
      CREATE FUNCTION refuse_emptying() RETURNS trigger LANGUAGE plpgsql AS $$
      BEGIN
        RAISE EXCEPTION 'settings are removed one by one, so that each is in the history';
      END $$`);
    await runner.query(`
      CREATE TRIGGER setting_values_not_emptied BEFORE TRUNCATE ON setting_values
      FOR EACH STATEMENT EXECUTE FUNCTION refuse_emptying()`);
  }

  async down(runner: QueryRunner): Promise<void> {
    await runner.query('DROP TABLE setting_values');
    await runner.query('DROP TABLE setting_changes');
    await runner.query('DROP FUNCTION record_setting_change');
    await runner.query('DROP FUNCTION keep_history');
    await runner.query('DROP FUNCTION refuse_emptying');
  }
}

/** The two tables of this file. The program adds to the history, through the trigger, and never reads it. */
export const settingsDatabase: DatabaseParts = {
  entities: [],
  migrations: [CreateSettings1798300800000],
  rights: { setting_values: ['SELECT', 'INSERT', 'UPDATE'], setting_changes: ['INSERT'] },
};
