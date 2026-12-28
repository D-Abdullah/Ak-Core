// Runs the shared skill check on ak-recovery. The skill speaks of a copied project, so each path it names must exist
// where this repository keeps that part of a copy, and the parts of the restore that a drill proved must stay.
// Usage: node tooling/claude/project/skills/ak-recovery/check.mjs
import { existsSync, readFileSync } from 'node:fs';
import { MAY_BE_MISSING, run } from '../ak/check.mjs';

const repo = new URL('../../../../../', import.meta.url);
const read = (path) => readFileSync(new URL(path, repo), 'utf8');

/** A path of a copied project, and where it is kept here. */
const HERE = {
  'apps/README.md': 'tooling/copy/skeleton/apps/README.md',
  'tooling/debug-kit/stuck-work.sql': 'tooling/copy/debug-kit/stuck-work.sql',
  'scripts/app/flow-test.sh': 'tooling/copy/skeleton/scripts/app/flow-test.sh',
  'docs/13-operations/': 'tooling/copy/tree/docs/13-operations',
};
for (const path of Object.keys(HERE)) MAY_BE_MISSING.add(path);

run('ak-recovery');
const problems = (skill) => {
  const found = [];
  for (const word of [
    'counts.sql', '--exit-on-error --single-transaction --no-owner --no-acl', 'BYPASSRLS', 'export POSTGRES_DB=app_restored QUEUE_PREFIX=restored',
    'Always stop for the owner', 'under the **same project name**', 'not sent again', 'run **again**',
  ]) if (!skill.includes(word)) found.push(`the skill no longer says: ${word}`);
  // No command of the skill writes over the database in use or deletes it.
  for (const [, block] of skill.matchAll(/```bash\n([\s\S]*?)```/g)) if (/dropdb|--clean|--volumes|down -v/.test(block)) found.push('a block deletes data');
  return found;
};
const skill = read('tooling/claude/project/skills/ak-recovery/SKILL.md');
const found = problems(skill);
for (const path of Object.values(HERE)) if (!existsSync(new URL(path, repo))) found.push(`gone: ${path}`);
if (!read('tooling/claude/project/skills/ak-recovery/counts.sql').includes('SET row_security = off;')) found.push('counts.sql can count 0 for a bound login');
const broken = {
  'no restore flags': skill.replaceAll(' --no-owner --no-acl', ''),
  'values not exported': skill.replace('export POSTGRES_DB', 'POSTGRES_DB'),
  'a restore that cleans': skill.replace('pg_restore --exit-on-error', 'pg_restore --clean --exit-on-error'),
};
for (const [label, text] of Object.entries(broken)) if (problems(text).length <= problems(skill).length) found.push(`a broken skill passed (${label})`);
for (const p of found) console.log(`FAILED ak-recovery: ${p}`);
if (found.length) process.exitCode = 1;
else console.log(`OK ak-recovery: the paths are in a copy, ${Object.keys(broken).length} broken skills are refused`);
