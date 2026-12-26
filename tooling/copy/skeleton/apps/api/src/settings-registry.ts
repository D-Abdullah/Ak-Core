/**
 * The switches and numbers of this installation: what each module in use brings. A new module adds its list
 * here, and the test that switches everything off covers it from then on.
 */
import { stockSettings } from '@app/ping';
import { buildRegistry } from '@app/platform';

export const REGISTRY = buildRegistry(stockSettings);
