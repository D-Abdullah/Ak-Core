// Runs the shared skill check on evidence-capture, and checks that what the skill says about a copied project is
// still so in the sources of the copy. The shared rules are in ../ak/check.mjs.
// Usage: node tooling/claude/project/skills/evidence-capture/check.mjs
import { existsSync, readFileSync } from 'node:fs';
import { MAY_BE_MISSING, run } from '../ak/check.mjs';

const repo = new URL('../../../../../', import.meta.url);
const read = (path) => readFileSync(new URL(path, repo), 'utf8');
const found = [];

// Files and scripts of a copied project.
for (const path of ['ai/evidence/', 'scripts/app/flow-test.sh', 'scripts/app/outage-test.sh', 'scripts/docs/trace.mjs',
  'scripts/docs/check.mjs', 'tooling/code-rules/check.mjs']) MAY_BE_MISSING.add(path);

run('evidence-capture');
for (const path of ['tooling/copy/skeleton/scripts/app/flow-test.sh', 'tooling/copy/skeleton/scripts/app/outage-test.sh',
  'tooling/copy/code-rules/check.mjs', 'tooling/copy/scripts/docs/trace.mjs', 'tooling/copy/scripts/docs/check.mjs']) {
  if (!existsSync(new URL(path, repo))) found.push(`gone: ${path}`);
}
if (!/^ {2}tools:$/m.test(read('tooling/copy/skeleton/infra/docker/compose.local.yml'))) found.push('the compose service tools is gone');
if (!read('tooling/copy/skeleton/infra/docker/Dockerfile').includes('CMD ["pnpm", "verify"]')) found.push('the tools run is no longer pnpm verify');
if (!read('tooling/copy/edition/files/.claude/hooks/protected-paths.conf').includes('ai/evidence/')) found.push('ai/evidence/ is no longer protected in a copy');
const skill = read('.claude/skills/evidence-capture/SKILL.md');
for (const words of ['**Decide before the run**', 'do not store or show its output', 'that the output is not stored and why', 'Never open a log to clean a secret out of it',
  'write it without secret values', 'without that number a test run is not `VERIFIED`']) {
  if (!skill.includes(words)) found.push(`the skill no longer says: ${words}`);
}

for (const p of found) console.log(`FAILED evidence-capture: ${p}`);
if (found.length) process.exitCode = 1;
