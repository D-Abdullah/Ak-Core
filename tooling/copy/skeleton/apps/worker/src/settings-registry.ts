/**
 * The switches and numbers of this installation, as the jobs see them. The list is the same as in
 * apps/api/src/settings-registry.ts: a new module adds its settings to both, and the test beside this file
 * refuses a difference.
 */
import { stockSettings } from '@app/ping';
import { buildRegistry } from '@app/platform';

/** Every switch and number that a job may read. */
export const REGISTRY = buildRegistry(stockSettings);
