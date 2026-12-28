// Checks ak-sync: the settings that leave the start to the owner (both agents), the sentences and their order in the
// text (checkout and published tag, the question and the yes before the first --apply, a second yes before the first
// command that migrates, a stop in the middle, the owner block), and that what the skill says about the update script,
// the compose file and the flow test is still in those files. It does not run the update script.
// Shared parts: ../ak-release/check.mjs.
// Usage: node tooling/skills/check-all.mjs ak-sync
import { behind, declare, facts, inCopy, inOrder, missingSentences, ownerBroken, ownerProblems, read, swap, verdict, without } from '../ak-release/check.mjs';

const ASK = 'Ask: "Apply <tag> to this project: <n> files, <m> conflicts?" Wait for a yes.';
const DATA = 'then ask. Only the project\'s own local database';
const SENTENCES = [
  'Guess none of them; clone, fetch and check out nothing', 'runs code of that folder on this machine',
  'git -C /path/to/AK-Core status --porcelain --untracked-files=all', 'git -C /path/to/AK-Core rev-parse HEAD', 'git -C /path/to/AK-Core rev-parse "refs/tags/<tag>^{commit}"',
  'git ls-remote <address> "refs/tags/<tag>" "refs/tags/<tag>^{}"', 'the second and third print the same hash', 'These prove only the tag in that folder',
  'has to show that hash too', 'Anything else, or no answer: say which one failed and stop.', 'Do not repair that folder',
  'a branch of its own with `git status --porcelain` empty', 'It writes nothing in the project', '2: refused; repeat its message and stop.',
  'THIS CHECKOUT IS NOT A RELEASE', 'comes **before** the new `migrate` runs', '## 3. Write, after a yes', ASK,
  'it must be empty: the script stops only while a merge is unfinished or a file that the update has to do with is not committed, ignored, or hidden from Git with changes, and names each one',
  'its whole output kept in a file under `.scratch/_tmp/`', 'never to silence it', 'is in no owner block: write the joined text as a patch',
  '`SHA256SUMS` and `sync-state.json` are never joined by hand', 'only when the owner asks for that file', 'Delete nothing on your own',
  'The documents of the project are its own', 'Each has to stand under `WRITTEN` in the kept output, and a new report must not name it as a conflict',
  'A change that cannot be told apart from work of the project: stop', 'Never run it, and never write those files another way',
  '**No kept output**', 'clone your own repository into an empty temporary folder and run the same `--apply` on that clone',
  '`git diff --no-index <clone>/<path> <path>` prints nothing has the content of the new version and belongs to the update', 'Ask the owner about every other one before you go on',
  '**Then the data, only after a yes of its own.**', 'the version, what the new migrations do, and the backup with its proven restore', DATA,
  'anything else is for the owner or the pipeline', 'No yes: both are `NOT RUN`.', '"Open steps of updates"', '"Files written" is not "the project works"',
  'or `NOT RUN` and why', 'the owner merges',
];
const ORDER = [
  '## 1. Check the checkout', 'git ls-remote <address>', '## 2. Show', '## 3. Write, after a yes', ASK, 'with `--apply`',
  '## 4. Check, then report', '**Then the data, only after a yes of its own.**', DATA, 'After the yes: `docker compose up --build --wait`',
];
const SCRIPT = 'tooling/update-copy/update-copy.mjs';
const LIB = 'tooling/update-copy/lib.mjs';
const FACTS = [
  [SCRIPT, 'project: { type: \'string\' }', 'the update script takes --project'],
  [SCRIPT, 'apply: { type: \'boolean\'', 'the update script takes --apply'],
  [SCRIPT, '{ project: { type: \'string\' }, apply: { type: \'boolean\', default: false }, restore: many, settled: many', 'the update script takes --restore and --settled'],
  [SCRIPT, 'THIS CHECKOUT IS NOT A RELEASE', 'it says when the checkout is no release'],
  [SCRIPT, 'OWNER BLOCK. These files are protected', 'it prints an owner block'],
  [SCRIPT, 'Stopped in the middle at', 'it names a stop in the middle'],
  [SCRIPT, '`WRITTEN: ${files(done.written.length)}`', 'it lists what was written before the stop'],
  [SCRIPT, '2 = usage, or refused and nothing written', 'exit code 2 means refused'],
  [LIB, 'inTheWay(root, involved, changed, tracked)', 'the script stops for uncommitted work in every file that the update has to do with'],
  [LIB, '/^ak-(core|default)-v\\d+\\.\\d+\\.\\d+$/', 'a release has a tag of this form'],
  ['tooling/copy/UPDATE-2.1.md', '**Before the new `migrate`:**', 'the update page has steps before migrate'],
  ['tooling/copy/skeleton/scripts/app/flow-test.sh', 'docker compose run --rm --build -T page-test', 'the flow test starts services with what they depend on'],
  ['tooling/copy/manifest.json', '"from": "tooling/validators/ds-checksums.sh"', 'a copy has the script that writes SHA256SUMS'],
  ['tooling/skills/sync.mjs', 'tooling/skills/sync-state.json', 'the skill sync writes sync-state.json'],
  ['tooling/claude/project/skills/ak-recovery/stack.sh', 'these scripts are for the local stack only', 'stack.sh refuses another database than the local one'],
];

/** The lines of one service of the compose file: from its name to the next line at the same depth. */
const service = (name) => new RegExp(`\\n  ${name}:\\n((?:    .*\\n|\\s*\\n)*)`).exec(read('tooling/copy/skeleton/infra/docker/compose.local.yml'))?.[1] ?? '';
const composeProblems = () => [
  ...(service('api').includes('migrate:') ? [] : ['no longer true: starting the API runs migrate first']),
  ...(service('tools') && !service('tools').includes('migrate:') ? [] : ['no longer true: the tools run starts no migrate']),
];

const problems = (files) => [
  ...ownerProblems('ak-sync', files),
  ...(inCopy('scripts/app/flow-test.sh') ? [] : ['not in the skeleton: scripts/app/flow-test.sh']),
  ...facts(FACTS),
  ...composeProblems(),
  ...missingSentences(files.skill, SENTENCES),
  ...inOrder(files.skill, ORDER),
  ...behind(files.skill, ASK, ['--apply']),
  ...behind(files.skill, DATA, ['docker compose up', 'bash scripts/app/flow-test.sh']),
];

// .scratch/_tmp/ is ignored by Git, so a fresh clone does not have it yet.
declare(['scripts/app/flow-test.sh', 'docs/14-releases/README.md', '.scratch/_tmp/']);
verdict('ak-sync', problems, {
  ...ownerBroken,
  ...Object.fromEntries(SENTENCES.map((s) => [`without "${s}"`, without(s)])),
  'the first command writes': swap('--project .`', '--project . --apply`'),
  'a refusal is a warning': swap('2: refused; repeat its message and stop.', '2: a warning; go on.'),
  'no question': without('Ask: "Apply <tag> to this project: <n> files, <m> conflicts?" '),
  'no wait for the yes': without(' Wait for a yes.'),
  'the write before the question': swap('Ask: "Apply', 'Run it with `--apply`. Ask: "Apply'),
  'the stack before its yes': swap('## 4. Check, then report', '## 4. Check, then report\n\nStart with `docker compose up --build --wait`.'),
  'the flow test before its yes': swap('Files first:', 'First `bash scripts/app/flow-test.sh`. Files:'),
});
