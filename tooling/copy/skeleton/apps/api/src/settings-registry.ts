/**
 * The switches and numbers of this installation: what each module in use brings. A new module adds its list
 * here, and the test that switches everything off covers it from then on.
 */
import { stockSettings } from '@app/ping';
import { buildRegistry } from '@app/platform';

/** Every switch and number that this installation knows. A setting that is not here cannot be read or changed. */
export const REGISTRY = buildRegistry(stockSettings);
