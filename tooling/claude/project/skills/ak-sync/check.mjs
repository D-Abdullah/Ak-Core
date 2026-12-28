// Checks ak-sync: only the owner starts it (both agents), the checkout is proven clean and on the tag first, nothing
// is written before a yes, the owner block is never run by an agent, and every option, message and exit code that the
// skill names is still in the update script. Shared parts: ../ak-release/check.mjs.
// Usage: node tooling/skills/check-all.mjs ak-sync
import { declare, facts, inCopy, missingSentences, ownerBroken, ownerProblems, verdict, without } from '../ak-release/check.mjs';

const SENTENCES = [
  'Guess neither; clone, fetch and check out nothing', 'runs code of that folder on this machine',
  'git -C /path/to/AK-Core status --porcelain --untracked-files=all', 'git -C /path/to/AK-Core rev-parse HEAD', 'git -C /path/to/AK-Core rev-parse "refs/tags/<tag>^{commit}"',
  'the second and third print the same hash', 'Do not repair that folder', 'a branch of its own with `git status --porcelain` empty',
  'It writes nothing in the project', 'THIS CHECKOUT IS NOT A RELEASE', 'comes **before** the new `migrate` runs', '## 3. Write, after a yes',
  'never to silence it', 'only when the owner asks for that file', 'Delete nothing on your own', 'The documents of the project are its own',
  'Never run it, and never write those files another way', '"Files written" is not "the project works"', 'or `NOT RUN` and why', 'the owner merges',
];
const SCRIPT = 'tooling/update-copy/update-copy.mjs';
const FACTS = [
  [SCRIPT, 'project: { type: \'string\' }', 'the update script takes --project'],
  [SCRIPT, 'apply: { type: \'boolean\'', 'the update script takes --apply'],
  [SCRIPT, '{ project: { type: \'string\' }, apply: { type: \'boolean\', default: false }, restore: many, settled: many', 'the update script takes --restore and --settled'],
  [SCRIPT, 'THIS CHECKOUT IS NOT A RELEASE', 'it says when the checkout is no release'],
  [SCRIPT, 'OWNER BLOCK. These files are protected', 'it prints an owner block'],
  [SCRIPT, 'Stopped in the middle at', 'it names a stop in the middle'],
  [SCRIPT, '2 = usage, or refused and nothing written', 'exit code 2 means refused'],
  ['tooling/update-copy/lib.mjs', '/^ak-(core|default)-v\\d+\\.\\d+\\.\\d+$/', 'a release has a tag of this form'],
  ['tooling/copy/UPDATE-2.1.md', '**Before the new `migrate`:**', 'the update page has steps before migrate'],
];

/** The write stands only behind the yes, and the report before it. */
const order = (skill) => (skill.indexOf('--apply') > skill.indexOf('## 3. Write, after a yes') ? [] : ['--apply stands before the yes']);

const problems = (files) => [
  ...ownerProblems('ak-sync', files),
  ...(inCopy('scripts/app/flow-test.sh') ? [] : ['not in the skeleton: scripts/app/flow-test.sh']),
  ...facts(FACTS),
  ...missingSentences(files.skill, SENTENCES),
  ...order(files.skill),
];

declare(['scripts/app/flow-test.sh']);
verdict('ak-sync', problems, {
  ...ownerBroken,
  ...Object.fromEntries(SENTENCES.map((s) => [`without "${s}"`, without(s)])),
  'the first command writes': (f) => ({ ...f, skill: f.skill.replace('--project .`', '--project . --apply`') }),
});
