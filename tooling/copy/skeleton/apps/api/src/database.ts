/**
 * The tables of this installation: what each module in use brings. A new module adds its entry here.
 */
import { pingDatabase, stockDatabase } from '@app/ping';
import { createDataSource, outboxDatabase, settingsDatabase } from '@app/platform';

export function appDataSource(url: string) {
  return createDataSource(url, outboxDatabase, settingsDatabase, pingDatabase, stockDatabase);
}
