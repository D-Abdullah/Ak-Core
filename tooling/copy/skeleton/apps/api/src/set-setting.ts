/**
 * Lists the switches and numbers, or changes one. Until there is sign-in and a page for it, this command is
 * how the owner changes a setting; whoever can run it can change anything, so it is for operators only.
 *
 *   node apps/api/dist/set-setting.js
 *   node apps/api/dist/set-setting.js <key> <true|false|number> --who <name> --reason <why>
 */
import 'reflect-metadata';
import { commonSettings, configureLog, inSingleTenant, openForApplication, readSettings, RuntimeSettings, SettingRefused } from '@app/platform';
import { appDataSource } from './database.js';
import { REGISTRY } from './settings-registry.js';

const env = readSettings(commonSettings);
configureLog('set-setting', env.LOG_LEVEL);
const [key, text, ...rest] = process.argv.slice(2);

/** The words after the value: exactly `--who <name> --reason <why>`, in any order. Anything else is refused. */
function whoAndWhy(words: string[]): { who: string; reason: string } {
  const found = new Map<string, string>();
  for (let i = 0; i < words.length; i += 2) {
    const [name = '', value] = words.slice(i, i + 2);
    if (!['--who', '--reason'].includes(name)) throw new SettingRefused(`${name} is not --who or --reason (put a text of several words in quotes)`);
    // A forgotten value would take the next option as its text and store it in the history.
    if (value === undefined || value.startsWith('--')) throw new SettingRefused(`${name} has no value`);
    if (found.has(name)) throw new SettingRefused(`${name} is given twice`);
    found.set(name, value);
  }
  return { who: found.get('--who') ?? '', reason: found.get('--reason') ?? '' };
}

const dataSource = await openForApplication(appDataSource(env.DATABASE_URL));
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
    await settings.set(key, value, whoAndWhy(rest));
    process.stdout.write(`${key} is now ${text}\n`);
  });
} catch (error) {
  if (!(error instanceof SettingRefused)) throw error;
  process.stderr.write(`Refused: ${error.message}\n`);
  process.exitCode = 1;
} finally {
  await dataSource.destroy();
}
