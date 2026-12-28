// Runs the shared skill check on ak-database. The skill speaks of a copied project, so each path it names must exist
// where this repository keeps that part of a copy, the versions and limits it states must be those of the skeleton, and
// the sentences that keep data safe must stay. It does not run the SQL: that needs a database.
// Usage: node tooling/claude/project/skills/ak-database/check.mjs
import { existsSync, readFileSync } from 'node:fs';
import { MAY_BE_MISSING, run } from '../ak/check.mjs';

const repo = new URL('../../../../../', import.meta.url);
const read = (path) => readFileSync(new URL(path, repo), 'utf8');
const SKELETON = 'tooling/copy/skeleton/';
const OWN = 'tooling/claude/project/skills/ak-database/';

/** A path of a copied project, and where it is kept here. */
const HERE = {
  'tooling/patterns/README.md': 'tooling/copy/skeleton-patterns/README.md',
  'tooling/patterns/migration-guard.mjs': 'tooling/copy/skeleton-patterns/migration-guard.mjs',
  'libs/kernel/backend/platform/README.md': `${SKELETON}libs/kernel/backend/platform/README.md`,
  'libs/domain/ping/src/ping.entity.ts': `${SKELETON}libs/domain/ping/src/ping.entity.ts`,
  'stock/stock.entity.ts': `${SKELETON}libs/domain/ping/src/stock/stock.entity.ts`,
  'docs/07-data/README.md': 'tooling/copy/tree/docs/07-data/README.md',
};
for (const path of Object.keys(HERE)) MAY_BE_MISSING.add(path);
// Files that a person of the project makes: the data model, and the record of a clean-up.
MAY_BE_MISSING.add('docs/07-data/DATA-MODEL.md').add('libs/migration-cleanups.json');

const FILES = ['SKILL.md', 'references/change-in-steps.md', 'references/slow-query.md', 'references/deletion.md', 'audit.sql', 'plan.sql'];
const MUST_SAY = {
  'SKILL.md': ['Always stop for the owner', 'binds new and changed rows at once', 'as the application, not as `app`', 'Never take over what TypeORM would generate', 'to be confirmed by a professional', 'read, never worked around'],
  'references/change-in-steps.md': ['Two releases', 'SET row_security = off;', 'Never answer the message with `row_security = on`', '--no-deps migrate', 'The way back'],
  'references/slow-query.md': ['LEAKPROOF', 'Never fill or measure on real data', 'BYPASSRLS'],
  'references/deletion.md': ['always stops for the owner', 'to be confirmed by a professional', 'A restore brings the deleted people back', "throw new Error('remove needs a condition')", 'Backups keep everything'],
  'audit.sql': ['BEGIN TRANSACTION READ ONLY;', 'proleakproof'],
  'plan.sql': ['SET LOCAL ROLE', 'ROLLBACK;'],
};

function problems(texts) {
  const found = [];
  for (const [file, words] of Object.entries(MUST_SAY)) for (const word of words) if (!texts[file].includes(word)) found.push(`${file} no longer says: ${word}`);
  // No block that a person copies deletes data or a database, or takes the wall away.
  for (const [file, text] of Object.entries(texts)) {
    for (const [, block] of text.matchAll(/```(?:bash|sql)\n([\s\S]*?)```/g)) {
      if (/dropdb|--volumes|down -v|\bDROP\b|\bTRUNCATE\b|\bDELETE FROM\b|DISABLE ROW LEVEL/i.test(block)) found.push(`${file}: a block deletes data or opens the wall`);
    }
  }
  return found;
}

run('ak-database');
const texts = Object.fromEntries(FILES.map((file) => [file, read(`${OWN}${file}`)]));
const found = problems(texts);
for (const path of Object.values(HERE)) if (!existsSync(new URL(path, repo))) found.push(`gone: ${path}`);

// What the skill says about the skeleton is still so.
const compose = read(`${SKELETON}infra/docker/compose.local.yml`);
const database = read(`${SKELETON}libs/kernel/backend/platform/src/database.ts`);
const facts = {
  'PostgreSQL 18.7': compose.includes('image: postgres:18.7-'),
  'TypeORM 1.1.4': read(`${SKELETON}libs/kernel/backend/platform/package.json`).includes('"typeorm": "1.1.4"'),
  'statements above 500 ms are logged': compose.includes('log_min_duration_statement=500'),
  '5 seconds for a statement and for a lock': database.includes('TIMEOUT_MS = 5000') && database.includes('lock_timeout: TIMEOUT_MS'),
  'migrations run with row_security=off': database.includes('row_security=off'),
  'tenantRows cannot delete yet': !/^ {4}remove:/m.test(database),
  'the user of the application is app_runtime': compose.includes('POSTGRES_APP_USER:-app_runtime'),
};
for (const [fact, holds] of Object.entries(facts)) if (!holds) found.push(`no longer true in the skeleton: ${fact}`);

const change = (file, from, to) => ({ ...texts, [file]: texts[file].replaceAll(from, to) });
const broken = {
  'a fill that can report success for nothing': change('references/change-in-steps.md', 'SET row_security = off;', ''),
  'a deletion without the owner': change('references/deletion.md', 'always stops for the owner', 'is done at once'),
  'a remove without a condition': change('references/deletion.md', "throw new Error('remove needs a condition')", 'return 0'),
  'a plan that keeps its changes': change('plan.sql', 'ROLLBACK;', 'COMMIT;'),
  'a block that deletes a database': change('references/slow-query.md', 'createdb', 'dropdb'),
  'an audit that may write': change('audit.sql', 'BEGIN TRANSACTION READ ONLY;', 'BEGIN;'),
};
for (const [label, text] of Object.entries(broken)) if (problems(text).length <= problems(texts).length) found.push(`a broken skill passed (${label})`);
for (const p of found) console.log(`FAILED ak-database: ${p}`);
if (found.length) process.exitCode = 1;
else console.log(`OK ak-database: the paths are in a copy, ${Object.keys(facts).length} facts of the skeleton hold, ${Object.keys(broken).length} broken skills are refused`);
