// Moves the source maps of the built page out of the folder that is served, to `dist/web/source-maps`, for the
// debug kit and for an error tool. It fails when it finds none: a build without maps cannot be debugged.
import { mkdirSync, readdirSync, renameSync, rmSync } from 'node:fs';
import { basename, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const built = fileURLToPath(new URL('../../apps/web/dist/web/', import.meta.url));
const served = join(built, 'browser');
const kept = join(built, 'source-maps');

const maps = readdirSync(served, { recursive: true }).filter((name) => name.endsWith('.map'));
if (!maps.length) throw new Error(`No source map in ${served}: check "sourceMap" in apps/web/angular.json.`);
rmSync(kept, { recursive: true, force: true });
mkdirSync(kept, { recursive: true });
for (const name of maps) renameSync(join(served, name), join(kept, basename(name)));
console.log(`${maps.length} source map(s) kept out of the served folder.`);
