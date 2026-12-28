/**
 * Brings the database up to date, sets up the user of the application with its rights and row rules, adds the
 * sample rows, then ends. It connects as the owner of the tables and runs before the API and the worker start,
 * for a new database and for one that exists already. It is for a local or test database; production
 * migrations run in CI.
 */
import 'reflect-metadata';
import { seedPings } from '@app/ping';
import { commonSettings, configureLog, createMigrationSource, log, readApplicationRole, readSettings, setUpApplicationRole } from '@app/platform';
import { APP_DATABASES } from './database.js';

const settings = readSettings(commonSettings);
const role = readApplicationRole();
configureLog('migrate', settings.LOG_LEVEL);

const dataSource = await createMigrationSource(settings.DATABASE_URL, ...APP_DATABASES).initialize();
try {
  const applied = await dataSource.runMigrations();
  await setUpApplicationRole(dataSource, role, APP_DATABASES);
  await seedPings(dataSource);
  log.info({ count: applied.length }, 'database.ready');
} finally {
  await dataSource.destroy();
}
