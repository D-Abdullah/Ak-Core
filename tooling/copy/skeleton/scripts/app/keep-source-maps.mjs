// The compiler writes the page into `apps/web/dist/staging`, which nothing serves. This takes the source maps out
// of it there, and only then moves the clean page to `dist/web/browser`, the served folder, and the maps to
// `dist/web/source-maps`, for the debug kit and for an error tool. So a build that stops anywhere leaves no map in
// the served folder. It fails when it finds no map: a build without maps cannot be debugged.
import { mkdirSync, readdirSync, renameSync, rmSync } from 'node:fs';
import { basename, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const dist = fileURLToPath(new URL('../../apps/web/dist/', import.meta.url));
const built = join(dist, 'staging/browser');
const taken = join(dist, 'staging/source-maps');
const served = join(dist, 'web/browser');
const kept = join(dist, 'web/source-maps');

const maps = readdirSync(built, { recursive: true }).filter((name) => name.endsWith('.map'));
if (!maps.length) throw new Error(`No source map in ${built}: check "sourceMap" in apps/web/angular.json.`);
rmSync(taken, { recursive: true, force: true });
mkdirSync(taken, { recursive: true });
for (const name of maps) renameSync(join(built, name), join(taken, basename(name)));
mkdirSync(join(dist, 'web'), { recursive: true });
for (const [from, to] of [[built, served], [taken, kept]]) {
  rmSync(to, { recursive: true, force: true });
  renameSync(from, to);
}
console.log(`${maps.length} source map(s) kept out of the served folder.`);
