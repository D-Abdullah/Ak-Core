/**
 * The tables of this installation: what each module in use brings. A new module adds its entry here.
 */
import { pingDatabase, stockDatabase } from '@app/ping';
import { createDataSource, outboxDatabase, settingsDatabase } from '@app/platform';

/** What each module in use brings to the database. */
export const APP_DATABASES = [outboxDatabase, settingsDatabase, pingDatabase, stockDatabase];

/** The connection of the API, with the tables of all modules in use. Open it with `openForApplication`. */
export function appDataSource(url: string) {
  return createDataSource(url, ...APP_DATABASES);
}
