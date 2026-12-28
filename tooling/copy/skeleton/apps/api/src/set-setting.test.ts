/**
 * The command that changes a setting, run as an operator runs it, against a real PostgreSQL: it stores what
 * was typed, and refuses a line that it could misread. What the settings accept is tested with the settings.
 */
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import type { DataSource } from 'typeorm';
import { applicationUrl, emptyTestDatabase, settingsDatabase } from '@app/platform';
import { REGISTRY } from './settings-registry.js';

const command = fileURLToPath(new URL('./set-setting.js', import.meta.url));
const key = [...REGISTRY.values()].find((one) => one.kind === 'switch' && one.canBeOff)?.key ?? '';
const url = process.env.TEST_DATABASE_URL ?? '';
let dataSource: DataSource;

const run = (...words: string[]) => spawnSync(process.execPath, [command, ...words], { encoding: 'utf8', env: { ...process.env, DATABASE_URL: applicationUrl(url) } });
const stored = async () => (await dataSource.query('SELECT value, changed_by, reason FROM setting_values')) as unknown[];

beforeAll(async () => {
  if (!url) throw new Error('TEST_DATABASE_URL is not set. Run the tests with: docker compose run --rm --build tools');
  dataSource = await emptyTestDatabase(url, settingsDatabase);
});

beforeEach(async () => {
  await dataSource.query('DELETE FROM setting_values');
});

afterAll(async () => {
  await dataSource?.destroy();
});

describe('the command set-setting', () => {
  it.each([
    ['--who', 'Ada', '--reason', 'less load'],
    ['--reason', 'less load', '--who', 'Ada'],
  ])('stores who and why (%s first)', async (...words) => {
    const result = run(key, 'false', ...words);
    expect(result.stderr).toBe('');
    expect(result.status).toBe(0);
    expect(await stored()).toEqual([{ value: false, changed_by: 'Ada', reason: 'less load' }]);
  });

  it.each([
    ['a missing name', ['--who', '--reason', 'why']],
    ['a missing reason', ['--who', 'Ada', '--reason']],
    ['no option', []],
    ['an option twice', ['--who', 'Ada', '--reason', 'why', '--who', 'Bob']],
    ['an unknown option', ['--who', 'Ada', '--reason', 'why', '--tenant', 'x']],
    ['a word that belongs to nothing', ['--who', 'Ada', 'Smith', '--reason', 'why']],
  ])('refuses %s and stores nothing', async (_name, words) => {
    const result = run(key, 'false', ...words);
    expect(result.stderr).toContain('Refused: ');
    expect(result.status).toBe(1);
    expect(await stored()).toEqual([]);
  });
});
