// Copies every skill from its one source to both agents, as real files.
// Usage: node tooling/skills/sync.mjs [--check] [--root <folder>] [--overwrite <target file>]...
// Source: tooling/claude/project/skills/<name>/. Targets: .claude/skills/<name>/ and .agents/skills/<name>/.
// --check reports drift and writes nothing. A target that was changed by hand is never overwritten or deleted
// unless it is named with --overwrite. A file that this script does not know is never deleted.
// What it wrote last stands in tooling/skills/sync-state.json; commit that file together with the copies.
import { createHash } from 'node:crypto';
import { chmodSync, existsSync, lstatSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const REPO = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
export const SOURCE = 'tooling/claude/project/skills';
export const TARGETS = ['.claude/skills', '.agents/skills'];
export const STATE = 'tooling/skills/sync-state.json';
/** The plan hook runs this file and it is protected: only an owner patch changes it. */
const PROTECTED = new Set(['ak-plan/plan.mjs']);
/** Checks and examples of a skill that stay with the source. */
const SOURCE_ONLY = /(^|\/)(check\.mjs|sample-plan\.md|[^/]*\.test\.mjs)$/;

const hash = (data) => createHash('sha256').update(data).digest('hex');
const statOf = (path) => lstatSync(path, { throwIfNoEntry: false });

/** Every file or link below `dir`, as paths relative to it. Links are listed, never followed. */
function walk(dir, under = '') {
  if (!statOf(join(dir, under))?.isDirectory()) return [];
  return readdirSync(join(dir, under), { withFileTypes: true }).flatMap((entry) => {
    const path = under ? `${under}/${entry.name}` : entry.name;
    return entry.isDirectory() ? walk(dir, path) : [path];
  }).sort();
}

/** The first part of `path` below `root` that is a link, or that stands where a folder must be. */
function blocked(root, path) {
  const parts = path.split('/');
  for (let i = 1; i <= parts.length; i++) {
    const part = parts.slice(0, i).join('/');
    const stat = statOf(join(root, part));
    if (!stat) return '';
    if (stat.isSymbolicLink()) return `${part} is a link`;
    if (i < parts.length && !stat.isDirectory()) return `${part} is not a folder`;
    if (i === parts.length && !stat.isFile()) return `${part} is not a file`;
  }
  return '';
}

/** A path of the state file is used only when it points inside a target folder. */
const isTarget = (path) => TARGETS.some((t) => path.startsWith(`${t}/`)) && !path.split('/').includes('..');

export function sync({ root = REPO, check = false, overwrite = [] } = {}) {
  const sources = walk(join(root, SOURCE)).filter((f) => f.includes('/'));
  if (!sources.length) throw new Error(`no skill found in ${join(root, SOURCE)}`);
  const links = sources.filter((f) => blocked(root, `${SOURCE}/${f}`));
  if (links.length) throw new Error(`the source holds a link: ${links.map((f) => `${SOURCE}/${f}`).join(', ')}`);

  const before = existsSync(join(root, STATE)) ? JSON.parse(readFileSync(join(root, STATE), 'utf8')) : {};
  const state = {};
  const report = { drift: [], refused: [], notes: [], written: [], deleted: [] };
  const wanted = new Set();
  const forced = new Set(overwrite);

  for (const file of sources) {
    if (SOURCE_ONLY.test(file)) continue;
    const from = join(root, SOURCE, file);
    const data = readFileSync(from);
    const mode = statSync(from).mode & 0o777;
    for (const target of TARGETS) {
      const path = `${target}/${file}`;
      wanted.add(path);
      if (PROTECTED.has(file)) {
        const same = !blocked(root, path) && existsSync(join(root, path)) && readFileSync(join(root, path)).equals(data);
        if (!same) report.notes.push(`protected, left alone: ${path} is not equal to its source`);
        continue;
      }
      const why = blocked(root, path);
      if (why) { report.refused.push(`${path}: ${why}`); if (before[path]) state[path] = before[path]; continue; }
      const to = join(root, path);
      const old = existsSync(to) ? readFileSync(to) : null;
      if (old?.equals(data) && (statSync(to).mode & 0o111) === (mode & 0o111)) { state[path] = hash(data); continue; }
      const known = !old || old.equals(data) || before[path] === hash(old);
      if (!known && !forced.has(path)) {
        report.refused.push(`${path}: changed here, not by this script (move the change to the source, then --overwrite ${path})`);
        if (before[path]) state[path] = before[path];
        continue;
      }
      if (check) { report.drift.push(`${old ? 'differs from its source' : 'missing'}: ${path}`); continue; }
      mkdirSync(dirname(to), { recursive: true });
      writeFileSync(to, data);
      chmodSync(to, mode);
      state[path] = hash(data);
      report.written.push(path);
    }
  }

  // A file that this script wrote and whose source is gone.
  for (const [path, sum] of Object.entries(before)) {
    if (wanted.has(path) || !isTarget(path)) continue;
    const why = blocked(root, path);
    if (why) { report.refused.push(`${path}: ${why}`); state[path] = sum; continue; }
    if (!existsSync(join(root, path))) continue;
    if (hash(readFileSync(join(root, path))) !== sum && !forced.has(path)) {
      report.refused.push(`${path}: its source is gone and it was changed here`);
      state[path] = sum;
    } else if (check) report.drift.push(`its source is gone: ${path}`);
    else { rmSync(join(root, path)); report.deleted.push(path); }
  }

  for (const target of TARGETS) {
    for (const file of walk(join(root, target))) {
      const path = `${target}/${file}`;
      if (!wanted.has(path) && !before[path]) report.notes.push(`unknown, left alone: ${path}`);
    }
  }

  if (!check) {
    const why = blocked(root, STATE);
    if (why) throw new Error(`the state file cannot be written: ${why}`);
    const sorted = Object.fromEntries(Object.entries(state).sort(([a], [b]) => (a < b ? -1 : 1)));
    mkdirSync(dirname(join(root, STATE)), { recursive: true });
    writeFileSync(join(root, STATE), `${JSON.stringify(sorted, null, 2)}\n`);
  }
  return report;
}

function main(args) {
  const options = { overwrite: [] };
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--check') options.check = true;
    else if (args[i] === '--root' && args[i + 1]) options.root = resolve(args[++i]);
    else if (args[i] === '--overwrite' && args[i + 1]) options.overwrite.push(args[++i]);
    else throw new Error(`unknown argument: ${args[i]}`);
  }
  const report = sync(options);
  for (const line of report.notes) console.log(`NOTE ${line}`);
  for (const line of report.written) console.log(`WROTE ${line}`);
  for (const line of report.deleted) console.log(`DELETED ${line}`);
  for (const line of report.drift) console.log(`DRIFT ${line}`);
  for (const line of report.refused) console.log(`REFUSED ${line}`);
  const bad = report.drift.length + report.refused.length;
  console.log(`${bad ? 'FAILED' : 'OK'} sync${options.check ? ' --check' : ''}: ${report.written.length} written, ${report.deleted.length} deleted, ${report.drift.length} drift, ${report.refused.length} refused`);
  process.exitCode = bad ? 1 : 0;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  try { main(process.argv.slice(2)); } catch (error) { console.log(`FAILED sync: ${error.message}`); process.exitCode = 2; }
}
