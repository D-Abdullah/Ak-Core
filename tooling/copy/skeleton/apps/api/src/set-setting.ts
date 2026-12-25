/**
 * Lists the switches and numbers, or changes one. Until there is sign-in and a page for it, this command is
 * how the owner changes a setting; whoever can run it can change anything, so it is for operators only.
 *
 *   node apps/api/dist/set-setting.js
 *   node apps/api/dist/set-setting.js <key> <true|false|number> --who <name> --reason <why>
 */
import 'reflect-metadata';
import { commonSettings, configureLog, inSingleTenant, readSettings, RuntimeSettings, SettingRefused } from '@app/platform';
import { appDataSource } from './database.js';
import { REGISTRY } from './settings-registry.js';

const env = readSettings(commonSettings);
configureLog('set-setting', env.LOG_LEVEL);
const [key, text, ...rest] = process.argv.slice(2);
const option = (name: string) => (rest.includes(name) ? (rest[rest.indexOf(name) + 1] ?? '') : '');

const dataSource = await appDataSource(env.DATABASE_URL).initialize();
try {
  const settings = new RuntimeSettings(dataSource, REGISTRY);
  await inSingleTenant(async () => {
    if (key === undefined) {
      for (const one of REGISTRY.values()) {
        const now = one.kind === 'switch' ? await settings.isOn(one) : await settings.integer(one);
        const about = one.kind === 'switch' ? `${one.canBeOff ? 'off stops' : 'cannot be off:'} ${one.stops}` : `${one.what} (${one.min} to ${one.max})`;
        process.stdout.write(`${one.key} = ${now}  ${about}\n`);
      }
      return;
    }
    // Only these forms become a value of another type; anything else stays text and is refused.
    const value = /^(true|false|-?\d+)$/.test(text ?? '') ? (JSON.parse(text as string) as unknown) : text;
    await settings.set(key, value, { who: option('--who'), reason: option('--reason') });
    process.stdout.write(`${key} is now ${text}\n`);
  });
} catch (error) {
  if (!(error instanceof SettingRefused)) throw error;
  process.stderr.write(`Refused: ${error.message}\n`);
  process.exitCode = 1;
} finally {
  await dataSource.destroy();
}
