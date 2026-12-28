// Practice in finding faults. It makes a throwaway copy of the sample application, plants one of four faults
// in the copy (never in the project), runs it, does what a user would do, and keeps the logs in a folder of
// its own. Nothing in the logs or the names says what was planted. It needs Docker, and Playwright with a
// browser for the cases that use the page (DEBUG_KIT_PLAYWRIGHT can name the folder of the package).
//   node faults.mjs <good|1|2|3|4|all> [--out <logs>] [--work <copy>] [--project <compose name>] [--port <n>]
// The stack of the given Compose project is removed with its data after each case. A folder is emptied only
// when this script made it; it leaves a marker file there to know. A folder whose path holds a symbolic link is
// refused.
import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, lstatSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import process from 'node:process';
import { setTimeout as sleep } from 'node:timers/promises';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';

const PLANTS = JSON.parse(Buffer.from([
  'eyIxIjogeyJhcmVhIjogInNlcnZlciIsICJmaWxlIjogImxpYnMvZG9tYWluL3Bpbmcvc3JjL3Bpbmcuc2VydmljZS50cyIsICJm',
  'cm9tIjogInByb2Nlc3NlZEF0OiByb3cucHJvY2Vzc2VkQXQ/LnRvSVNPU3RyaW5nKCkgPz8gbnVsbCwiLCAidG8iOiAicHJvY2Vz',
  'c2VkQXQ6IHJvdy5wcm9jZXNzZWRBdCEudG9JU09TdHJpbmcoKSwifSwgIjIiOiB7ImFyZWEiOiAic2VydmVyIiwgImZpbGUiOiAi',
  'bGlicy9kb21haW4vcGluZy9zcmMvcGluZy5tb2R1bGUudHMiLCAiZnJvbSI6ICJydW46ICh7IHBpbmdJZCB9KSA9PiB0aGlzLnBp',
  'bmdzLmNvbXBsZXRlKHBpbmdJZCksIiwgInRvIjogInJ1bjogKHsgcGluZ0lkIH0pID0+IHtcbiAgICAgICAgY29uc3QgY29tcGxl',
  'dGUgPSB0aGlzLnBpbmdzLmNvbXBsZXRlO1xuICAgICAgICByZXR1cm4gY29tcGxldGUocGluZ0lkKTtcbiAgICAgIH0sIn0sICIz',
  'IjogeyJhcmVhIjogInBhZ2UiLCAiZmlsZSI6ICJhcHBzL3dlYi9zcmMvYXBwL2FwcC50cyIsICJmcm9tIjogIiAgICAgIGF3YWl0',
  'IGNyZWF0ZVBpbmcoc2VudCk7XG4iLCAidG8iOiAiICAgICAgY29uc3QgY3JlYXRlZCA9IGF3YWl0IGNyZWF0ZVBpbmcoc2VudCk7',
  'XG4gICAgICBjcmVhdGVkLnByb2Nlc3NlZEF0IS5zbGljZSgxMSwgMTkpO1xuIn0sICI0IjogeyJhcmVhIjogImRldmljZSIsICJm',
  'aWxlIjogImRldmljZS1zaW0ubWpzIiwgImZyb20iOiAiICAgIHdoaWxlICh0aGlzLnF1ZXVlLmxlbmd0aCkge1xuICAgICAgY29u',
  'c3QgbWVzc2FnZSA9IHRoaXMucXVldWVbMF07XG4iLCAidG8iOiAiICAgIGZvciAobGV0IG5leHQgPSAwOyBuZXh0IDwgdGhpcy5x',
  'dWV1ZS5sZW5ndGg7IG5leHQgKz0gMSkge1xuICAgICAgY29uc3QgbWVzc2FnZSA9IHRoaXMucXVldWVbbmV4dF07XG4ifX0=',
].join(''), 'base64').toString());

const KIT = fileURLToPath(new URL('.', import.meta.url));
const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    out: { type: 'string', default: '.scratch/debug-kit/cases' },
    work: { type: 'string', default: '.scratch/debug-kit/test-copy' },
    project: { type: 'string', default: 'debug-cases' },
    port: { type: 'string', default: '47840' },
  },
});
const wanted = positionals[0] === 'all' ? ['good', '1', '2', '3', '4'] : positionals;
if (!wanted.length || wanted.some((name) => name !== 'good' && !PLANTS[name])) {
  process.stderr.write('Use: node faults.mjs <good|1|2|3|4|all> [--out folder] [--work folder] [--project name] [--port n]\n');
  process.exit(2);
}

// In a project made from the template the kit sits in tooling/debug-kit; in the template, beside the skeleton.
const app = [resolve(KIT, '../skeleton'), resolve(KIT, '../..')].find((folder) => existsSync(join(folder, 'compose.yaml')));
const design = [join(app, 'design/ak-default/exports'), resolve(app, '../../../design/ak-default/exports')].find(existsSync);
const work = resolve(values.work);
const out = resolve(values.out);
const env = { ...process.env, WEB_PORT: values.port };

const docker = (args, cwd = work) =>
  execFileSync('docker', args, { cwd, env, encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'], maxBuffer: 256 * 1024 * 1024 });
const compose = (...args) => docker(['compose', '-p', values.project, '-f', 'compose.yaml', ...args]);

const MARKER = '.made-by-faults';
/** A link would send the writing, and the emptying, to a place that the name of the folder does not show. */
function refuseLinks(path) {
  for (let part = path; part !== dirname(part); part = dirname(part)) {
    if (lstatSync(part, { throwIfNoEntry: false })?.isSymbolicLink()) {
      throw new Error(`${part} is a symbolic link, so nothing is written there. Name the real folder.`);
    }
  }
}

/** An empty folder at this place. What somebody else put there is never deleted. */
function freshFolder(path) {
  refuseLinks(path);
  if (existsSync(path) && readdirSync(path).length && !existsSync(join(path, MARKER))) {
    throw new Error(`${path} was not made by this script, so it is not emptied. Name another folder, or delete it yourself.`);
  }
  rmSync(path, { recursive: true, force: true });
  mkdirSync(path, { recursive: true });
  writeFileSync(join(path, MARKER), '');
}

function copyProject() {
  freshFolder(work);
  const skip = /(^|\/)(node_modules|dist|\.angular|\.env[^/]*|\.scratch|\.git)$/;
  // One by one, because a folder cannot be copied into itself and the copy normally lies inside the project.
  for (const name of readdirSync(app)) {
    const from = join(app, name);
    if (skip.test(from) || `${work}/`.startsWith(`${from}/`)) continue;
    cpSync(from, join(work, name), { recursive: true, filter: (path) => !skip.test(path) });
  }
  cpSync(design, join(work, 'design/ak-default/exports'), { recursive: true });
}

function plant(folder, { file, from, to }) {
  const path = join(folder, file);
  const text = readFileSync(path, 'utf8');
  if (!text.includes(from)) throw new Error(`The code of ${file} has changed: this case must be written again.`);
  writeFileSync(path, text.replace(from, to));
}

/** Images of the planted copy, built on the images of the sample, so that nothing is downloaded. */
function images(change) {
  copyProject();
  compose('build', 'tools', 'web');
  if (change) plant(work, change);
  const server = `${values.project}-planted-server`;
  const web = `${values.project}-planted-web`;
  const page = change?.area === 'page';
  writeFileSync(join(work, 'planted.Dockerfile'), [
    `FROM ${values.project}-tools AS build`,
    'COPY apps apps',
    'COPY libs libs',
    `RUN node_modules/.bin/tsc -b${page ? ' && pnpm --filter @app/web build' : ''}`,
    'FROM build AS server',
    'ENV NODE_ENV=production',
    'USER node',
    `FROM ${values.project}-web AS web`,
    ...(page ? ['COPY --from=build /repo/apps/web/dist/web/browser /srv'] : []),
  ].join('\n'));
  for (const [target, tag] of [['server', server], ['web', web]]) {
    docker(['build', '-q', '-f', 'planted.Dockerfile', '--target', target, '-t', tag, '.']);
  }
  const use = (name, image) => `  ${name}:\n    image: ${image}\n    build: !reset null`;
  writeFileSync(join(work, 'planted.yaml'), ['services:', ...['migrate', 'api', 'worker'].map((s) => use(s, server)), use('web', web), ''].join('\n'));
}

/** Opens the page, sends one check and waits. Returns what a user could tell about it. */
async function useThePage() {
  const from = process.env.DEBUG_KIT_PLAYWRIGHT;
  const { chromium } = await import(from ? pathToFileURL(join(resolve(from), 'index.mjs')).href : 'playwright');
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    await page.goto(`http://127.0.0.1:${values.port}`);
    await page.click('label[lang=en]');
    await page.fill('#label', 'morning check');
    await page.click('button[type=submit]');
    // Long enough for the worker to try more than once and for the page to send what it recorded.
    await sleep(9000);
    const alerts = await page.locator('[role=alert]').allInnerTexts();
    const list = await page.locator('li').allInnerTexts();
    return [
      'Done: opened the page, switched to English, sent one check named "morning check", waited nine seconds.',
      `Messages on the screen: ${alerts.length ? alerts.join(' / ') : 'none'}`,
      `The list on the screen: ${list.join(' / ') || 'empty'}`,
    ].join('\n').replace(/\n{2,}/g, '\n');
  } finally {
    await browser.close();
  }
}

async function runStack(name) {
  const folder = join(out, name === 'good' ? 'good' : `case-${name}`);
  freshFolder(folder);
  images(PLANTS[name]);
  const files = ['-f', 'planted.yaml'];
  try {
    compose(...files, 'up', '-d', '--wait', '--no-build', 'web', 'worker');
    const started = new Date().toISOString();
    writeFileSync(join(folder, 'what-was-done.txt'), `${await useThePage()}\n`);
    // The maps of the build that ran, for the source line of a browser error.
    compose(...files, 'cp', 'api:/repo/apps/web/dist/web/source-maps', join(folder, 'source-maps'));
    writeFileSync(join(folder, 'server.log'), compose(...files, 'logs', '--no-color', '--no-log-prefix', '--since', started, 'api', 'worker'));
  } finally {
    compose(...files, 'down', '--volumes');
  }
  // The source that ran, for whoever looks for the cause.
  const source = join(resolve(values.work, '..'), 'case-sources', name);
  freshFolder(source);
  for (const part of ['apps', 'libs']) cpSync(join(work, part), join(source, part), { recursive: true });
  return folder;
}

async function runDevice(name) {
  const folder = join(out, `case-${name}`);
  const source = join(resolve(values.work, '..'), 'case-sources', name);
  freshFolder(folder);
  freshFolder(source);
  for (const file of ['device-sim.mjs', 'logs.mjs']) cpSync(join(KIT, file), join(source, file));
  plant(source, PLANTS[name]);
  execFileSync(process.execPath, [join(source, 'device-sim.mjs'), '--out', folder, '--messages', '12'], { stdio: 'ignore' });
  writeFileSync(join(folder, 'what-was-done.txt'), 'Done: ran one simulated device for twelve messages; its link was cut for a while in the middle.\n');
  return folder;
}

for (const name of wanted) {
  const folder = PLANTS[name]?.area === 'device' ? await runDevice(name) : await runStack(name);
  process.stdout.write(`${name}: logs in ${folder}\n`);
}
