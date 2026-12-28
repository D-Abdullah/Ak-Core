// Runs the shared skill check on ak-operations. The skill speaks of a copied project, so each path it names must exist
// where this repository keeps that part of a copy, and what it promises about the stack must still be in the code.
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
  'tooling/patterns/load.mjs': 'tooling/copy/skeleton-patterns/load.mjs',
  'tooling/patterns/load-limits.json': 'tooling/copy/skeleton-patterns/load-limits.json',
  'scripts/docs/new.mjs': 'tooling/copy/scripts/docs/new.mjs',
  'scripts/app/flow-test.sh': 'tooling/copy/skeleton/scripts/app/flow-test.sh',
  'libs/kernel/backend/platform/src/': 'tooling/copy/skeleton/libs/kernel/backend/platform/src',
};
// Also: files that a person or a run makes, a built file of the images, and words with a slash that are no path.
for (const path of [
  ...Object.keys(HERE), 'apps/api/dist/set-setting.js', '.scratch/', '.scratch/_tmp/', '.scratch/_tmp/incident', '.scratch/_tmp/incident/',
  '.scratch/_tmp/incident/app.log', '.scratch/_tmp/incident/profiles', '@app/platform', '--heap-prof-dir=/tmp/profiles',
  '"fetch(\'http://127.0.0.1:3000/health/ready\').then(async',
]) MAY_BE_MISSING.add(path);

run('ak-operations');
const found = Object.values(HERE).filter((path) => !existsSync(new URL(path, repo))).map((path) => `gone: ${path}`);
const platform = 'tooling/copy/skeleton/libs/kernel/backend/platform/src/';
if (!read(`${platform}database.ts`).includes('max: 10')) found.push('a program no longer takes 10 database connections');
if (!read(`${platform}spans.ts`).includes("'db.transaction' | 'provider.call'")) found.push('the timed steps changed');
if (!read('tooling/copy/skeleton/infra/docker/compose.local.yml').includes('47810')) found.push('the port of the page is no longer 47810');
for (const p of found) console.log(`FAILED ak-operations: ${p}`);
if (found.length) process.exitCode = 1;
else console.log('OK ak-operations: the paths are in a copy and the limits are in the code');
