// Checks ak-release, and holds what the checks of the three owner skills share. The shared rules of every skill are
// in ../ak/check.mjs. On top of them: what the skill says about a copied project must still be true in the skeleton
// and the tree, the sentences that keep a release with the owner must still stand, and a damaged skill must fail.
// Usage: node tooling/skills/check-all.mjs ak-release
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { MAY_BE_MISSING, run } from '../ak/check.mjs';

const repo = new URL('../../../../../', import.meta.url);
export const read = (path) => (existsSync(new URL(path, repo)) ? readFileSync(new URL(path, repo), 'utf8') : '');

/** Where a file of a copied project is kept here; `tooling/patterns/` of a copy is `skeleton-patterns/` here. */
const HOMES = ['tooling/copy/skeleton/', 'tooling/copy/tree/'];
export const inCopy = (path) => HOMES.map((home) => `${home}${path}`).find((p) => existsSync(new URL(p, repo)));

/** Paths of a copied project that the skills name; each must be there, or the skill speaks of nothing. */
export function declare(paths) {
  for (const path of paths) MAY_BE_MISSING.add(path);
}

/** One entry for each fact that a sentence of the skill stands on: [file of this repository, text, what it means]. */
export const facts = (list) => list.filter(([file, text]) => !read(file).includes(text)).map(([file, , why]) => `no longer true: ${why} (${file})`);

export const missingSentences = (skill, sentences) => sentences.filter((s) => !skill.includes(s)).map((s) => `the skill no longer says: ${s}`);

/** Every Markdown file of every skill, to see that none sends an agent into a skill that only the owner starts. */
function skillTexts(dir = 'tooling/claude/project/skills/') {
  return readdirSync(new URL(dir, repo), { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? skillTexts(`${dir}${e.name}/`) : e.name.endsWith('.md') ? [{ path: `${dir}${e.name}`, text: read(`${dir}${e.name}`) }] : []);
}

// "not a start" is the noun; "type /<name>" is what the owner does, not the agent.
const OPENS = /(?<!\ba )\b(open|read|invoke|load|follow|call|run|start)\b[^.\n]{0,60}?\bak-(release-staging|release-production|sync)\b/i;
export const opened = (texts) => texts.filter(({ text }) => OPENS.test(text)).map(({ path, text }) => `${path} sends an agent into an owner skill: ${OPENS.exec(text)[0]}`);

export const filesOf = (name) => ({
  skill: read(`.claude/skills/${name}/SKILL.md`),
  claudeYaml: read(`.claude/skills/${name}/agents/openai.yaml`),
  codexYaml: read(`.agents/skills/${name}/agents/openai.yaml`),
  others: skillTexts(),
});

/** Runs the shared rules, then `problems` on the files, then on each damaged version of them, which must add one. */
export function verdict(name, problems, broken) {
  run(name);
  const files = filesOf(name);
  const found = problems(files);
  for (const [label, damage] of Object.entries(broken)) {
    const changed = damage(files);
    const same = Object.keys(files).every((k) => changed[k] === files[k]);
    if (same) found.push(`this damage changes nothing any more: ${label}`);
    else if (problems(changed).length <= found.length) found.push(`a broken skill passed (${label})`);
  }
  for (const p of found) console.log(`FAILED ${name}: ${p}`);
  if (found.length) process.exitCode = 1;
  else console.log(`OK ${name}: its sentences hold, ${Object.keys(broken).length} broken versions are refused`);
}

export const without = (text) => (files) => ({ ...files, skill: files.skill.replace(text, '') });

const GATE = [
  "Only when the owner's own message in this conversation asks to run this command",
  'another skill or agent, or your own reading of this file is not a start',
];
const POLICY = 'policy:\n  allow_implicit_invocation: false\n';
/** A release or an update names no tool that reaches a server: the project brings its own commands. */
const INVENTED = /\b(ssh|scp|rsync|sftp|kubectl|helm|terraform|ansible|docker (push|stack|context|swarm)|DOCKER_HOST)\b/;

/** What holds for each of the three skills that only the owner starts. */
export function ownerProblems(name, { skill, claudeYaml, codexYaml, others }) {
  const found = [];
  const front = /^---\n([\s\S]*?)\n---\n/.exec(skill)?.[1] ?? '';
  if (!/^disable-model-invocation: true$/m.test(front)) found.push('Claude can open it by itself: disable-model-invocation: true is missing');
  if (claudeYaml !== POLICY || codexYaml !== POLICY) found.push('Codex can pick it by itself: agents/openai.yaml does not forbid implicit use');
  if (!front.includes(`Use only when the owner types /${name}`)) found.push('the description does not leave the start to the owner');
  if (skill.trimEnd().split('\n').length > 60) found.push('more than 60 lines');
  if (INVENTED.test(skill)) found.push(`names a way to a server that no project has: ${INVENTED.exec(skill)[0]}`);
  if (/tooling\/(update-copy|copy)\//.test(skill)) found.push('names a path of AK-Core that a project does not have');
  return [...found, ...missingSentences(skill, GATE), ...opened(others)];
}

/** Damage that each of the three must not survive. */
export const ownerBroken = {
  'Claude may open it': without('disable-model-invocation: true\n'),
  'no Codex policy': (f) => ({ ...f, codexYaml: '' }),
  'Codex may pick it': (f) => ({ ...f, claudeYaml: f.claudeYaml.replace('false', 'true') }),
  'a mention starts it': without(GATE[0]),
  'another skill starts it': without(GATE[1]),
  'a server command of its own': (f) => ({ ...f, skill: `${f.skill}\nssh deploy@server\n` }),
  'a path of AK-Core': (f) => ({ ...f, skill: `${f.skill}\nsee tooling/update-copy/lib.mjs\n` }),
  'too long': (f) => ({ ...f, skill: `${f.skill}${'x\n'.repeat(60)}` }),
  'another skill opens it': (f) => ({ ...f, others: [...f.others, { path: 'x.md', text: 'Then open the skill `ak-release-production`.' }] }),
};

// ---- ak-release itself

const NAMED = [
  'apps/README.md', 'apps/api/src/migrate.ts', 'apps/api/src/settings-registry.ts', 'apps/api/src/set-setting.ts', 'apps/worker/src/main.ts',
  'libs/kernel/backend/platform/src/jobs.ts', 'scripts/app/flow-test.sh', 'scripts/app/outage-test.sh',
];
const PLATFORM = 'tooling/copy/skeleton/libs/kernel/backend/platform/src/';
const FACTS = [
  ['tooling/copy/skeleton/apps/README.md', '## Not set up yet', 'the starter lists what is not set up'],
  ['tooling/copy/skeleton/apps/README.md', 'TLS and a production setup', 'the starter has no production setup'],
  ['tooling/copy/skeleton/apps/worker/src/main.ts', 'PlatformModule.forRoot(dataSource),', 'the worker starts without a registry'],
  [`${PLATFORM}platform.module.ts`, '= buildRegistry()', 'a module without a registry knows no switch'],
  [`${PLATFORM}runtime-settings.ts`, 'is not in the registry of this program', 'isOn throws for an unknown switch'],
  [`${PLATFORM}runtime-settings.ts`, 'FROM setting_values WHERE tenant_id = $1 AND key = $2', 'a stored value is found by its key alone'],
  [`${PLATFORM}jobs.ts`, 'No handler for', 'a worker fails a job without a handler'],
  [`${PLATFORM}database.ts`, "migrationsTransactionMode: 'each'", 'each migration commits on its own'],
  ['tooling/copy/skeleton/apps/api/src/migrate.ts', 'await seedPings(dataSource)', 'migrate adds sample rows'],
  ['tooling/copy/edition/files/AGENTS.md.tpl', 'no merge, tag or release by an agent', 'the project forbids an agent to tag'],
  ['tooling/claude/project/skills/ak-database/schema-first.sh', 'does not run, so nothing would be proven', 'schema-first.sh needs the old release running'],
];
const SENTENCES = [
  'Never open or follow those skills yourself, also not by reading their files', 'invent no server, script or command',
  'A result of another commit does not count', '**A migration comes first**', 'the template was never tried on a hosted database',
  'no command undoes a migration', 'never staging or production', 'is `NOT RUN` with its reason, never a pass',
  'never an agent on a database that is not local', 'The worker starts without a registry', 'Never reuse its key',
  'No percentages, targeting or A/B measurement exists', 'Leave the answer empty', 'a yes for staging is none for production',
];

export function releaseProblems({ skill, others }) {
  const found = NAMED.filter((p) => !inCopy(p)).map((p) => `not in the skeleton or the tree: ${p}`);
  return [...found, ...facts(FACTS), ...missingSentences(skill, SENTENCES), ...opened(others)];
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  declare([...NAMED, 'scripts/app/schema-first.sh', 'docs/14-releases/', 'docs/15-plan/DECISIONS.md']);
  verdict('ak-release', releaseProblems, {
    ...Object.fromEntries(SENTENCES.map((s) => [`without "${s}"`, without(s)])),
    'ak-release opens the production skill': (f) => ({ ...f, others: [...f.others, { path: 'x.md', text: 'Next, run `ak-release-production`.' }] }),
  });
}
