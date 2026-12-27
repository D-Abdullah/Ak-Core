// The build of the page never puts a source map into the folder that is served, also when it stops midway. The
// compiler is played by files written where angular.json says it writes; the script that follows it is real.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import process from 'node:process';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const KIT = fileURLToPath(new URL('.', import.meta.url));
// In a project the kit sits in tooling/debug-kit; in the template, beside the skeleton.
const APP = [resolve(KIT, '../skeleton'), resolve(KIT, '../..')].find((folder) => existsSync(join(folder, 'compose.yaml')));
const read = (path) => readFileSync(join(APP, path), 'utf8');

/** Makes the second move of a file fail, as a full disk or a stopped build would. */
const BREAK = `data:text/javascript,${encodeURIComponent(
  "import fs from 'node:fs'; import { syncBuiltinESMExports } from 'node:module'; const move = fs.renameSync; let n = 0;" +
    "fs.renameSync = (...args) => { if (++n === 2) throw new Error('planted'); return move(...args); }; syncBuiltinESMExports();",
)}`;

test('no map reaches the served folder, after a whole build or a part of one', (t) => {
  const root = mkdtempSync(join(tmpdir(), 'build-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const web = join(root, 'apps/web');
  const output = JSON.parse(read('apps/web/angular.json')).projects.web.architect.build.options.outputPath;
  // What the web image serves.
  const served = join(root, /^COPY --from=build \/repo\/(apps\/web\/dist\/\S+) \/srv$/m.exec(read('infra/docker/Dockerfile'))[1]);
  const kept = join(web, 'dist/web/source-maps');
  const script = join(root, 'scripts/app/keep-source-maps.mjs');
  mkdirSync(dirname(script), { recursive: true });
  cpSync(join(APP, 'scripts/app/keep-source-maps.mjs'), script);

  /** The compiler empties its output folder and writes the page with its maps. */
  const compile = (hash) => {
    rmSync(join(web, output), { recursive: true, force: true });
    const browser = join(web, output, 'browser');
    mkdirSync(browser, { recursive: true });
    for (const name of ['index.html', `main-${hash}.js`, `main-${hash}.js.map`, `chunk-${hash}.js`, `chunk-${hash}.js.map`]) writeFileSync(join(browser, name), name);
  };
  const keep = (...node) => spawnSync(process.execPath, [...node, script], { encoding: 'utf8' });
  const files = (folder) => (existsSync(folder) ? readdirSync(folder, { recursive: true }).sort() : []);
  const maps = (folder) => files(folder).filter((name) => name.endsWith('.map'));

  compile('ONE');
  assert.deepEqual(maps(served), [], 'stopped after the compiler');
  assert.notEqual(keep('--import', BREAK).status, 0);
  assert.deepEqual(maps(served), [], 'stopped while the maps were moved');

  for (const hash of ['TWO', 'SIX']) {
    compile(hash);
    const done = keep();
    assert.equal(done.status, 0, done.stderr);
    assert.deepEqual(files(served), [`chunk-${hash}.js`, 'index.html', `main-${hash}.js`]);
    assert.deepEqual(files(kept), [`chunk-${hash}.js.map`, `main-${hash}.js.map`]);
  }

  compile('BAD');
  for (const name of maps(join(web, output, 'browser'))) rmSync(join(web, output, 'browser', name));
  assert.notEqual(keep().status, 0, 'a build without maps is refused');
  assert.ok(existsSync(join(served, 'main-SIX.js')), 'and the last good page stays');
});
