// Runs the shared skill check on ak-database. The skill speaks of a copied project, so each path it names must exist
// where this repository keeps that part of a copy, the versions and limits it states must be those of the skeleton, and
// the sentences that keep data safe must stay. It does not run the SQL: that needs a database.
// Usage: node tooling/claude/project/skills/ak-database/check.mjs
import { createHash } from 'node:crypto';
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
// Files that a person of the project makes: the data model, the record of a clean-up, and copies of two files of the skill.
MAY_BE_MISSING.add('docs/07-data/DATA-MODEL.md').add('libs/migration-cleanups.json').add('scripts/app/schema-first.sh').add('infra/scripts/fill-label-key.sql');

const FILES = ['SKILL.md', 'references/change-in-steps.md', 'references/slow-query.md', 'references/deletion.md', 'audit.sql', 'plan.sql', 'fill.sql', 'schema-first.sh'];
const MUST_SAY = {
  'SKILL.md': ['Always stop for the owner', 'binds new and changed rows at once', 'as the application, not as `app`', 'Never take over what TypeORM would generate', 'to be confirmed by a professional', 'read, never worked around', 'stops every insert', 'ON CONFLICT (tenant_id, old_id) DO NOTHING'],
  'references/change-in-steps.md': ['Two releases', 'Never answer the message with `row_security = on`', 'schema-first.sh && docker compose up', 'The way back', 'Nothing here is done on a hosted database before the owner has said yes', 'ALTER COLUMN label DROP NOT NULL', 'One transaction, never single statements', 'ALTER TABLE orders FORCE ROW LEVEL SECURITY;\nALTER TABLE lines FORCE ROW LEVEL SECURITY;\nCOMMIT;'],
  'references/slow-query.md': ['LEAKPROOF', 'Never fill or measure on real data', 'BYPASSRLS', '< .scratch/plan.sql', "sh -ec 'pg_dump"],
  'references/deletion.md': ['always stops for the owner', 'to be confirmed by a professional', 'A restore brings the deleted people back', "every((key) => key === 'tenantId')", 'Backups keep everything', 'Never use the code of a rule for a list', '{ ...due(before), id: In(approved.slice(', 'not `@DeleteDateColumn`', 'No address and no job calls it', 'Keep the one transaction', '**Not tried:** several tables with foreign keys', 'SET LOCAL row_security = off;', 'Those rows stayed, and the list without them is what was really deleted.', 'never the start of the run', '**A row that is brought back later under its old ID is struck from its record at once,**', 'after `restore.sh` and before `switch.sh`', 'They stay stopped until the last look below has found nothing', 'every record whose time is after the time of the dump, and none that is older', 'the oldest first', 'Never take the first list of a deletion', 'looks as the table owner, over all tenants', 'The yes of the owner is part of the yes for the restore', `FROM pg_stat_activity WHERE datname = 'app_recovery_1'`, '--owner-said-yes $(cat "$record")', 'once more for each record, so for each tenant. Each has to say `still there 0` and end with 0. Only then `switch.sh`.', 'a restore is not finished while recorded people are back:** nobody works with the result, and the owner hears it.', '**The last look decides, not the number of deleted rows:**', 'If you cannot show which, **stop and ask the owner** before the switch', 'The record names the wrong tenant (then `deleted 0`: the wall hides the rows), or something kept them. **Stop and ask the owner**', 'the rows are gone but the look does not count', 'a second run ended with `deleted 0` and without one', 'A run that was killed in its last step deleted nothing, and the next one deleted all.', 'A record is missing or has no time: stop and ask the owner.', '| `found 0`, `still there 0` | Right for a second run, also when the answer of the first was lost,', 'Copy the time from the folder name of the backup', 'Never paste such an error into a ticket or a chat', 'Do not switch and do not take `row_security=off` out'],
  'audit.sql': ['BEGIN TRANSACTION READ ONLY;', 'proleakproof', '[0:i.indnkeyatts - 1]', 'unnest(l.conkey, l.confkey)', 'pg_stat_progress_create_index'],
  'plan.sql': ['BEGIN TRANSACTION READ ONLY;', 'SET LOCAL ROLE', 'ROLLBACK;'],
  'fill.sql': ['SET row_security = off;', 'AND id > done', 'id = ANY (step) AND label_key IS NULL;', "SELECT :'tenant'::uuid", 'all_rows = 0 THEN', 'RAISE EXCEPTION'],
  'schema-first.sh': ['set -euo pipefail', 'docker compose port web 8080', '^127\\.0\\.0\\.1:', '--no-deps migrate ||', '= 201 ]', 'exit 1'],
};

/**
 * Code of deletion.md that ran on a real PostgreSQL, as a whole: what stands in the block, and its SHA-256. After a change
 * run it again as part 6 of the page says (restore, records, wrong tenant, second run, foreign session, also with
 * a login that is no superuser), then write the new value.
 */
const TRIED = {
  'the function deleteAgainAfterRestore': ['async deleteAgainAfterRestore(', '2c762dec550e7b6a956de207259aed0f58cff4c932f7aa2dbc384466cc92bd63'],
  'the way in, ping.again.ts': ['export function deletePingsAgain(', 'db410774c9d280542da853e9ab3e4ee1bd1dc134f2bf3efa27cda132b584ce33'],
  'the command delete-again.ts': ['class Stop extends Error', '6fdfebe93cf3e2b0cf48f59f7a575f501745cda37e64c38fb8426958d7925626'],
  'the test ping.again.test.ts': ["from 'vitest'", 'fdf5badf628243633694fd48297c42d1d13f3e1673a281349f0b96f4e3ec47f8'],
};
const blocksOf = (page) => [...page.matchAll(/```ts\n([\s\S]*?)```/g)].map((found) => found[1]);

/** The tried blocks that are not the same any more, each with what to do. */
function changedBlocks(page) {
  const found = [];
  for (const [name, [word, tried]] of Object.entries(TRIED)) {
    const blocks = blocksOf(page).filter((block) => block.includes(word));
    if (blocks.length !== 1) {
      found.push(`references/deletion.md: ${blocks.length} code blocks hold "${word}", and exactly one has to be ${name}`);
      continue;
    }
    const now = createHash('sha256').update(blocks[0]).digest('hex');
    if (now !== tried) found.push(`references/deletion.md: the code block of ${name} has changed since it was tried. Try it again on a stack, as part 6 of the page says; only then enter its new value under TRIED in check.mjs: ${now}`);
  }
  return found;
}

/** The two commands that a person copies: the first only looks, the second has the yes of the owner. */
function examples(page) {
  const commands = [...page.matchAll(/```bash\n([\s\S]*?)```/g)].flatMap((block) => block[1].split('\n')).filter((line) => line.includes('delete-again.js'));
  const yes = commands.map((line) => line.includes('--owner-said-yes'));
  return yes.join() === 'false,true' ? [] : ['references/deletion.md: of the two example commands the first has to be the look, without --owner-said-yes, and the second the deletion, with it'];
}

function problems(texts) {
  const found = [...changedBlocks(texts['references/deletion.md']), ...examples(texts['references/deletion.md'])];
  for (const [file, words] of Object.entries(MUST_SAY)) for (const word of words) if (!texts[file].includes(word)) found.push(`${file} no longer says: ${word}`);
  // No block that a person copies deletes data or a database, or takes the wall away.
  for (const [file, text] of Object.entries(texts)) {
    const code = file.endsWith('.md') ? [...text.matchAll(/```(?:bash|sql)\n([\s\S]*?)```/g)].map((found) => found[1]) : [text];
    for (const block of code) {
      if (/dropdb|--volumes|down -v|\bDROP\b|\bTRUNCATE\b|\bDELETE FROM\b|DISABLE ROW LEVEL/i.test(block)) found.push(`${file}: a block deletes data or opens the wall`);
    }
  }
  // The database of the running API is compared before the first command that can change one.
  const lines = texts['schema-first.sh'].split('\n').filter((line) => !line.trimStart().startsWith('#'));
  const compared = lines.indexOf('require_same_settings');
  // A command that slipped into a comment is no command.
  for (const word of MUST_SAY['schema-first.sh']) if (!lines.some((line) => line.includes(word))) found.push(`schema-first.sh no longer runs: ${word}`);
  if (compared < 0 || compared > lines.findIndex((line) => line.includes('docker compose run'))) found.push('schema-first.sh: the settings of the running stack are not compared before the first run');
  return found;
}

// What the skill says about the skeleton. Each fact is read from the code, never from a comment, with its exact value.
const HOMES = {
  compose: `${SKELETON}infra/docker/compose.local.yml`,
  database: `${SKELETON}libs/kernel/backend/platform/src/database.ts`,
  roles: `${SKELETON}libs/kernel/backend/platform/src/app-role.ts`,
  packages: `${SKELETON}libs/kernel/backend/platform/package.json`,
};
const withoutComments = (code) => code.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
const settings = (yaml) => yaml.replace(/^\s*#.*$/gm, '');
/** The code of one exported function, up to the next blank line. */
const body = (code, name) => new RegExp(`export const ${name} = [\\s\\S]*?(?=\\n\\s*\\n|$)`).exec(withoutComments(code))?.[0] ?? '';
/** One service of the Compose file, without the others. */
const service = (yaml, name) => new RegExp(`^  ${name}:\\n(?:(?: {4}.*)?\\n)*`, 'm').exec(settings(yaml))?.[0] ?? '';
const FACTS = {
  'PostgreSQL 18.7': (s) => /^ {4}image: postgres:18\.7-alpine/m.test(service(s.compose, 'postgres')),
  'TypeORM 1.1.4': (s) => JSON.parse(s.packages).dependencies?.typeorm === '1.1.4',
  'statements above 500 ms are logged': (s) => /^ {6}- log_min_duration_statement=500$/m.test(service(s.compose, 'postgres')),
  'the log holds no value of a statement': (s) => /^ {6}- log_parameter_max_length=0$/m.test(service(s.compose, 'postgres')),
  'the limit is 5 seconds': (s) => /^const TIMEOUT_MS = 5000;$/m.test(withoutComments(s.database)),
  'a statement of the application has the limit': (s) => /\{[^}]*\bstatement_timeout: TIMEOUT_MS\b/.test(body(s.database, 'createDataSource')),
  'a migration waits that long for a lock': (s) => /\{[^}]*\block_timeout: TIMEOUT_MS\b/.test(body(s.database, 'createMigrationSource')),
  'a statement of a migration has no limit': (s) => body(s.database, 'createMigrationSource') !== '' && !body(s.database, 'createMigrationSource').includes('statement_timeout'),
  'migrations run with row_security=off': (s) => /\boptions: '-c row_security=off'/.test(body(s.database, 'createMigrationSource')),
  'tenantRows cannot delete yet': (s) => /^ {4}update:/m.test(withoutComments(s.database)) && !/^ {4}(?:remove|delete):/m.test(withoutComments(s.database)),
  'TypeORM never changes the schema by itself': (s) => /^ {4}synchronize: false,$/m.test(withoutComments(s.database)) && !/\bsynchronize: (?!false,)/.test(withoutComments(s.database)),
  'migrate forces the row rules on the table owner': (s) => /manager\.query\(`ALTER TABLE \$\{quoted\(table\)\} ENABLE ROW LEVEL SECURITY, FORCE ROW LEVEL SECURITY`\)/.test(withoutComments(s.roles)),
  'the user of the application is app_runtime': (s) => /^ {4}PGUSER: \$\{POSTGRES_APP_USER:-app_runtime\}$/m.test(settings(s.compose)),
};
const untrue = (sources) => Object.keys(FACTS).filter((fact) => !FACTS[fact](sources));

run('ak-database');
const texts = Object.fromEntries(FILES.map((file) => [file, read(`${OWN}${file}`)]));
const found = problems(texts);
for (const path of Object.values(HERE)) if (!existsSync(new URL(path, repo))) found.push(`gone: ${path}`);
// schema-first.sh takes the comparison from the neighbour skill.
if (!read('tooling/claude/project/skills/ak-recovery/stack.sh').includes('\nrequire_same_settings() {\n')) found.push('ak-recovery/stack.sh no longer has require_same_settings');
const sources = Object.fromEntries(Object.entries(HOMES).map(([name, path]) => [name, read(path)]));
for (const fact of untrue(sources)) found.push(`no longer true in the skeleton: ${fact}`);

const change = (file, from, to) => ({ ...texts, [file]: texts[file].replaceAll(from, to) });
const broken = {
  'a fill that can report success for nothing': change('fill.sql', 'SET row_security = off;', ''),
  'a fill that never ends': change('fill.sql', 'AND id > done', ''),
  'a fill that writes over values': change('fill.sql', ' AND label_key IS NULL;', ';'),
  'a fill that takes any tenant': change('fill.sql', 'all_rows = 0 THEN', 'false THEN'),
  'a script that asks the usual port': change('schema-first.sh', '"$(docker compose port web 8080)"', '127.0.0.1:47810'),
  'an address line that is only a comment': change('schema-first.sh', '\naddress=', ' address='),
  'a script that does not compare the database': change('schema-first.sh', '\nrequire_same_settings\n', '\n'),
  'a script that compares after the first run': change('schema-first.sh', '\nrequire_same_settings\n', '\ndocker compose run --rm --no-deps migrate\nrequire_same_settings\n'),
  'a hosted database without the owner': change('references/change-in-steps.md', 'Nothing here is done on a hosted database before the owner has said yes.', ''),
  'a restore that is finished with deleted people in it': change('references/deletion.md', 'a restore is not finished while recorded people are back', 'a restore is finished'),
  'a restore function that asks what is due': change('references/deletion.md', 'pings.remove({ id: In(recorded.slice(', 'pings.remove({ ...due(before), id: In(recorded.slice('),
  'a restore function that can stop half way': change('references/deletion.md', 'return this.dataSource.transaction(async (manager) => {', 'return (async (manager) => {'),
  'a restore function that skips every second step': change('references/deletion.md', 'from < recorded.length; from += CLEAN_UP_STEP)', 'from < recorded.length; from += 2 * CLEAN_UP_STEP)'),
  'a restore function that says the length of the list': change('references/deletion.md', '      return removed;\n    });', '      return recorded.length;\n    });'),
  'a restore function that swallows an error': change('references/deletion.md', 'In(recorded.slice(from, from + CLEAN_UP_STEP)) });', 'In(recorded.slice(from, from + CLEAN_UP_STEP)) }).catch(() => 0);'),
  'a way in for any tenant': change('references/deletion.md', 'tenantId: tenantIdSchema.parse(tenant), traceId', 'tenantId: SINGLE_TENANT_ID, traceId'),
  'a command that ends well with a row left': change('references/deletion.md', 'if (still > 0) throw new Stop(', 'if (still < 0) throw new Stop('),
  'a command that looks before it deletes only': change('references/deletion.md', '  const still = await left();', '  const still = found - deleted;'),
  'a command that does not see a foreign session': change('references/deletion.md', '  await refuseOthers();\n  const found', '  const found'),
  'a command that takes an old record': change('references/deletion.md', 'given.data.deletedAt <= given.data.dump', 'false'),
  'a test that expects less': change('references/deletion.md', '.rejects.toThrow(', '.resolves.not.toThrow('),
  'a wrong tenant that nobody hears of': change('references/deletion.md', 'The record names the wrong tenant (then `deleted 0`: the wall hides the rows), or something kept them.', 'Run it again.'),
  'fewer rows that are simply fine': change('references/deletion.md', 'If you cannot show which, **stop and ask the owner** before the switch', 'That is fine'),
  'a count that decides': change('references/deletion.md', '**The last look decides, not the number of deleted rows:**', 'The number decides:'),
  'a record that is the whole list': change('references/deletion.md', 'Those rows stayed, and the list without them is what was really deleted.', 'The list is what was deleted.'),
  'a brought-back row that stays in its record': change('references/deletion.md', ' is struck from its record at once,**', ' may stay in its record,**'),
  'records of any age': change('references/deletion.md', 'and none that is older', 'and older ones too'),
  'a last look for one tenant': change('references/deletion.md', 'once more for each record, so for each tenant', 'once more for one record'),
  'a look that the wall blinds': change('references/deletion.md', 'looks as the table owner, over all tenants', 'looks as the application'),
  'a result that is used at once': change('references/deletion.md', 'nobody works with the result, and the owner hears it.', 'the result can be used.'),
  'a switch before the last look': change('references/deletion.md', 'and end with 0. Only then `switch.sh`.', 'and end with 0.'),
  'a retry result that is lost': change('references/deletion.md', 'A run that was killed in its last step deleted nothing, and the next one deleted all.', ''),
  'limits that nobody hears of': change('references/deletion.md', '**Not tried:** several tables with foreign keys', ''),
  'a deletion without the owner': change('references/deletion.md', 'always stops for the owner', 'is done at once'),
  'a remove with the tenant alone': change('references/deletion.md', "Object.keys(where).every((key) => key === 'tenantId')", 'Object.keys(where).length === 0'),
  'a list that takes what is due now': change('references/deletion.md', 'id: In(approved.slice(', 'other: In(approved.slice('),
  'counts that say 0 for a bound role': change('references/deletion.md', 'SET LOCAL row_security = off;', ''),
  'a look that deletes': change('references/deletion.md', '20261228T224512Z $(cat "$record")', '20261228T224512Z --owner-said-yes $(cat "$record")'),
  'a missing record that stops nobody': change('references/deletion.md', 'A record is missing or has no time: stop and ask the owner.', 'A record is missing or has no time: go on without it.'),
  'a second run that counts as an error': change('references/deletion.md', '| Right for a second run, also when the answer of the first was lost,', '| An error in a second run,'),
  'a plan that may write': change('plan.sql', 'BEGIN TRANSACTION READ ONLY;', 'BEGIN;'),
  'a plan that keeps its changes': change('plan.sql', 'ROLLBACK;', 'COMMIT;'),
  'a block that deletes a database': change('references/slow-query.md', 'createdb', 'dropdb'),
  'an audit that may write': change('audit.sql', 'BEGIN TRANSACTION READ ONLY;', 'BEGIN;'),
  'an audit that counts INCLUDE columns': change('audit.sql', '[0:i.indnkeyatts - 1]', ''),
  'rules lifted and not put back': change('references/change-in-steps.md', 'ALTER TABLE lines FORCE ROW LEVEL SECURITY;\n', ''),
  'a script that goes on after an error': change('schema-first.sh', 'set -euo pipefail', 'set -u'),
};
// While the skill itself has a problem, a version broken at the same place says nothing new: these wait until it is solved.
if (!problems(texts).length) for (const [label, text] of Object.entries(broken)) if (!problems(text).length) found.push(`a broken skill passed (${label})`);

// The skeleton changed in one place: exactly the facts that this makes untrue are reported.
const LOG = 'log_min_duration_statement=500';
const swaps = [
  ['PostgreSQL 18.7', 'compose', 'image: postgres:18.7-', 'image: postgres:19.0-'],
  ['TypeORM 1.1.4', 'packages', '"typeorm": "1.1.4"', '"typeorm": "1.1.40"'],
  ['statements above 500 ms are logged', 'compose', LOG, `${LOG}0`],
  ['statements above 500 ms are logged', 'compose', `- ${LOG}`, `# - ${LOG}`],
  ['the log holds no value of a statement', 'compose', 'log_parameter_max_length=0', 'log_parameter_max_length=-1'],
  ['the limit is 5 seconds', 'database', 'const TIMEOUT_MS = 5000;', 'const TIMEOUT_MS = 50000;'],
  ['a statement of the application has the limit', 'database', '{ statement_timeout: TIMEOUT_MS, max: 10 }', '{ max: 10 }'],
  ['a migration waits that long for a lock', 'database', 'lock_timeout: TIMEOUT_MS, ', ''],
  ['a statement of a migration has no limit', 'database', '{ lock_timeout: TIMEOUT_MS,', '{ lock_timeout: TIMEOUT_MS, statement_timeout: TIMEOUT_MS,'],
  ['migrations run with row_security=off', 'database', ", options: '-c row_security=off'", ''],
  ['tenantRows cannot delete yet', 'database', '\n    update: async', '\n    remove: async () => 0,\n    update: async'],
  ['TypeORM never changes the schema by itself', 'database', 'synchronize: false,', 'synchronize: true,'],
  ['migrate forces the row rules on the table owner', 'roles', ', FORCE ROW LEVEL SECURITY`', '`'],
  ['the user of the application is app_runtime', 'compose', 'PGUSER: ${POSTGRES_APP_USER:-app_runtime}', 'PGUSER: ${POSTGRES_USER:-app}'],
];
for (const [fact, home, from, to] of swaps) {
  if (!sources[home].includes(from)) found.push(`the trial of a fact finds nothing to change: ${fact}`);
  const now = untrue({ ...sources, [home]: sources[home].replace(from, to) });
  if (now.join() !== fact) found.push(`a changed skeleton gave "${now.join(', ')}" and not "${fact}"`);
}
for (const fact of Object.keys(FACTS)) if (!swaps.some(([name]) => name === fact)) found.push(`no trial for the fact: ${fact}`);

for (const p of found) console.log(`FAILED ak-database: ${p}`);
if (found.length) process.exitCode = 1;
else console.log(`OK ak-database: the paths are in a copy, ${Object.keys(FACTS).length} facts of the skeleton hold, ${swaps.length} changed skeletons and ${Object.keys(broken).length} broken skills are refused`);
