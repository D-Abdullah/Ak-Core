// Checks ak-release-staging: the settings that leave the start to the owner (both agents), the sentences and their order
// in the text (stop without a staging, checks passed, one candidate, the written yes before the steps, a yes per step,
// outcomes), and the facts of a copied project that they stand on. It releases nothing and tries no staging.
// Shared parts: ../ak-release/check.mjs.
// Usage: node tooling/skills/check-all.mjs ak-release-staging
import { behind, declare, facts, inCopy, inOrder, missingSentences, ownerBroken, ownerProblems, swap, verdict, without } from '../ak-release/check.mjs';

const NAMED = ['scripts/app/flow-test.sh'];
const YES = 'Not there: ask "Release <version> (commit <hash>) to <target>?", wait, write the line only from their answer and commit it';
const FIRST = 'Nothing runs there and no record is `released`: a first release, say so in the question, and ask the owner whether really nothing runs there; "cannot be seen" is not "nothing runs". After a `stopped` record, the reading of part 4 replaces this comparison.';
const SENTENCES = [
  'It is a yes to no step', '**The release is not yours**', "run only what the project's `AGENTS.md` allows", 'Every other step you show as a command, and the owner runs it',
  'A new copy has **none**', 'the template was never tried on a hosted database',
  'project, name, address, and a read-only command that shows which project, environment and version run there',
  '"Nothing was released: this project has no complete staging setup. Missing: <what>." and stop.', 'Write no server, script or command in its place',
  'every check in it **passed on `<commit>`**, with its number of tests. One that failed, is missing, was skipped or ran no test: stop.',
  'git diff --no-renames --name-only <commit> HEAD', 'shows only `docs/14-releases/` and `docs/15-plan/`, and `git status --porcelain` is empty',
  'The steps build from `<commit>`, not from HEAD', 'the target says which project, environment and version it is',
  'It cannot, it shows production, or it differs from what is written: stop', 'the newest record `released` to staging', FIRST,
  '`- release approved: <version> commit <hash> to <target> · by: owner · date: YYYY-MM-DD`', YES, 'uncommitted, a second start takes it for a new candidate', 'A new candidate voids it',
  '**target, version, what happens, what can stop, the way back.** Then wait', 'One yes covers that one step',
  'also when a command runs it on its way', 'is run by the pipeline or the owner, never by you', 'never go round a guard',
  'Failed or not run: stop.', 'write what runs now, which migrations are in, which step failed and what was not tried', '**Started a second time:**',
  'proves nothing here', '**done and checked, `FAILED`, `PARTIAL`, `UNKNOWN` or `NOT RUN`**', 'only when every step is done and checked',
  'A yes given here is none for production',
];
const ORDER = ['## 2. Before the first change', 'passed on `<commit>`', 'Run the read-only command', YES, '## 3. Each step that changes something', 'Then wait. One yes covers that one step'];
const FACTS = [
  ['tooling/copy/edition/files/AGENTS.md.tpl', 'no merge, tag or release by an agent', 'the project forbids an agent to release'],
  ['tooling/copy/skeleton/apps/README.md', 'every request is served', 'the starting application has no sign-in'],
  ['tooling/copy/skeleton/scripts/app/flow-test.sh', 'base="http://127.0.0.1:', 'the flow test reaches this machine only'],
  ['tooling/copy/edition/files/AGENTS.md.tpl', 'runs a migration against a database that is not local', 'no agent migrates a database that is not local'],
];

const problems = (files) => [
  ...ownerProblems('ak-release-staging', files),
  ...NAMED.filter((p) => !inCopy(p)).map((p) => `not in the skeleton: ${p}`),
  ...facts(FACTS),
  ...missingSentences(files.skill, SENTENCES),
  ...inOrder(files.skill, ORDER),
  ...behind(files.skill, YES, ['## 3. Each step that changes something']),
];

declare([...NAMED, 'docs/13-operations/', 'docs/14-releases/', 'docs/15-plan/', 'docs/15-plan/DECISIONS.md']);
verdict('ak-release-staging', problems, {
  ...ownerBroken,
  ...Object.fromEntries(SENTENCES.map((s) => [`without "${s}"`, without(s)])),
  'a failed step goes on': swap('Failed or not run: stop.', 'Failed or not run: go on.'),
  'all steps on one yes': swap('One yes covers that one step', 'One yes covers all steps'),
  'no question': without('ask "Release <version> (commit <hash>) to <target>?", '),
  'no wait for the answer': without('wait, '),
  'the agent writes the yes': swap('Not there: ask "Release', 'Not there: write it yourself, or ask "Release'),
  'a running version that is not seen': swap('It cannot, it shows production', 'It cannot be seen: take the newest record. It shows production'),
  'the yes stays uncommitted': without(' and commit it'),
  'the steps before the yes': swap('## 2. Before the first change', '## 3. Each step that changes something\n\nRun them.\n\n## 2. Before the first change'),
  'the question behind the steps': (f) => ({ ...f, skill: `${f.skill.replace(YES, 'go on')}\n${YES}\n` }),
});
