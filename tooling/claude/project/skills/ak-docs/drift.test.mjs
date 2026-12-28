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
const TRUE_PAGE = `Run \`bash scripts/go.sh\`, \`pnpm verify\`, \`docker compose up --build api web\` and \`docker compose run --rm --user "$(id -u):$(id -g)" api ls\`.\n\n${table('47810')}`;

const ends = (run, status, pattern) => {
  assert.equal(run.status, status, run.stdout + run.stderr);
  if (pattern) assert.match(run.stdout + run.stderr, pattern);
};

test('a true page passes', () => ends(project(TRUE_PAGE)(), 0));

test('each kind of false statement is drift', () => {
  const run = project(`\`scripts/gone.mjs\` \`node --test scripts/no.mjs\` \`pnpm run verfy\` \`docker compose logs worker\`\n\n${table('47800')}`)();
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
  ends(project('`pnpm --filter @app/web run verify`\n', more)(), 1, /apps\/web\/package.json has no script "verify"/);
  ends(project('`pnpm --filter @app/web verify`\n', more)(), 2, /verify/);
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

// What the script does not read to the end is never a pass.
const YML = (service, value) => `services:\n  ${service}:\n    environment:\n      PORT: \${WEB_PORT:-${value}}\n`;
const fence = (text) => `${TRUE_PAGE}\n\`\`\`bash\n${text}\n\`\`\`\n`;
const after_ = (text) => project(`${TRUE_PAGE}\n${text}\n`);

test('the override file counts under every name, and several defaults are not compared', () => {
  ends(project(TRUE_PAGE, { 'compose.override.yml': YML('api', 1) })(), 2, /several/);
  ends(project(TRUE_PAGE, { 'docker-compose.override.yaml': YML('api', 1) })(), 2, /several/);
});
test('of two main files the one that Compose takes is read, and it says so', () => {
  ends(project(TRUE_PAGE, { 'docker-compose.yml': YML('worker', 1) })(), 0, /note: .*compose\.yaml/);
});
test('an include or services that it does not read are not compared', () => {
  ends(project(TRUE_PAGE, { 'compose.yaml': 'include:\n  - path: infra/compose.local.yml\n' })(), 2, /include/);
  ends(project(TRUE_PAGE, { 'infra/compose.local.yml': 'services:\n    api:\n        image: x\n' })(), 2, /services/);
});
test('a quoted service key and CRLF files are read', () => {
  const quoted = { 'infra/compose.local.yml': 'services:\n  "api":\n    environment:\n      PORT: ${WEB_PORT:-47810}\n  web:\n    image: x\n' };
  ends(project(TRUE_PAGE, quoted)(), 0);
  ends(project('```bash\r\ndocker compose up worker\r\n```\r\n')(), 1, /"worker"/);
});

test('a command that goes on in the next line is not compared', () => {
  for (const text of ['docker compose up api \\\n  worker', 'docker \\\n  compose up worker', 'pnpm \\\n  gone', 'bash \\\n  scripts/gone.sh']) {
    ends(project(fence(text))(), 2, /next line/);
  }
});
test('every file of node --test and every scaled service is checked, or not compared', () => {
  ends(after_('`node --test scripts/go.sh scripts/gone.mjs`')(), 1, /gone\.mjs/);
  ends(after_('`docker compose up --scale gone=2 api`')(), 1, /"gone"/);
  ends(after_('`docker compose up --scale=gone=2 api`')(), 1, /"gone"/);
  ends(after_('`node "scripts/gone.mjs"`')(), 1, /gone\.mjs/);
  for (const text of ['`node --env-file x.env scripts/gone.mjs`', '`node scripts/gone.ts`', '`sh -c "x"`', '`docker-compose up gone`']) {
    ends(after_(text)(), 2, /cannot compare/);
  }
});
test('a pnpm word that is no script and no known command is not compared', () => {
  for (const word of ['tsc -b', 'verfy', 'patch-commit x']) ends(after_(`\`pnpm ${word}\``)(), 2, /cannot compare/);
  ends(after_('`pnpm rm x` and `pnpm self-update`')(), 0);
});

const rows = (head, row) => `${head}\n${head.replace(/[^|]+/g, '---')}\n${row}\n`;
test('a settings table is found in any column and header form, or not compared', () => {
  for (const text of [
    rows('| Setting | **Default** |', '| `WEB_PORT` | `1` |'),
    rows('| Meaning | Setting | Default |', '| port | `WEB_PORT` | `1` |'),
    rows('| Default | Setting |', '| `1` | `WEB_PORT` |'),
    ' | Setting | Local default |\n |---|---|\n | `WEB_PORT` | `1` |',
    'Setting | Default\n---|---\n`WEB_PORT` | `1`',
  ]) ends(after_(text)(), 1, /WEB_PORT is said to be "1"/);
  for (const text of [
    rows('| Setting | Default |', '| WEB_PORT | `47810` |'),
    rows('| Setting | Default |', '| `WEB_PORT` | |'),
    rows('| What | Setting | Also | Default |', '| x | `WEB_PORT` | `OTHER` | `47810` |'),
    rows('| Setting | Default | Default |', '| `WEB_PORT` | `47810` | `1` |'),
  ]) ends(after_(text)(), 2, /cannot compare/);
});

test('the last line counts what was done', () => {
  const run = after_('`pnpm run verfy` `pnpm tsc`')();
  assert.deepEqual(JSON.parse(run.stdout.trim().split('\n').at(-1)), { documents: 1, statements: 7, findings: 1, notCompared: 1 });
});

test('a check that compared nothing is not a pass', () => {
  ends(project('No code here.\n')(), 2);
  ends(project(TRUE_PAGE)('missing.md'), 2);
  ends(project(TRUE_PAGE)('--nonsense'), 2);
});
