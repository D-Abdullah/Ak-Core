// Runs the shared skill check on ak-devops. The skill speaks of a copied project, so each file of the project that it
// names must exist in what the copy gets, and the facts it states about the local stack must still hold.
// The shared rules are in ../ak/check.mjs.
// Usage: node tooling/claude/project/skills/ak-devops/check.mjs
import { existsSync, readFileSync } from 'node:fs';
import { MAY_BE_MISSING, run } from '../ak/check.mjs';

const repo = new URL('../../../../../', import.meta.url);
const has = (path) => existsSync(new URL(path, repo));
const read = (path) => readFileSync(new URL(path, repo), 'utf8');

/** A path of a copied project, and where this repository keeps it. */
const HERE = {
  'apps/README.md': 'tooling/copy/skeleton/apps/README.md',
  'infra/docker/compose.local.yml': 'tooling/copy/skeleton/infra/docker/compose.local.yml',
  'infra/docker/Dockerfile': 'tooling/copy/skeleton/infra/docker/Dockerfile',
  'infra/caddy/Caddyfile.local': 'tooling/copy/skeleton/infra/caddy/Caddyfile.local',
  'infra/caddy/web-test.sh': 'tooling/copy/skeleton/infra/caddy/web-test.sh',
  'scripts/app/': 'tooling/copy/skeleton/scripts/app/',
  'scripts/app/flow-test.sh': 'tooling/copy/skeleton/scripts/app/flow-test.sh',
  'scripts/app/outage-test.sh': 'tooling/copy/skeleton/scripts/app/outage-test.sh',
  '@app/platform': 'tooling/copy/skeleton/libs/kernel/backend/platform/src/settings.ts',
  '.github/workflows/': 'tooling/copy/tree/.github/workflows/README.md',
  '.github/dependabot.yml': 'tooling/copy/tree/.github/dependabot.yml',
  'private/': 'tooling/copy/tree/private/',
  'tooling/debug-kit/stack.compose.yaml': 'tooling/copy/debug-kit/stack.compose.yaml',
};
for (const path of Object.keys(HERE)) MAY_BE_MISSING.add(path);

run('ak-devops');
const found = Object.values(HERE).filter((home) => !has(home)).map((home) => `not in what a copy gets: ${home}`);
const compose = read('tooling/copy/skeleton/infra/docker/compose.local.yml');
const docker = read('tooling/copy/skeleton/infra/docker/Dockerfile');
for (const word of ['logging: *logging', 'service_completed_successfully', 'profiles: ["tools"]', '\n  lock:\n', '"127.0.0.1:']) {
  if (!compose.includes(word)) found.push(`compose.local.yml no longer holds: ${word.trim()}`);
}
if ((docker.match(/^FROM node:/gm) ?? []).length !== 2) found.push('Node no longer stands twice in the Dockerfile');
// The users and the locks that the skill names.
if (!/^USER 10001:10001$/m.test(docker)) found.push('the web image no longer runs as uid 10001');
if (!compose.includes('\nx-locked: &locked\n  read_only: true\n')) found.push('compose.local.yml no longer has x-locked, read-only');
for (const name of ['ci.yml', 'pull-request-text.yml']) {
  if (!has(`tooling/copy/tree/.github/workflows/${name}`)) found.push(`a copy no longer gets the workflow ${name}, which the skill describes`);
}
for (const p of found) console.log(`FAILED ak-devops: ${p}`);
if (found.length) process.exitCode = 1;
else console.log(`OK ak-devops: ${Object.keys(HERE).length} paths are in what a copy gets`);
