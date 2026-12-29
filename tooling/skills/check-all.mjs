// Checks every skill with one command, on its source, so it can run before the copies are made.
// Usage: node tooling/skills/check-all.mjs [--root <folder>] [<skill>...]
// The rules are checkSkill of the skill ak. That function reads a skill and its live copy, so it runs on a
// temporary view of the repository (links, and live copies made from the sources). A skill with its own
// check.mjs is checked by that file, run inside the view: it holds the exceptions and extra checks of the skill.
// Whether the real copies are current is the question of sync.mjs --check.
import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, rmSync, symlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { checkSkill } from '../claude/project/skills/ak/check.mjs';
import { isSourceOnly, protectedFaults, SOURCE, TARGETS } from './sync.mjs';

const REPO = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const folders = (dir) => (existsSync(dir) ? readdirSync(dir, { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name).sort() : []);

/** Links every entry of `from` into `to`, but not the names in `but`. */
function linkAll(from, to, but) {
  mkdirSync(to, { recursive: true });
  for (const name of existsSync(from) ? readdirSync(from) : []) if (!but.includes(name)) symlinkSync(join(from, name), join(to, name));
}

function view(root, names) {
  const dir = mkdtempSync(join(tmpdir(), 'skills-view-'));
  const agents = TARGETS.map((t) => t.split('/')[0]);
  linkAll(root, dir, agents);
  for (const target of TARGETS) {
    const agent = target.split('/')[0];
    linkAll(join(root, agent), join(dir, agent), ['skills']);
    linkAll(join(root, target), join(dir, target), names);
    const filter = (from) => !isSourceOnly(relative(join(root, SOURCE), from));
    for (const name of names) cpSync(join(root, SOURCE, name), join(dir, target, name), { recursive: true, filter });
  }
  return dir;
}

/** Runs the check of the skill itself inside the view, so that it reads the copies made from the sources. */
function ownCheck(dir, name) {
  const script = join(dir, SOURCE, name, 'check.mjs');
  const run = spawnSync(process.execPath, ['--preserve-symlinks', '--preserve-symlinks-main', script], { cwd: dir, encoding: 'utf8' });
  const lines = `${run.stdout}${run.stderr}`.trim().split('\n');
  const failed = lines.filter((l) => l.startsWith('FAIL')).map((l) => l.replace(/^FAIL(ED)? [^:]*: /, ''));
  if (failed.length) return failed;
  if (run.status !== 0) return [`check.mjs ended with ${run.status}: ${lines.slice(-3).join(' | ')}`];
  return lines.some((l) => l.startsWith(`OK ${name}: `)) ? [] : ['check.mjs does not run the shared rules'];
}

export function checkAll({ root = REPO, only = [] } = {}) {
  const names = folders(join(root, SOURCE));
  if (!names.length) throw new Error(`no skill found in ${join(root, SOURCE)}`);
  const unknown = only.filter((n) => !names.includes(n));
  if (unknown.length) throw new Error(`no such skill: ${unknown.join(', ')}`);
  const dir = view(root, names);
  try {
    return (only.length ? only : names).map((name) => {
      const own = existsSync(join(root, SOURCE, name, 'check.mjs'));
      // The view holds copies made from the sources, so a protected file is compared in the repository itself.
      return { name, problems: [...(own ? ownCheck(dir, name) : checkSkill(name, dir)), ...protectedFaults(root, [name])] };
    });
  } finally {
    rmSync(dir, { recursive: true, force: true }); // removes the links, not what they point at
  }
}

function main(args) {
  const options = { only: [] };
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--root' && args[i + 1]) options.root = resolve(args[++i]);
    else if (args[i].startsWith('-')) throw new Error(`unknown argument: ${args[i]}`);
    else options.only.push(args[i]);
  }
  const results = checkAll(options);
  for (const { name, problems } of results) for (const p of problems) console.log(`FAIL ${name}: ${p}`);
  const failed = results.filter((r) => r.problems.length).length;
  console.log(`${failed ? 'FAILED' : 'OK'} check-all: ${results.length} skill(s), ${results.length - failed} passed, ${failed} failed`);
  process.exitCode = failed ? 1 : 0;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  try { main(process.argv.slice(2)); } catch (error) { console.log(`FAILED check-all: ${error.message}`); process.exitCode = 2; }
}
