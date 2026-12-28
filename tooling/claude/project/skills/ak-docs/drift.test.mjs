// node --test tooling/claude/project/skills/ak-docs/drift.test.mjs
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { after, test } from 'node:test';
import { fileURLToPath } from 'node:url';

const script = fileURLToPath(new URL(process.env.DRIFT ?? 'drift.mjs', import.meta.url));
const made = [];
after(() => { for (const dir of made) rmSync(dir, { recursive: true, force: true }); });

const COMPOSE = {
  'compose.yaml': 'include:\n  - infra/compose.local.yml\n',
  'infra/compose.local.yml': 'services:\n  api:\n    environment:\n      PORT: ${WEB_PORT:-47810}\n  web:\n    image: x\n',
};

/** A small project: its files by name; a value of null leaves a standard file out. */
function project(page, more = {}) {
  const dir = mkdtempSync(path.join(os.tmpdir(), 'drift-'));
  made.push(dir);
  const env = Object.fromEntries(Object.entries(process.env).filter(([k]) => !k.startsWith('GIT_')));
  execFileSync('git', ['-C', dir, 'init', '-q'], { env });
  const files = { 'scripts/go.sh': 'true\n', 'package.json': '{"scripts":{"verify":"true"}}', ...COMPOSE, 'README.md': page, ...more };
  for (const [name, text] of Object.entries(files)) {
    if (text === null) continue;
    mkdirSync(path.join(dir, path.dirname(name)), { recursive: true });
    writeFileSync(path.join(dir, name), text);
  }
  return (...args) => spawnSync('node', [script, '--root', dir, ...args], { encoding: 'utf8' });
}

const table = (value, name = 'WEB_PORT') => `| Setting | Default | Meaning |\n|---|---|---|\n| \`${name}\` | \`${value}\` | port |\n`;
const TRUE_PAGE = `Run \`bash scripts/go.sh\`, \`pnpm verify\`, \`docker compose up --build api web\` and \`docker compose run --rm --user "$(id -u):$(id -g)" api node x\`.\n\n${table('47810')}`;

const ends = (run, status, pattern) => {
  assert.equal(run.status, status, run.stdout + run.stderr);
  if (pattern) assert.match(run.stdout + run.stderr, pattern);
};

test('a true page passes', () => ends(project(TRUE_PAGE)(), 0));

test('each kind of false statement is drift', () => {
  const run = project(`\`scripts/gone.mjs\` \`node --test scripts/no.mjs\` \`pnpm verfy\` \`docker compose logs worker\`\n\n${table('47800')}`)();
  assert.equal(run.status, 1, run.stdout);
  for (const kind of ['path', 'script', 'pnpm', 'service', 'default']) assert.match(run.stdout, new RegExp(`README.md:\\d+: ${kind}: `), kind);
});

// R02: a source that is gone is not a pass.
test('a documented default that Compose no longer has is reported', () => {
  const more = { 'infra/compose.local.yml': 'services:\n  api:\n    image: x\n  web:\n    image: x\n' };
  ends(project(TRUE_PAGE, more)(), 2, /README.md:\d+: cannot compare: default of WEB_PORT/);
});
test('a missing manifest is reported', () => ends(project(TRUE_PAGE, { 'package.json': null })(), 2, /pnpm verify: package.json/));
test('a missing Compose file is reported', () => ends(project(TRUE_PAGE, { 'compose.yaml': null })(), 2, /service api: the project has no compose.yaml/));
test('a missing included file is reported', () => ends(project(TRUE_PAGE, { 'infra/compose.local.yml': null })(), 2, /infra\/compose.local.yml cannot be read/));

// R03: every service, and only the files that start the project.
test('every service of up is checked, and only the first of run and exec', () => {
  ends(project('`docker compose up api worker`\n')(), 1, /service: .*"worker"/);
  ends(project('`docker compose exec api worker --help` and `docker compose run --rm api worker`\n')(), 0);
});
test('a Compose file that the project does not start with changes nothing', () => {
  const more = { 'tooling/other.compose.yaml': 'services:\n  worker:\n    environment:\n      A: ${WEB_PORT:-47800}\n' };
  const run = project(`\`docker compose up worker\`\n\n${table('47800')}`, more)();
  ends(run, 1, /"worker"/);
  assert.match(run.stdout, /WEB_PORT is said to be "47800"/);
});
test('a flag or an operand that it cannot read is reported', () => {
  ends(project('`docker compose -f other.yaml up api`\n')(), 2, /before the command/);
  ends(project('`docker compose up --odd api`\n')(), 2, /--odd/);
  ends(project('`pnpm -r verify`\n')(), 2, /flag before/);
});

test('a script of one package is compared with that package', () => {
  const more = { 'apps/web/package.json': '{"name":"@app/web","scripts":{"typecheck":"true"}}' };
  ends(project('`pnpm --filter @app/web typecheck`\n', more)(), 0);
  ends(project('`pnpm --filter @app/web verify`\n', more)(), 1, /apps\/web\/package.json has no script "verify"/);
  ends(project('`pnpm --filter @app/gone typecheck`\n', more)(), 1, /no package.json is named/);
});

// R07: only a column headed "Default", and only the index leaves a document that is not started out.
test('a table without a Default column is not a settings table', () => {
  ends(project(`${TRUE_PAGE}\n| Who | Helper |\n|---|---|\n| \`WEB_PORT\` | \`set.js\` |\n`)(), 0);
});
test('an unstarted document is left out in the index only', () => {
  const row = '| BRS | `docs/02-business/BRS.md` | not started |\n';
  ends(project(TRUE_PAGE, { 'docs/README.md': row })(), 0);
  ends(project(TRUE_PAGE, { 'apps/README.md': row })(), 1, /apps\/README.md:1: path/);
  ends(project(TRUE_PAGE, { 'docs/README.md': '| BRS | `docs/02-business/BRS.md` | draft |\n' })(), 1, /docs\/README.md:1: path/);
});

test('an ignored line is left out', () => ends(project(`${TRUE_PAGE}\n\`scripts/gone.mjs\` <!-- drift-ignore -->\n`)(), 0));

test('a check that compared nothing is not a pass', () => {
  ends(project('No code here.\n')(), 2);
  ends(project(TRUE_PAGE)('missing.md'), 2);
  ends(project(TRUE_PAGE)('--nonsense'), 2);
});
