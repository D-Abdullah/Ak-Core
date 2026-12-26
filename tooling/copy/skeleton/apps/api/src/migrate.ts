/**
 * Brings the database up to date and adds the sample rows, then ends. It runs before the API and the worker
 * start. It is for a local or test database; production migrations run in CI.
 */
import 'reflect-metadata';
import { seedPings } from '@app/ping';
import { commonSettings, configureLog, createMigrationSource, log, readSettings } from '@app/platform';
import { APP_DATABASES } from './database.js';

const settings = readSettings(commonSettings);
configureLog('migrate', settings.LOG_LEVEL);

const dataSource = await createMigrationSource(settings.DATABASE_URL, ...APP_DATABASES).initialize();
try {
  const applied = await dataSource.runMigrations();
  await seedPings(dataSource);
  log.info({ count: applied.length }, 'database.ready');
} finally {
  await dataSource.destroy();
}
