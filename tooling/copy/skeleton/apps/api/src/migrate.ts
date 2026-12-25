/**
 * Brings the database up to date and adds the sample rows, then ends. It runs before the API and the worker
 * start. It is for a local or test database; production migrations run in CI.
 */
import 'reflect-metadata';
import { seedPings } from '@app/ping';
import { commonSettings, configureLog, log, readSettings } from '@app/platform';
import { appDataSource } from './database.js';

const settings = readSettings(commonSettings);
configureLog('migrate', settings.LOG_LEVEL);

const dataSource = await appDataSource(settings.DATABASE_URL).initialize();
try {
  const applied = await dataSource.runMigrations();
  await seedPings(dataSource);
  log.info({ migrations: applied.map((migration) => migration.name) }, 'database.ready');
} finally {
  await dataSource.destroy();
}
