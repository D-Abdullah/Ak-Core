// Checks ak-release-staging: only the owner starts it (both agents), it stops without a staging setup, each step
// waits for a yes, and it claims no success for a check of the local stack. Shared parts: ../ak-release/check.mjs.
// Usage: node tooling/skills/check-all.mjs ak-release-staging
import { declare, facts, inCopy, missingSentences, ownerBroken, ownerProblems, verdict, without } from '../ak-release/check.mjs';

const NAMED = ['scripts/app/flow-test.sh'];
const SENTENCES = [
  'It is a yes to no step', 'A new copy has **none**', 'the template was never tried on a hosted database', 'also when a command runs it on its way',
'Nothing was released: this project has no complete staging setup',
  'Write no server, script or command in its place', 'run **on this commit**', 'the target says which environment and version it is',
  '**target, version, what happens, what can stop, the way back.** Then wait', 'One yes covers that one step',
  'is run by the pipeline or the owner, never by you', 'never go round a guard', '**Started a second time:**',
  'proves nothing here', 'or `NOT RUN` and why', 'A yes given here is none for production',
];
const FACTS = [
  ['tooling/copy/skeleton/apps/README.md', 'every request is served', 'the starting application has no sign-in'],
  ['tooling/copy/skeleton/scripts/app/flow-test.sh', 'base="http://127.0.0.1:', 'the flow test reaches this machine only'],
  ['tooling/copy/edition/files/AGENTS.md.tpl', 'runs a migration against a database that is not local', 'no agent migrates a database that is not local'],
];

const problems = (files) => [
  ...ownerProblems('ak-release-staging', files),
  ...NAMED.filter((p) => !inCopy(p)).map((p) => `not in the skeleton: ${p}`),
  ...facts(FACTS),
  ...missingSentences(files.skill, SENTENCES),
];

declare([...NAMED, 'docs/13-operations/', 'docs/14-releases/']);
verdict('ak-release-staging', problems, { ...ownerBroken, ...Object.fromEntries(SENTENCES.map((s) => [`without "${s}"`, without(s)])) });
