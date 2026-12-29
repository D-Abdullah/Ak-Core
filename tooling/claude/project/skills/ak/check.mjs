// Checks one skill: its size, front matter, the two copies, and that what it names really exists.
// Usage: node tooling/claude/project/skills/<name>/check.mjs
// It does not judge whether the advice in the skill is good; the trial runs do that.
// The other skills import checkSkill from here, so there is one set of rules.
import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const MAX_LINES = 100;
const REPO = resolve(dirname(fileURLToPath(import.meta.url)), '../../../../..');

/** Paths a skill may name although they are not in Git: local files, or parts that a later task builds. */
export const MAY_BE_MISSING = new Set([
  '.scratch/',
  '.scratch/notes/run-log.md',
  '.claude/skills/ak-run-waves/SKILL.md',
  'tooling/copy/scripts/report/',
  'tooling/copy/scripts/plan/',
  'tooling/session/',
  'scripts/report/',
  'scripts/plan/',
]);

const copies = (name) => [`.claude/skills/${name}/SKILL.md`, `tooling/claude/project/skills/${name}/SKILL.md`];

/** Every problem found in one skill of the tree at `root`; an empty list means it passed. */
export function checkSkill(name, root = REPO) {
  const [live, source] = copies(name);
  const problems = [];
  for (const file of [live, source]) if (!existsSync(join(root, file))) problems.push(`missing: ${file}`);
  if (problems.length) return problems;

  const text = readFileSync(join(root, live), 'utf8');
  if (text !== readFileSync(join(root, source), 'utf8')) problems.push('the two copies differ');
  const lines = text.trimEnd().split('\n').length;
  if (lines >= MAX_LINES) problems.push(`${lines} lines, the limit is under ${MAX_LINES}`);

  const front = /^---\n([\s\S]*?)\n---\n/.exec(text)?.[1] ?? '';
  if (!front) problems.push('no front matter');
  if (/^name: (.*)$/m.exec(front)?.[1] !== name) problems.push(`front matter name is not "${name}"`);
  const description = /^description: (.*)$/m.exec(front)?.[1] ?? '';
  if (!/\bUse\b/.test(description)) problems.push('the description does not say when to use it');
  if (!/\bNot for\b/.test(description)) problems.push('the description does not say when not to use it');
  if (!/Arabic/.test(description)) problems.push('the description does not say that Arabic requests count');
  if (/^allowed-tools:/m.test(front)) problems.push('allowed-tools is not allowed');

  if (/@latest\b|\bnpx (?!--no-install)/.test(text)) problems.push('an unpinned tool is called');

  // A path is a backticked word with a slash; "<...>" marks a part that the reader fills in.
  const missing = (word) => {
    if (!word.includes('/') || /[<>*]/.test(word) || word.startsWith('/') || word.includes('..')) return;
    if (!MAY_BE_MISSING.has(word) && !existsSync(join(root, word))) problems.push(`names a missing path: ${word}`);
  };
  // In a fenced block only words under a known folder count: templates hold words such as "yes/no", and json is example data.
  for (const [, language, body] of text.matchAll(/^ *```(\w*)\n([\s\S]*?)^ *```/gm)) {
    if (language === 'json') continue;
    for (const word of body.split(/[\s"'(),;]+/)) if (/^(\.claude|\.scratch|ai|design|docs|scripts|tooling)\//.test(word)) missing(word.replace(/[.:]+$/, ''));
  }
  for (const [, code] of text.matchAll(/`([^`\n]+)`/g)) {
    const words = code.split(/\s+/);
    words.forEach(missing);
    if (words.length > 1 && ['node', 'git', 'gh'].includes(words[0])) {
      try { execFileSync(words[0], ['--version'], { stdio: 'ignore' }); } catch { problems.push(`command not found: ${words[0]}`); }
    }
  }
  return problems;
}

/** Breaks a throwaway copy of the skill in several ways; each break must be reported. */
function brokenCopiesFail(name) {
  const breaks = {
    'copies differ': (live) => writeFileSync(live, `${readFileSync(live, 'utf8')}\nmore\n`),
    'too long': (live, source) => [live, source].forEach((f) => writeFileSync(f, readFileSync(f, 'utf8') + 'x\n'.repeat(MAX_LINES))),
    'missing path': (live, source) => [live, source].forEach((f) => writeFileSync(f, `${readFileSync(f, 'utf8')}\nSee \`tooling/nothing/here.sh\`.\n`)),
    'missing path in a block': (live, source) => [live, source].forEach((f) => writeFileSync(f, `${readFileSync(f, 'utf8')}\n\`\`\`bash\nnode tooling/nothing/block.mjs\n\`\`\`\n`)),
    'wrong name': (live, source) => [live, source].forEach((f) => writeFileSync(f, readFileSync(f, 'utf8').replace(`name: ${name}`, 'name: other'))),
    'unpinned tool': (live, source) => [live, source].forEach((f) => writeFileSync(f, `${readFileSync(f, 'utf8')}\nnpx some-tool\n`)),
  };
  const missed = [];
  for (const [label, damage] of Object.entries(breaks)) {
    const root = mkdtempSync(join(tmpdir(), 'skill-check-'));
    for (const file of copies(name)) {
      mkdirSync(dirname(join(root, file)), { recursive: true });
      cpSync(join(REPO, file), join(root, file));
    }
    const before = checkSkill(name, root);
    damage(...copies(name).map((f) => join(root, f)));
    // A longer file can also pass the line limit, so a broken path must be named itself.
    const added = checkSkill(name, root).filter((p) => !before.includes(p));
    if (!(label.startsWith('missing path') ? added.some((p) => p.startsWith('names a missing path')) : added.length)) missed.push(label);
    rmSync(root, { recursive: true, force: true });
  }
  return { tried: Object.keys(breaks).length, missed };
}

/** The whole check of one skill: the real files pass, and damaged copies do not. */
export function run(name) {
  const problems = checkSkill(name);
  const { tried, missed } = brokenCopiesFail(name);
  for (const p of problems) console.log(`FAIL ${name}: ${p}`);
  for (const m of missed) console.log(`FAIL ${name}: a broken copy passed (${m})`);
  const ok = !problems.length && !missed.length;
  console.log(`${ok ? 'OK' : 'FAILED'} ${name}: ${problems.length} problem(s), ${tried - missed.length}/${tried} broken copies refused`);
  process.exitCode = ok ? 0 : 1;
}

/** What only the skill ak itself must keep: who may start a task, and that it sets no order of its own. */
function akFaults(text) {
  const found = [];
  if (!/^\| Every condition of its approval that must hold before the start is met, .*No condition: it passes \|/m.test(text)) {
    found.push('the row of approval conditions does not let a task without conditions pass');
  }
  const order = text.split('\n').find((l) => l.startsWith('A request to build something')) ?? '';
  if (!order.includes("The order is the one in the project's own `AGENTS.md`")) found.push('the order of the project does not win');
  const named = [...order.matchAll(/`(ak-[a-z-]+)`/g)].map((m) => m[1]);
  if (!named.length || named.join() !== [...named].sort().join()) found.push('the skills of the steps are not listed by name, so they read as an order');
  return found;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  run('ak');
  const text = readFileSync(join(REPO, copies('ak')[1]), 'utf8');
  const found = akFaults(text);
  const broken = {
    'the reversed row': text.replace(/^\| Every condition of its approval .*$/m, '| An earlier approval had conditions | Put them into the task brief |'),
    'an order of its own': text.replace(/^A request to build something.*$/m, 'A request to build something starts with `ak-database`, then `ak-page-map`.'),
  };
  if (!found.length) for (const [label, damaged] of Object.entries(broken)) if (!akFaults(damaged).length) found.push(`a broken text passed (${label})`);
  for (const fault of found) console.log(`FAILED ak: ${fault}`);
  if (found.length) process.exitCode = 1;
}
