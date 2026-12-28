// Runs the shared skill check on ak-operations. The skill speaks of a copied project, so each path it names must exist
// where this repository keeps that part of a copy, what it promises about the stack must still be in the code, and its
// scripts must still take the target of the load from the running stack and never write over an earlier log.
// Usage: node tooling/claude/project/skills/ak-operations/check.mjs
import { existsSync, readFileSync } from 'node:fs';
import { MAY_BE_MISSING, run } from '../ak/check.mjs';

const repo = new URL('../../../../../', import.meta.url);
const read = (path) => readFileSync(new URL(path, repo), 'utf8');

/** A path of a copied project, and where it is kept here. */
const HERE = {
  'tooling/debug-kit/stuck-work.sql': 'tooling/copy/debug-kit/stuck-work.sql',
  'tooling/debug-kit/alerts.mjs': 'tooling/copy/debug-kit/alerts.mjs',
  'tooling/debug-kit/errors.mjs': 'tooling/copy/debug-kit/errors.mjs',
  'tooling/debug-kit/trace.mjs': 'tooling/copy/debug-kit/trace.mjs',
  'tooling/debug-kit/export-otlp.mjs': 'tooling/copy/debug-kit/export-otlp.mjs',
  'tooling/debug-kit/stack.compose.yaml': 'tooling/copy/debug-kit/stack.compose.yaml',
  'tooling/debug-kit/runbooks/': 'tooling/copy/debug-kit/runbooks',
  'tooling/patterns/load-limits.json': 'tooling/copy/skeleton-patterns/load-limits.json',
  'scripts/docs/new.mjs': 'tooling/copy/scripts/docs/new.mjs',
  'scripts/app/flow-test.sh': 'tooling/copy/skeleton/scripts/app/flow-test.sh',
  'libs/kernel/backend/platform/src/': 'tooling/copy/skeleton/libs/kernel/backend/platform/src',
};
// Also: files that a person or a run makes, a built file of the images, and words with a slash that are no path.
for (const path of [
  ...Object.keys(HERE), 'apps/api/dist/set-setting.js', '.scratch/_tmp/', '@app/platform',
  '"fetch(\'http://127.0.0.1:3000/health/ready\').then(async',
]) MAY_BE_MISSING.add(path);

run('ak-operations');

const skillFile = (name) => read(`tooling/claude/project/skills/ak-operations/${name}`);
const files = { 'SKILL.md': skillFile('SKILL.md'), 'profile.sh': skillFile('profile.sh'), 'save-logs.sh': skillFile('save-logs.sh') };
const GUARDS = {
  'profile.sh': ['set -euo pipefail', 'require_same_settings', 'database="$(active_database)"', 'address="$(web_address)"', 'load.mjs --url "$address"'],
  'save-logs.sh': ['set -euo pipefail', 'mktemp -d ".scratch/_tmp/incident-', 'docker compose logs --no-color api worker web >"$folder/app.log"'],
};
const problems = (set) => {
  const found = [];
  for (const [name, words] of Object.entries(GUARDS)) for (const word of words) if (!set[name].includes(word)) found.push(`${name} no longer holds: ${word}`);
  for (const [name, text] of Object.entries(set)) {
    if (/--url\s+["']?http/.test(text)) found.push(`${name}: the load goes to a typed address`);
    if (/>\s*\.scratch\//.test(text)) found.push(`${name} writes over a fixed file`);
  }
  return found;
};
const found = problems(files);
for (const path of Object.values(HERE)) if (!existsSync(new URL(path, repo))) found.push(`gone: ${path}`);
const broken = {
  'a typed address': ['profile.sh', 'load.mjs --url "$address"', 'load.mjs --url http://127.0.0.1:47810'],
  'another database of the shell is accepted': ['profile.sh', 'require_same_settings', 'true'],
  'a fixed log file': ['SKILL.md', 'bash .claude/skills/ak-operations/save-logs.sh', 'docker compose logs api > .scratch/_tmp/app.log'],
};
for (const [label, [name, from, to]] of Object.entries(broken)) {
  if (!files[name].includes(from)) found.push(`the case "${label}" no longer applies`);
  else if (problems({ ...files, [name]: files[name].replace(from, to) }).length <= problems(files).length) found.push(`a broken copy passed (${label})`);
}
const platform = 'tooling/copy/skeleton/libs/kernel/backend/platform/src/';
if (!read(`${platform}database.ts`).includes('max: 10')) found.push('a program no longer takes 10 database connections');
if (!read(`${platform}spans.ts`).includes("'db.transaction' | 'provider.call'")) found.push('the timed steps changed');
for (const p of found) console.log(`FAILED ak-operations: ${p}`);
if (found.length) process.exitCode = 1;
else console.log(`OK ak-operations: the paths are in a copy, the limits are in the code, ${Object.keys(broken).length} broken copies are refused`);
