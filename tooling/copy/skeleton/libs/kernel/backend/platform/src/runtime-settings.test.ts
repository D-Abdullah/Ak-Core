/**
 * The switches and numbers, against a real PostgreSQL: what is refused, what is in the history, and what
 * a value written past the program or an unreadable store leads to.
 */
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import type { DataSource } from 'typeorm';
import { newTraceId, SINGLE_TENANT_ID, tenantIdSchema } from '@app/contracts-platform';
import { runInContext } from './context.js';
import { buildRegistry, integerSetting, RuntimeSettings, SettingRefused, settingsDatabase, switchSetting } from './runtime-settings.js';
import { emptyTestDatabase, openTestApplication } from './testing.js';

const feature = switchSetting({ key: 'test.feature', default: true, canBeOff: true, whenUnreadable: false, stops: 'the feature' });
const guard = switchSetting({ key: 'test.guard', default: true, canBeOff: false, whenUnreadable: true, stops: 'nothing' });
const size = integerSetting({ key: 'test.size', default: 10, min: 1, max: 20, whenUnreadable: 2, what: 'a size' });
const outsider = switchSetting({ key: 'test.feature', default: true, canBeOff: true, whenUnreadable: false, stops: 'x' });

/** The owner of the tables: it writes past the program and looks at the history. */
let dataSource: DataSource;
/** The user of the application, as whom the settings are read and changed. */
let app: DataSource;
let settings: RuntimeSettings;
const tenantId = SINGLE_TENANT_ID;
const other = tenantIdSchema.parse('01900000-0000-7000-8000-000000000002');
const as = <Result>(work: () => Result, tenant = tenantId) => runInContext({ tenantId: tenant, traceId: newTraceId() }, work);
const who = { who: 'owner', reason: 'a test' };

const history = async () =>
  (await dataSource.query('SELECT key, old_value, new_value, changed_by, reason FROM setting_changes ORDER BY id')) as Record<string, unknown>[];
/** Writes past the program, as someone with a database tool would. */
const direct = (key: string, value: string) =>
  dataSource.query(
    `INSERT INTO setting_values (tenant_id, key, value, changed_by, reason) VALUES ($1, $2, $3::jsonb, 'someone', 'by hand')
     ON CONFLICT (tenant_id, key) DO UPDATE SET value = excluded.value`,
    [tenantId, key, value],
  );

beforeAll(async () => {
  const url = process.env.TEST_DATABASE_URL;
  if (!url) throw new Error('TEST_DATABASE_URL is not set. Run the tests with: docker compose run --rm --build tools');
  dataSource = await emptyTestDatabase(url, settingsDatabase);
  app = await openTestApplication(url, settingsDatabase);
  settings = new RuntimeSettings(app, buildRegistry([feature, guard, size]));
});

beforeEach(async () => {
  await dataSource.query('DELETE FROM setting_values');
  vi.restoreAllMocks();
});

afterAll(async () => {
  await app?.destroy();
  await dataSource?.destroy();
});

describe('a setting', () => {
  it('has its default until it is changed, for each tenant alone', async () => {
    expect(await as(() => settings.integer(size))).toBe(10);
    await as(() => settings.set('test.size', 5, who));
    expect(await as(() => settings.integer(size))).toBe(5);
    expect(await as(() => settings.integer(size), other)).toBe(10);
  });

  it.each([
    ['text for a switch', 'test.feature', 'false'],
    ['a number for a switch', 'test.feature', 0],
    ['nothing', 'test.feature', null],
    ['under the limit', 'test.size', 0],
    ['over the limit', 'test.size', 21],
    ['a fraction', 'test.size', 2.5],
    ['text for a number', 'test.size', '5'],
    ['off for what cannot be off', 'test.guard', false],
    ['an unknown key', 'test.none', true],
  ])('refuses %s and stores nothing', async (_name, key, value) => {
    await expect(as(() => settings.set(key, value, who))).rejects.toThrow(SettingRefused);
    expect(await dataSource.query('SELECT 1 FROM setting_values')).toEqual([]);
  });

  it('refuses a change without a name or a reason', async () => {
    await expect(as(() => settings.set('test.size', 5, { who: ' ', reason: 'x' }))).rejects.toThrow(SettingRefused);
    await expect(as(() => settings.set('test.size', 5, { who: 'x', reason: '' }))).rejects.toThrow(SettingRefused);
  });

  it('keeps every change in a history that cannot be rewritten', async () => {
    const before = (await history()).length;
    await as(() => settings.set('test.size', 5, { who: 'owner', reason: 'fewer' }));
    await as(() => settings.set('test.size', 7, { who: 'manager', reason: 'more' }));
    await direct('test.size', '9');
    await dataSource.query('DELETE FROM setting_values');
    const rows = (await history()).slice(before);
    expect(rows.map((row) => [row.old_value, row.new_value, row.reason])).toEqual([
      [null, 5, 'fewer'],
      [5, 7, 'more'],
      [7, 9, 'changed in the database'],
      [9, null, 'removed in the database'],
    ]);
    expect(rows[2]?.changed_by).toMatch(/^database user /);
    for (const sql of ['UPDATE setting_changes SET reason = $1', 'DELETE FROM setting_changes WHERE reason <> $1']) {
      await expect(dataSource.query(sql, ['x'])).rejects.toThrow('only added to');
    }
    await expect(dataSource.query('TRUNCATE setting_changes')).rejects.toThrow('only added to');
  });

  it('cannot be emptied at once, which the history would not see', async () => {
    await as(() => settings.set('test.size', 5, who));
    await expect(dataSource.query('TRUNCATE setting_values')).rejects.toThrow('one by one');
    expect(await as(() => settings.integer(size))).toBe(5);
  });

  it('records the database user of a change that names someone else', async () => {
    await as(() => settings.set('test.size', 5, who));
    await dataSource.query("UPDATE setting_values SET value = '6', changed_by = 'manager', reason = 'x', changed_at = clock_timestamp()");
    const [user] = (await dataSource.query('SELECT session_user::text AS name')) as { name: string }[];
    const [last] = (await dataSource.query('SELECT changed_by, database_user FROM setting_changes ORDER BY id DESC LIMIT 1')) as unknown[];
    expect(last).toEqual({ changed_by: 'manager', database_user: user?.name });
  });

  it('is not read outside a work context, which is a mistake in the program and not an outage', async () => {
    await expect(settings.integer(size)).rejects.toThrow();
    await expect(settings.isOn(feature)).rejects.toThrow();
  });

  it('keeps what cannot be off on, whatever the database says', async () => {
    await direct('test.guard', 'false');
    expect(await as(() => settings.isOn(guard))).toBe(true);
  });

  it.each([
    ['test.size', '1000'],
    ['test.size', '"5"'],
    ['test.size', 'null'],
    ['test.feature', '"yes"'],
  ])('answers with the safe side when %s is stored as %s', async (key, stored) => {
    await direct(key, stored);
    if (key === 'test.size') expect(await as(() => settings.integer(size))).toBe(size.whenUnreadable);
    else expect(await as(() => settings.isOn(feature))).toBe(false);
  });

  it('answers with the safe side of each key when the store cannot be read', async () => {
    await dataSource.query('ALTER TABLE setting_values RENAME TO setting_values_gone');
    try {
      expect(await as(() => settings.isOn(feature))).toBe(false);
      expect(await as(() => settings.isOn(guard))).toBe(true);
      expect(await as(() => settings.integer(size))).toBe(2);
    } finally {
      await dataSource.query('ALTER TABLE setting_values_gone RENAME TO setting_values');
    }
  });

  it('is read through its registry only, and a registry that contradicts itself does not start', async () => {
    await expect(as(() => settings.isOn(outsider))).rejects.toThrow('not in the registry');
    expect(() => buildRegistry([feature], [outsider])).toThrow('two settings');
    expect(() => buildRegistry([switchSetting({ ...guard, default: false })])).toThrow('cannot be switched off is on');
    expect(() => buildRegistry([integerSetting({ ...size, whenUnreadable: 50 })])).toThrow('within the limits');
    expect(() => buildRegistry([switchSetting({ ...feature, stops: ' ' })])).toThrow('in words');
    expect(() => buildRegistry([integerSetting({ ...size, what: '' })])).toThrow('in words');
    expect(() => buildRegistry([integerSetting({ ...size, default: 1, min: 0, max: 1, whenUnreadable: 0 })])).toThrow('is a switch');
  });
});
