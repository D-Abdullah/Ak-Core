// Copies every skill from its one source to both agents, as real files.
// Usage: node tooling/skills/sync.mjs [--check] [--root <folder>] [--overwrite <target file>]...
// Source: tooling/claude/project/skills/<name>/. Targets: .claude/skills/<name>/ and .agents/skills/<name>/.
// --check reports drift and writes nothing. A target that was changed by hand is never overwritten or deleted
// unless it is named with --overwrite. A file that this script does not know is never deleted.
// What it wrote last stands in tooling/skills/sync-state.json; commit that file together with the copies.
// A project copy starts with a state that records no file yet ("baseline": "copy"). Until the first run that writes,
// a file without a record counts as written by the copy when both targets hold the same content.
import { createHash } from 'node:crypto';
import { chmodSync, existsSync, lstatSync, mkdirSync, readdirSync, readFileSync, renameSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const REPO = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
export const SOURCE = 'tooling/claude/project/skills';
export const TARGETS = ['.claude/skills', '.agents/skills'];
export const STATE = 'tooling/skills/sync-state.json';
/** The plan hook runs this file and it is protected: only an owner patch changes it. */
const PROTECTED = new Set(['.claude/skills/ak-plan/plan.mjs']);

/** The own check, the own tests and the sample plan stay with the source; `file` is "<skill>/<path>". */
export const isSourceOnly = (file) => /^[^/]+\/(check\.mjs|[^/]*\.test\.mjs)$|^ak-plan\/sample-plan\.md$/.test(file);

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

/** The protected files of these skills that are missing or differ from their source. This script never writes them. */
export function protectedFaults(root, skills) {
  return [...PROTECTED].flatMap((path) => {
    const file = path.slice(TARGETS.find((t) => path.startsWith(`${t}/`)).length + 1);
    const source = join(root, SOURCE, file);
    if ((skills && !skills.includes(file.split('/')[0])) || !existsSync(source)) return [];
    let why = blocked(root, path);
    if (!why && !existsSync(join(root, path))) why = 'is missing';
    else if (!why && !readFileSync(join(root, path)).equals(readFileSync(source))) why = 'differs from its source';
    return why ? [`${path}: ${why}, needs an owner patch`] : [];
  });
}

/** Writes a new file beside `to` and renames it, so that `to` is never half written. */
function replace(to, data, mode) {
  const temp = `${to}.tmp-${process.pid}`;
  mkdirSync(dirname(to), { recursive: true });
  try {
    writeFileSync(temp, data, { flag: 'wx' });
    if (mode !== undefined) chmodSync(temp, mode);
    renameSync(temp, to);
  } catch (error) {
    if (error.code !== 'EEXIST') rmSync(temp, { force: true });
    throw error;
  }
}

function readState(root) {
  if (!existsSync(join(root, STATE))) return {};
  try {
    const state = JSON.parse(readFileSync(join(root, STATE), 'utf8'));
    if (!state || typeof state !== 'object' || Array.isArray(state)) throw new Error('it holds no list of files');
    return state;
  } catch (error) {
    throw new Error(`the state file ${STATE} cannot be read (${error.message}). Way out: \`git checkout -- ${STATE}\`, `
      + 'or delete it and run again (a target that differs from its source is then refused until named with --overwrite)');
  }
}

function writeState(root, state) {
  const why = blocked(root, STATE);
  if (why) throw new Error(`the state file cannot be written: ${why}`);
  const sorted = Object.fromEntries(Object.entries(state).sort(([a], [b]) => (a < b ? -1 : 1)));
  replace(join(root, STATE), `${JSON.stringify(sorted, null, 2)}\n`);
}

export function sync({ root = REPO, check = false, overwrite = [] } = {}) {
  const sources = walk(join(root, SOURCE)).filter((f) => f.includes('/'));
  if (!sources.length) throw new Error(`no skill found in ${join(root, SOURCE)}`);
  const links = sources.filter((f) => blocked(root, `${SOURCE}/${f}`));
  if (links.length) throw new Error(`the source holds a link: ${links.map((f) => `${SOURCE}/${f}`).join(', ')}`);

  const before = readState(root);
  const state = {};
  const report = { drift: [], refused: [], patch: [], notes: [], written: [], deleted: [] };
  const wanted = new Set();
  const forced = new Set(overwrite);
  try {
    update({ root, check, sources, before, state, report, wanted, forced });
  } catch (error) {
    // What was written before the failure keeps its record; the rest keeps the record it had.
    if (!check) try { writeState(root, { ...before, ...state }); } catch { /* the first error is the one to report */ }
    throw error;
  }
  for (const path of forced) {
    if (!wanted.has(path) && !(Object.hasOwn(before, path) && isTarget(path))) report.refused.push(`${path}: --overwrite names no file of a target`);
  }
  if (!check) writeState(root, state);
  return report;
}

/** Writes and deletes the targets, and fills `state`, `report` and `wanted`. */
function update({ root, check, sources, before, state, report, wanted, forced }) {
  report.patch.push(...protectedFaults(root));
  const read = (path) => (!blocked(root, path) && existsSync(join(root, path)) ? readFileSync(join(root, path)) : null);

  for (const file of sources) {
    if (isSourceOnly(file)) continue;
    const from = join(root, SOURCE, file);
    const data = readFileSync(from);
    const mode = statSync(from).mode & 0o777;
    // Read before the first write: in a fresh copy, two equal targets were both written by the copy.
    const [first, ...others] = TARGETS.map((t) => read(`${t}/${file}`));
    const twins = before.baseline === 'copy' && Boolean(first) && others.every((o) => o?.equals(first));
    for (const target of TARGETS) {
      const path = `${target}/${file}`;
      wanted.add(path);
      if (PROTECTED.has(path)) continue;
      const why = blocked(root, path);
      if (why) { report.refused.push(`${path}: ${why}`); if (before[path]) state[path] = before[path]; continue; }
      const to = join(root, path);
      const old = existsSync(to) ? readFileSync(to) : null;
      if (old?.equals(data) && (statSync(to).mode & 0o111) === (mode & 0o111)) { state[path] = hash(data); continue; }
      const known = !old || old.equals(data) || before[path] === hash(old) || (twins && !before[path]);
      if (!known && !forced.has(path)) {
        report.refused.push(`${path}: changed here, not by this script (move the change to the source, then --overwrite ${path})`);
        if (before[path]) state[path] = before[path];
        continue;
      }
      if (check) { report.drift.push(`${old ? 'differs from its source' : 'missing'}: ${path}`); continue; }
      replace(to, data, mode);
      state[path] = hash(data);
      report.written.push(path);
    }
  }

  // A file that this script wrote and whose source is gone.
  for (const [path, sum] of Object.entries(before)) {
    if (wanted.has(path) || PROTECTED.has(path) || !isTarget(path)) continue;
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
  for (const line of report.patch) console.log(`PATCH ${line}`);
  const bad = report.drift.length + report.refused.length + report.patch.length;
  console.log(`${bad ? 'FAILED' : 'OK'} sync${options.check ? ' --check' : ''}: ${report.written.length} written, ${report.deleted.length} deleted, ${report.drift.length} drift, ${report.refused.length} refused, ${report.patch.length} need an owner patch`);
  process.exitCode = bad ? 1 : 0;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  try { main(process.argv.slice(2)); } catch (error) { console.log(`FAILED sync: ${error.message}`); process.exitCode = 2; }
}
