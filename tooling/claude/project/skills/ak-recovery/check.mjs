// Runs the shared skill check on ak-recovery. The skill speaks of a copied project, so each path it names must exist
// where this repository keeps that part of a copy. The restore is in scripts: each `pg_restore` of them is looked at by
// itself, and the refusals that a drill proved must still stand.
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

const SCRIPTS = ['SKILL.md', 'stack.sh', 'backup.sh', 'verify.sh', 'restore.sh', 'switch.sh', 'unfinished.sql'];
const files = Object.fromEntries(SCRIPTS.map((name) => [name, read(`tooling/claude/project/skills/ak-recovery/${name}`)]));

/** Where a restore may write: the drill (a stack of its own), or the new database that the script proved free. */
const TARGETS = { 'verify.sh': '-d "$POSTGRES_DB"', 'restore.sh': '-d "$1"\' sh "$new"' };
/** What must stand in a script, so that it refuses and never goes on after a failure. */
const GUARDS = {
  // One rule for the mark "verified": only dump_is_bad takes it, and only for a fault of the dump or other counts.
  'stack.sh': [
    'set -euo pipefail', 'require_same_settings()', '[ -f compose.yaml ] || die', 'rm -f -- "$1/verified"',
    'database_answers && grep -qE "^pg_restore: error: .*($DUMP_ERRORS)"',
    'could not read from input file', 'valid (tar )?archive', 'perhaps a corrupt TOC', '1) dump_is_bad "$1" "the counts differ" ;;',
    '*) not_proven "the counts could not be compared" ;;', '  not_proven "the restore failed"',
  ],
  'backup.sh': ['set -euo pipefail', 'mktemp -d "$root/', 'is inside the project', '[ ! -e "$above/.git" ] || die'],
  'verify.sh': [
    'set -euo pipefail', '[ "$drill" != "$(project)" ]', 'for kind in "ps -a" "volume ls" "network ls"', 'name=^${drill}_',
    'export COMPOSE_PROJECT_NAME="$drill"', 'up -d --build --wait api || not_proven', "exit 130' INT TERM HUP",
    'restore_failed "$folder" "$said"', 'same_counts "$folder" "$held"',
  ],
  // A project may have removed a sample: its table is then not there.
  'unfinished.sql': ['\\if :has_checks', '\\if :has_payments'],
  'restore.sh': [
    'set -euo pipefail', '[ -f "$folder/verified" ]', '[ "$new" != "$old" ]', '[ "$prefix" != "$old_prefix" ]',
    'SELECT 1 FROM pg_database', 'docker compose stop api worker', "exit 130' INT TERM HUP",
    'restore_failed "$folder" "$said"', 'same_counts "$folder" "$held"', '[ -z "$gone" ] || die', '[ "$1" = "--removed" ]',
    'rm -f -- "$folder/restored"', 'COMMENT ON DATABASE',
  ],
  'switch.sh': ['set -euo pipefail', '"--owner-said-yes"', '= "$new $prefix $(project)" ]', '[ "$held" = "ak-restore:$token" ]'],
};

const problems = (set) => {
  const found = [];
  let restores = 0;
  for (const [name, text] of Object.entries(set)) {
    for (const line of text.split('\n')) {
      if (line.trimStart().startsWith('#') || !/\bpg_restore -/.test(line) || line.includes('--list')) continue;
      restores += 1;
      for (const flag of ['--exit-on-error', '--single-transaction', '--no-owner', '--no-acl']) {
        if (!line.includes(flag)) found.push(`${name}: a restore without ${flag}`);
      }
      if (!TARGETS[name] || !line.includes(TARGETS[name])) found.push(`${name}: a restore into a target that was not proven free`);
    }
    // A guard that stands in a comment only does nothing.
    const code = text.split('\n').filter((line) => !line.trimStart().startsWith('#')).join('\n');
    for (const word of GUARDS[name] ?? []) if (!code.includes(word)) found.push(`${name} no longer holds: ${word.trim()}`);
    if (name === 'restore.sh' && !(code.indexOf('rm -f -- "$folder/restored"') < code.indexOf('docker compose stop api worker'))) {
      found.push(`${name}: the old mark is not removed before the first change`);
    }
    const list = code.indexOf('<"$here/unfinished.sql"');
    if (name === 'restore.sh' && !(list >= 0 && list < code.indexOf('COMMENT ON DATABASE'))) {
      found.push(`${name}: the mark is written before the unfinished work is shown`);
    }
    // Nothing else takes the mark: the two scripts judge a failure with these two, once each, and remove nothing.
    if (name === 'verify.sh' || name === 'restore.sh') {
      if (/dump_is_bad|rm [^\n]*\/verified/.test(code)) found.push(`${name} takes the mark "verified" by itself`);
      for (const judge of ['restore_failed "', 'same_counts "']) {
        if (code.split(judge).length !== 2) found.push(`${name} does not use ${judge.trim()} exactly once`);
      }
    }
    if (name === 'stack.sh' && (code.split('rm -f').length !== 2 || code.split('dump_is_bad "').length !== 3)) {
      found.push(`${name}: the mark is taken at another place than for a bad dump or other counts`);
    }
    const started = code.indexOf('up -d --build --wait api');
    if (name === 'verify.sh' && !(started >= 0 && code.indexOf('$folder/verified') > started)) {
      found.push(`${name}: the mark is written before the API started`);
    }
    // Nothing overwrites or deletes; the one removal is that of the drill which this run made, and only on request.
    const commands = name === 'SKILL.md' ? [...text.matchAll(/```bash\n([\s\S]*?)```/g)].map((m) => m[1]).join('\n') : text;
    for (const line of commands.split('\n')) {
      if (line.trimStart().startsWith('#')) continue;
      if (/\bdropdb\b|--clean\b|down -v\b/.test(line)) found.push(`${name} deletes data: ${line.trim()}`);
      if (/--volumes\b/.test(line) && !(name === 'verify.sh' && line.trim() === 'docker compose down --volumes')) found.push(`${name} removes volumes`);
      if (/>\s*["']?\.\.\/|>\s*"?\$folder\/(app\.dump|counts\.source)/.test(line)) found.push(`${name} writes over a fixed file`);
    }
  }
  if (restores !== 2) found.push(`expected 2 restore commands (drill and recovery), found ${restores}`);
  return found;
};

const found = problems(files);
for (const path of Object.values(HERE)) if (!existsSync(new URL(path, repo))) found.push(`gone: ${path}`);
if (!read('tooling/claude/project/skills/ak-recovery/counts.sql').includes('SET row_security = off;')) found.push('counts.sql can count 0 for a bound login');

/** Each damage must be found by itself. */
const broken = {
  'the drill restores without --no-acl': ['verify.sh', ' --no-owner --no-acl', ' --no-owner'],
  'the recovery restores without --exit-on-error': ['restore.sh', 'pg_restore --exit-on-error', 'pg_restore'],
  'the recovery restores into the database in use': ['restore.sh', '-d "$1"\' sh "$new"', '-d "$POSTGRES_DB"\' sh "$new"'],
  'an existing target is accepted': ['restore.sh', 'SELECT 1 FROM pg_database', 'SELECT 0'],
  'the active database is accepted': ['restore.sh', '[ "$new" != "$old" ]', 'true'],
  'a used drill is accepted': ['verify.sh', 'for kind in "ps -a" "volume ls" "network ls"', 'for kind in'],
  'the drill starts the worker': ['verify.sh', 'up -d --build --wait api ||', 'up -d --build --wait ||'],
  'a restore that fails is not judged': ['verify.sh', 'restore_failed "$folder" "$said"', 'die "x"'],
  'a failed start of the drill takes the mark': ['verify.sh', 'not_proven "the database of the drill did not start"', 'dump_is_bad "$folder" "x"'],
  'every drill takes the mark at its start': ['verify.sh', 'docker compose up -d --wait postgres', 'rm -f -- "$folder/verified"\ndocker compose up -d --wait postgres'],
  'the drill marks before the API starts': ['verify.sh', 'docker compose up -d --build --wait api', 'touch "$folder/verified"\ndocker compose up -d --build --wait api'],
  'any failed restore takes the mark': ['stack.sh', 'database_answers && grep', 'true || grep'],
  'a comparison that did not run takes the mark': ['stack.sh', '*) not_proven "the counts could not be compared"', '*) dump_is_bad "$1" "x"'],
  'the recovery does not compare the counts': ['restore.sh', 'same_counts "$folder" "$held"', 'true'],
  'a lost table passes': ['restore.sh', '[ -z "$gone" ] || die', 'true || die'],
  'the recovery marks before it lists': ['restore.sh', 'owner_psql "$new" <"$here/unfinished.sql"\n', 'echo "COMMENT ON DATABASE"\nowner_psql "$new" <"$here/unfinished.sql"\n'],
  'the list asks for a table that may be gone': ['unfinished.sql', '\\if :has_checks', ''],
  'a restore that cleans': ['restore.sh', 'pg_restore --exit-on-error', 'pg_restore --clean --exit-on-error'],
  'the skill removes volumes': ['SKILL.md', 'bash .claude/skills/ak-recovery/backup.sh\n', 'docker compose down --volumes\n'],
  'a switch without a yes': ['switch.sh', '"--owner-said-yes"', '""'],
  'the stop of API and worker commented out': ['restore.sh', '\ndocker compose stop api worker', '\n# docker compose stop api worker'],
  'the mark of an earlier recovery stays': ['restore.sh', 'rm -f -- "$folder/restored"\n', ''],
  'the switch does not look into the database': ['switch.sh', '[ "$held" = "ak-restore:$token" ]', 'true'],
  'the switch takes the mark of another stack': ['switch.sh', '"$new $prefix $(project)"', '"$new $prefix $marked_project"'],
  'a backup into a Git tree': ['backup.sh', '[ ! -e "$above/.git" ] || die', 'true || die'],
  'a run from a subfolder': ['stack.sh', '[ -f compose.yaml ] || die', 'true || die'],
};
for (const [label, [name, from, to]] of Object.entries(broken)) {
  if (!files[name].includes(from)) found.push(`the case "${label}" no longer applies`);
  else if (problems({ ...files, [name]: files[name].replace(from, to) }).length <= problems(files).length) found.push(`a broken copy passed (${label})`);
}
for (const p of found) console.log(`FAILED ak-recovery: ${p}`);
if (found.length) process.exitCode = 1;
else console.log(`OK ak-recovery: the paths are in a copy, ${Object.keys(broken).length} broken copies are refused`);
