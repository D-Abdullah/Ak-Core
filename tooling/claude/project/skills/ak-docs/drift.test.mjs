// node --test tooling/claude/project/skills/ak-docs/drift.test.mjs
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { after, test } from 'node:test';
import { fileURLToPath } from 'node:url';

const script = fileURLToPath(new URL('drift.mjs', import.meta.url));
const made = [];
after(() => { for (const dir of made) rmSync(dir, { recursive: true, force: true }); });

/** A small project with one page. */
function project(page) {
  const dir = mkdtempSync(path.join(os.tmpdir(), 'drift-'));
  made.push(dir);
  const env = Object.fromEntries(Object.entries(process.env).filter(([k]) => !k.startsWith('GIT_')));
  execFileSync('git', ['-C', dir, 'init', '-q'], { env });
  mkdirSync(path.join(dir, 'scripts'));
  writeFileSync(path.join(dir, 'scripts/go.sh'), 'true\n');
  writeFileSync(path.join(dir, 'package.json'), '{"scripts":{"verify":"true"}}');
  writeFileSync(path.join(dir, 'compose.yaml'), 'services:\n  api:\n    environment:\n      PORT: ${WEB_PORT:-47810}\n');
  writeFileSync(path.join(dir, 'README.md'), page);
  return (...args) => spawnSync('node', [script, '--root', dir, ...args], { encoding: 'utf8' });
}

const TABLE = '| Setting | Default | Meaning |\n|---|---|---|\n';
const TRUE_PAGE = `Run \`bash scripts/go.sh\`, \`pnpm verify\` and \`docker compose up --build api\`.\n\n${TABLE}| \`WEB_PORT\` | \`47810\` | port |\n`;

test('a true page passes', () => {
  const run = project(TRUE_PAGE)();
  assert.equal(run.status, 0, run.stdout + run.stderr);
});

test('each kind of false statement is found', () => {
  const page = `\`scripts/gone.mjs\` \`node scripts/no.mjs\` \`pnpm verfy\` \`docker compose logs worker\`\n\n${TABLE}| \`WEB_PORT\` | \`47800\` | port |\n`;
  const run = project(page)();
  assert.equal(run.status, 1);
  for (const kind of ['path', 'script', 'pnpm', 'service', 'default']) assert.match(run.stdout, new RegExp(`README.md:\\d+: ${kind}: `), kind);
});

test('an ignored line is left out', () => {
  const run = project(`${TRUE_PAGE}\n\`scripts/gone.mjs\` <!-- drift-ignore -->\n`)();
  assert.equal(run.status, 0, run.stdout);
});

test('a check that compared nothing is not a pass', () => {
  assert.equal(project('No code here.\n')().status, 2);
  assert.equal(project(TRUE_PAGE)('missing.md').status, 2);
  assert.equal(project(TRUE_PAGE)('--nonsense').status, 2);
});
