// What update-copy.mjs and the owner block share: the three versions of each file, what to do with it, and safe writes.
//
// Old version: the origin note of the project names the commit and the day of the copy. That commit is read from the Git
// history of this checkout into a temporary folder, and its own copy tool works the copy out again. The commit must be
// in the history of HEAD, because its code runs, and a release with the version that the note names, because an edited
// note would hide the update. New version: what the copy tool of this checkout makes.
//
// The note stays the only memory. After an update it names the new commit. A file that still needs a person (a conflict,
// a protected file, a file that AK-Core removed) is listed there with the commit that it stands on, so that the next run
// compares it with the right old version. The note is written last: after a failure the next run finds the old commit.
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { isDeepStrictEqual } from 'node:util';
import { planCopy } from '../copy/manifest.mjs';

export const SOURCE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
export const NOTE = 'ai/CHANGES-FROM-AK-CORE.md';
export const SETTINGS = '.claude/settings.json';
const GUARD = '.claude/hooks/protected-paths.conf';
const BACKUPS = '.scratch/_tmp';

/** A reason to stop before anything is written. */
export class Stop extends Error {}

const env = Object.fromEntries(Object.entries(process.env).filter(([k]) => !k.startsWith('GIT_')));
export function git(cwd, ...args) {
  // Without the optional locks `git status` would write the index of the project.
  const r = spawnSync('git', ['--no-optional-locks', '-C', cwd, ...args], { env, encoding: 'utf8', maxBuffer: 1 << 30 });
  return { status: r.status, out: r.stdout ?? '', err: (r.stderr || r.error?.message || '').trim() };
}

/** A path or a text for the terminal: a line break, a control or a direction character never gets through as it is. */
export const show = (text) => (/^[\w@.+/ -]+$/.test(text) ? text : ascii(JSON.stringify(text)));
const ascii = (json) => json.replace(/[^\x20-\x7e\n]/g, (c) => `\\u${c.charCodeAt(0).toString(16).padStart(4, '0')}`);

// ---- files of the project

const fold = (name) => name.normalize('NFC').toLowerCase();
const blocked = (why) => ({ kind: 'blocked', why });

/** What stands at a path of the project: none, a file, or something that must not be written over or through. */
export function lookup(root, rel, dirs = new Map()) {
  const parts = rel.split('/');
  let at = root;
  for (const [i, part] of parts.entries()) {
    const here = parts.slice(0, i + 1).join('/');
    try {
      if (!dirs.has(at)) dirs.set(at, new Set(fs.readdirSync(at)));
      const names = dirs.get(at);
      if (i && names.has('.git')) return blocked(`${show(parts.slice(0, i).join('/'))} is a Git repository of its own`);
      if (!names.has(part)) {
        const twin = [...names].find((n) => fold(n) === fold(part));
        return twin === undefined ? { kind: 'none' } : blocked(`the name differs only in upper and lower case from ${show(twin)}`);
      }
      at = path.join(at, part);
      const found = fs.lstatSync(at);
      if (found.isSymbolicLink()) return blocked(`${show(here)} is a link`);
      if (i < parts.length - 1) {
        if (!found.isDirectory()) return blocked(`${show(here)} is a file, not a folder`);
      } else if (found.isDirectory()) return blocked('a folder stands there');
      else if (!found.isFile()) return blocked('it is not an ordinary file');
      else return { kind: 'file', data: fs.readFileSync(at), executable: Boolean(found.mode & 0o100), mode: found.mode & 0o777 };
    } catch (e) { return blocked(`it cannot be read (${e.code ?? e.message})`); }
  }
}

/** One word for content and executable bit, or null for a file that is not there. */
const idOf = (file, modes) => (file && file.kind !== 'none' ? createHash('sha256').update(file.data).digest('hex') + (modes && file.executable ? '+x' : '') : null);

let count = 0;
/** Writes one file whole or not at all, and only if the path still holds what was seen before. */
function write(project, rel, file, expected) {
  const now = lookup(project.root, rel);
  if (now.kind === 'blocked') throw new Error(now.why);
  if (idOf(now, project.modes) !== expected) throw new Error('it changed while the update ran');
  const target = path.join(project.root, rel);
  const temp = path.join(path.dirname(target), `.ak-update-${process.pid}-${count++}`);
  const old = now.mode ?? 0o644;
  const mode = file.executable ? old | ((old & 0o444) >> 2) : project.modes ? old & ~0o111 : old;
  fs.mkdirSync(path.dirname(target), { recursive: true });
  // Outside the try: when this name is taken, the file there is not ours to delete.
  fs.closeSync(fs.openSync(temp, 'wx'));
  try {
    fs.writeFileSync(temp, file.data);
    fs.chmodSync(temp, mode);
    fs.renameSync(temp, target);
  } catch (e) { fs.rmSync(temp, { force: true }); throw e; }
}

/** Writes the files in order. After a failure it says which were written and which were not. */
export function writeAll(project, files) {
  const todo = [...files];
  const written = [];
  while (todo.length) {
    const [rel, file, expected] = todo[0];
    try { write(project, rel, file, expected); } catch (e) { return { written, left: todo.map(([r]) => r), error: `${show(rel)}: ${e.message}` }; }
    written.push(rel);
    todo.shift();
  }
  return { written, left: [] };
}

/** Says before the first write which folders cannot be written. */
function notWritable(root, rels) {
  const seen = new Set();
  for (const rel of rels) {
    let dir = path.dirname(path.join(root, rel));
    while (!fs.existsSync(dir)) dir = path.dirname(dir);
    seen.add(dir);
  }
  return [...seen].filter((dir) => { try { fs.accessSync(dir, fs.constants.W_OK | fs.constants.X_OK); return false; } catch { return true; } });
}

// ---- the origin note

const ORIGIN = /AK-Core \(commit ([0-9a-f]{40}), version ([^,()\r\n]+), copied on (\d{4}-\d{2}-\d{2})\)/g;
const openLine = (commit, rels) => `Open from the update (base ${commit}): ${rels.map((r) => `\`${r}\``).join(', ')}.`;
const edited = (what) => new Stop(`${NOTE} ${what}. Without it the script cannot know what the project started from. Bring the line back from the Git history of the project, then run again.`);

function readNote(text) {
  const found = [...text.matchAll(ORIGIN)];
  if (found.length !== 1) throw edited('does not hold the one line "AK-Core (commit ..., version ..., copied on ...)" as the copy tool wrote it');
  const [, commit, version, date] = found[0];
  const open = new Map();
  for (const line of text.split(/\r?\n/).filter((l) => l.startsWith('Open from the update'))) {
    const base = line.match(/\(base ([0-9a-f]{40})\)/)?.[1];
    const rels = [...line.matchAll(/`([^`]+)`/g)].map((m) => m[1]);
    if (!base || !rels.length || line !== openLine(base, rels)) throw edited('has an edited line "Open from the update"');
    for (const rel of rels) open.set(rel, base);
  }
  return { text, commit, version, date, open };
}

/** The text of the note with another origin and another list of open files. The rest stays as the team wrote it. */
function noteText(note, commit, version, open) {
  const text = note.text.replace(/(?:\r?\n)+Open from the update[^\r\n]*/g, '').replace(ORIGIN, () => `AK-Core (commit ${commit}, version ${version}, copied on ${note.date})`);
  if (!open.size) return text;
  const bases = [...new Set(open.values())];
  const lines = bases.map((b) => openLine(b, [...open].filter(([, c]) => c === b).map(([r]) => r).sort()));
  const end = text.slice(text.search(ORIGIN)).search(/\r?\n|$/) + text.search(ORIGIN);
  return `${text.slice(0, end)}\n\n${lines.join('\n')}${text.slice(end)}`;
}

// ---- the versions of AK-Core

const RELEASE = /^ak-(core|default)-v\d+\.\d+\.\d+$/;
const isRelease = (commit) => git(SOURCE, 'tag', '--points-at', commit).out.split('\n').some((tag) => RELEASE.test(tag));

/** Stops unless a commit of the note can be true: in our history, a release (or this checkout), with that version. */
function checkOrigin(commit, head, version) {
  const known = git(SOURCE, 'cat-file', '-e', `${commit}^{commit}`).status === 0;
  if (!known || git(SOURCE, 'merge-base', '--is-ancestor', commit, 'HEAD').status !== 0) {
    throw new Stop(`The project was copied from AK-Core commit ${commit}, which is not in the history of this checkout. Fetch the whole history and check out the newer release, then run again.`);
  }
  if (commit !== head && !isRelease(commit)) throw new Stop(`${NOTE} names AK-Core commit ${commit}, which has no release tag here. If the tags are missing in this checkout, fetch them. If the line was edited, bring it back from the Git history of the project.`);
  if (version === undefined) return;
  const file = git(SOURCE, 'show', `${commit}:VERSION`);
  const real = file.status === 0 ? file.out.trim() : 'not numbered';
  if (version !== real) throw edited(`names version ${show(version)}, but AK-Core had version ${show(real)} at commit ${commit}, so the line was edited`);
}

function checkedPlan(targets) {
  for (const rel of targets.keys()) {
    if (/[\0-\x1f\\`]/.test(rel) || path.posix.isAbsolute(rel) || rel.split('/').some((p) => ['', '.', '..', '.git'].includes(fold(p)))) throw new Stop(`AK-Core names a path that must not be written: ${show(rel)}`);
  }
  return targets;
}

/** The copy as AK-Core made it at an older commit, worked out by the copy tool of that commit. */
async function planAt(commit, date) {
  const temp = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'ak-update-')));
  try {
    for (const args of [['clone', '-q', '--shared', '--no-checkout', SOURCE, temp], ['-C', temp, 'checkout', '-q', '--detach', commit]]) {
      const r = git(SOURCE, ...args);
      if (r.status !== 0) throw new Stop(`Cannot read AK-Core at ${commit}: ${r.err}`);
    }
    const tool = path.join(temp, 'tooling/copy/manifest.mjs');
    if (!fs.existsSync(tool)) throw new Stop(`AK-Core had no copy tool at commit ${commit}.`);
    const old = await import(pathToFileURL(tool).href);
    return checkedPlan(old.planCopy(temp, path.join(temp, 'tooling/copy/manifest.json'), date).targets);
  } finally { fs.rmSync(temp, { recursive: true, force: true }); }
}

/** Puts together three versions of a JSON value. What both sides changed keeps the value of the project and is named. */
export function mergeJson(was, ours, theirs, clashes, at = '') {
  const same = isDeepStrictEqual;
  if (same(theirs, was)) return ours;
  if (same(ours, was) || same(ours, theirs)) return theirs;
  const all = (test) => test(ours) && test(theirs) && (was === undefined || test(was));
  if (all((v) => v !== null && typeof v === 'object' && !Array.isArray(v))) {
    const get = (o, k) => (o && Object.hasOwn(o, k) ? o[k] : undefined);
    const keys = new Set([...Object.keys(theirs), ...Object.keys(ours)]);
    return Object.fromEntries([...keys].map((k) => [k, mergeJson(get(was, k), get(ours, k), get(theirs, k), clashes, at ? `${at}.${k}` : k)]).filter(([, v]) => v !== undefined));
  }
  if (all(Array.isArray)) {
    const has = (list, e) => list.some((x) => same(x, e));
    const before = was ?? [];
    // An entry with parts of its own that both sides changed cannot be told from one that both removed.
    if (!before.some((e) => typeof e === 'object' && !has(ours, e) && !has(theirs, e))) {
      return [...theirs.filter((e) => !has(before, e) || has(ours, e)), ...ours.filter((e) => !has(before, e) && !has(theirs, e))];
    }
  }
  clashes.push(at || 'the whole file');
  return theirs;
}

function mergeSettings(was, ours, theirs) {
  const parse = (file) => (file ? JSON.parse(file.data.toString('utf8')) : undefined);
  let mine;
  try { mine = parse(theirs); } catch { return { clashes: ['the file is not valid JSON, so nothing can be joined'], rules: [] }; }
  const clashes = [];
  let merged = mergeJson(parse(was), parse(ours), mine, clashes);
  // A rule that forbids or asks never goes away in silence: it stays in the project, and the report names it.
  const rules = [];
  for (const name of ['deny', 'ask']) {
    const [before, after] = [mine, merged].map((s) => (Array.isArray(s?.permissions?.[name]) ? s.permissions[name] : []));
    const lost = before.filter((e) => !after.includes(e));
    if (!lost.length) continue;
    rules.push(...lost.map((e) => `${name}: ${e}`));
    merged = { ...merged, permissions: { ...merged.permissions, [name]: [...before, ...after.filter((e) => !before.includes(e))] } };
  }
  return { clashes, rules, file: isDeepStrictEqual(merged, mine) ? undefined : { data: Buffer.from(`${JSON.stringify(merged, null, 2)}\n`), executable: theirs.executable } };
}

/** The rules of the guard of the copy, and those that the project has added to its own guard. */
function protectedBy(...files) {
  const rules = files.filter((f) => f?.data).flatMap((f) => f.data.toString('utf8').split(/\r?\n/)).filter((l) => l.trim() && !l.startsWith('#'));
  if (!rules.length) throw new Stop(`${GUARD} is not part of the copy, so the script cannot know which files are protected.`);
  const tests = rules.map((rule) => {
    try { if (!rule.includes('[:')) return new RegExp(rule); } catch { /* the same answer */ }
    throw new Stop(`${GUARD} has a rule that the script cannot read: ${show(rule)}`);
  });
  // The guard lets the examples of dot-env files through as well.
  return (rel) => !/(^|\/)\.env(\.[\w-]+)*\.example$/.test(rel) && tests.some((t) => t.test(rel));
}

// ---- what to do with each file

/** Reads everything and decides; writes nothing. `restore` and `settled` are the files that a person has named. */
export async function inspect(folder, { restore = [], settled = [] } = {}) {
  let root;
  try { root = fs.realpathSync(folder); } catch { throw new Stop(`There is no folder ${show(folder)}.`); }
  if (!fs.statSync(root).isDirectory()) throw new Stop(`${show(folder)} is not a folder.`);
  let temp;
  try { temp = fs.realpathSync(os.tmpdir()); } catch { throw new Stop(`There is no folder for temporary files at ${show(os.tmpdir())}. Set TMPDIR to one outside the project.`); }
  if (`${temp}${path.sep}`.startsWith(`${root}${path.sep}`)) throw new Stop(`The folder for temporary files, ${show(temp)}, is inside the project. Set TMPDIR to one outside of it.`);
  const dirs = new Map();
  const noteFile = lookup(root, NOTE, dirs);
  if (noteFile.kind !== 'file') throw new Stop(`${NOTE} is missing in the project${noteFile.why ? ` (${noteFile.why})` : ''}. It says which AK-Core the project was copied from. Give the folder of a project that was made with the copy tool, or bring the note back from its Git history.`);
  const note = readNote(noteFile.data.toString('utf8'));

  const dirty = git(SOURCE, 'status', '--porcelain');
  if (dirty.status !== 0 || dirty.out) throw new Stop(`This checkout of AK-Core has changes that are not committed, or is no Git checkout: ${show(SOURCE)}. Use a clean checkout of the release. ${dirty.err}`.trim());
  const head = git(SOURCE, 'rev-parse', 'HEAD').out.trim();
  checkOrigin(note.commit, head, note.version);
  for (const commit of note.open.values()) checkOrigin(commit, head);
  const next = checkedPlan(planCopy(SOURCE, path.join(SOURCE, 'tooling/copy/manifest.json'), note.date).targets);
  const plans = new Map([[head, next]]);
  for (const commit of new Set([note.commit, ...note.open.values()])) if (!plans.has(commit)) plans.set(commit, await planAt(commit, note.date));
  const main = plans.get(note.commit);
  for (const [rel, commit] of note.open) if (!next.has(rel) && !main.has(rel) && !plans.get(commit).has(rel)) throw edited(`names ${show(rel)} as open, which never came from AK-Core`);
  const version = readNote(next.get(NOTE).data.toString('utf8')).version;

  const index = git(root, 'ls-files', '-z');
  const tracked = new Set(index.out.split('\0'));
  const project = { root, note, inGit: tracked.has(NOTE), gitError: index.err };
  project.modes = !project.inGit || git(root, 'config', '--type=bool', 'core.fileMode').out.trim() !== 'false';
  const same = (a, b) => Boolean(a && b) && idOf(a, project.modes) === idOf(b, project.modes);
  const isProtected = protectedBy(next.get(GUARD), lookup(root, GUARD, dirs));
  if (isProtected(NOTE)) throw new Stop(`A rule in ${GUARD} of the project protects ${NOTE}, and an update has to write it. A person takes that rule out for the update and puts it back afterwards.`);

  const r = { project, head, release: isRelease(head), version, next, rules: [], update: [], add: [], same: 0, kept: [], conflicts: [], missing: [], removed: [], block: [], open: new Map() };
  const paths = new Set([...main.keys(), ...next.keys(), ...note.open.keys()]);
  paths.delete(NOTE);
  const wanted = new Set(restore);
  const closed = new Set(settled);

  for (const rel of [...paths].sort()) {
    const now = lookup(root, rel, dirs);
    const base = note.open.get(rel) ?? note.commit;
    const was = plans.get(base).get(rel);
    const ours = next.get(rel);
    const guarded = isProtected(rel);
    const stays = () => r.open.set(rel, base);
    const conflict = (why, extra = {}) => {
      if (closed.delete(rel)) { r.kept.push(rel); return; }
      r.conflicts.push({ rel, why, was, ours, now, ...extra });
      stays();
    };
    const put = (list, file = ours, reopen = true) => {
      if (!guarded) { list.push([rel, file, idOf(now, project.modes)]); return; }
      r.block.push({ rel, file, old: now, joined: file !== ours, now: idOf(now, project.modes), then: idOf(file, project.modes) });
      if (reopen) stays();
    };

    if (now.kind === 'none') {
      if (!ours) continue;
      // Without this a file that a sparse checkout hides would be taken for one that the project does not have.
      if (tracked.has(rel) && (wanted.delete(rel) || !same(was, ours))) conflict('Git holds a file of yours here that is not on disk (a sparse checkout, or a removal that is not committed), so it cannot be compared');
      else if (!was) put(r.add);
      else if (wanted.delete(rel)) put(r.add, ours, false);
      else r.missing.push({ rel, was });
      continue;
    }
    const untouched = now.kind === 'file' && [was, main.get(rel)].some((v) => same(now, v));
    if (now.kind === 'file' && same(now, ours)) {
      r.same++;
      // Brought back by a run that stopped before the note was written: the same command must be able to finish.
      if (wanted.has(rel) && project.inGit && git(root, 'cat-file', '-e', `HEAD:./${rel}`).status !== 0) wanted.delete(rel);
    }
    else if (!ours) {
      if (now.kind !== 'file' || closed.delete(rel)) continue;
      r.removed.push({ rel, untouched });
      stays();
    } else if (untouched) put(r.update);
    else if (was && same(was, ours)) r.kept.push(rel);
    else if (now.kind === 'blocked') conflict(was ? `${now.why}, and AK-Core has a new version` : `AK-Core brings a new file, but ${now.why}`);
    else if (rel === SETTINGS) {
      const { clashes, rules, file } = mergeSettings(was, ours, now);
      r.rules = rules;
      if (file) put(r.update, file);
      if (clashes.length) {
        if (file && closed.has(rel)) throw new Stop(`${rel}: run the owner block first, then name the file with --settled.`);
        conflict(`you and AK-Core changed the same entries; yours stay: ${clashes.map(show).join(', ')}`);
      } else if (!file) r.kept.push(rel);
    } else if (was && /(^|\/)(SHA256SUMS|sync-state\.json)$/.test(rel)) conflict('a script makes this list from other files: do not join it by hand, run that script again after the update');
    else if (was) conflict(was.data.equals(ours.data) || now.data.equals(was.data) ? 'you and AK-Core both changed it, one of you whether it can be run as a program' : 'you and AK-Core both changed it');
    else conflict('AK-Core brings a new file, but another file of yours stands there');
  }
  if (wanted.size) throw new Stop(`--restore: not a file of AK-Core that the project has removed: ${[...wanted].map(show).join(', ')}`);
  if (closed.size) throw new Stop(`--settled: not in conflict, and not a file that AK-Core has removed: ${[...closed].map(show).join(', ')}`);

  // The settings of the new copy say which skills show only their name. Without them every skill shows in full.
  const quiet = Object.keys(JSON.parse(next.get(SETTINGS)?.data.toString('utf8') ?? '{}').skillOverrides ?? {});
  let mine = {};
  const settings = lookup(root, SETTINGS, dirs);
  try { mine = JSON.parse(settings.data.toString('utf8')).skillOverrides ?? {}; } catch { /* no settings: none is quiet */ }
  r.loud = r.open.has(SETTINGS) && quiet.some((k) => !Object.hasOwn(mine, k));
  r.skills = [...next.keys()].filter((k) => /^\.claude\/skills\/[^/]+\/SKILL\.md$/.test(k)).length;

  const own = listFiles(project).filter((rel) => !paths.has(rel) && rel !== NOTE);
  r.own = own.length;
  findMoved(root, r.missing, own.filter((rel) => !isProtected(rel)));
  r.bullmq = [...new Set([...own, ...paths])].filter((rel) => path.posix.basename(rel) === 'package.json').filter((rel) => hasBullmq5(lookup(root, rel, dirs)));

  const text = noteText(note, head, version, r.open);
  r.noteWrite = text === note.text ? undefined : [NOTE, { data: Buffer.from(text), executable: noteFile.executable }, idOf(noteFile, project.modes)];
  r.writes = [...r.update, ...r.add, ...(r.noteWrite ? [r.noteWrite] : [])];
  // Everything that the update has to do with, each with "a file stands there now". The owner block writes as well.
  const involved = [
    ...r.writes.map(([rel, , now]) => [rel, now !== null]), ...r.block.map((b) => [b.rel, b.now !== null]),
    ...r.conflicts.map((c) => [c.rel, c.now.kind === 'file']), ...r.removed.map((m) => [m.rel, true]),
  ];
  const changed = project.inGit ? notCommitted(root) : [];
  // With nothing to write and no owner block, there is nothing to refuse.
  const needed = project.inGit && (r.writes.length || r.block.length);
  r.hidden = needed ? hiddenWork(root, involved) : [];
  r.uncommitted = needed ? [...new Set([...inTheWay(root, involved, changed, tracked), ...r.hidden])].sort() : [];
  r.ignored = r.uncommitted.filter((rel) => !tracked.has(rel) && !changed.includes(rel));
  r.merging = project.inGit && git(root, 'rev-parse', '-q', '--verify', 'MERGE_HEAD').status === 0;

  // Not named as other work: what an earlier run or the owner block has written, as far as that can be proven.
  const held = changed.some((rel) => rel === NOTE || rel === SETTINGS) ? committed(root) : {};
  const written = new Set();
  // The note that an update wrote names this checkout and differs in nothing else than what an update writes.
  const rest = (n) => noteText(n, '', '', new Map());
  if (note.commit === head && held.note && rest(note) === rest(held.note)) written.add(NOTE);
  if (changed.includes(SETTINGS) && await isJoin(root, held, next.get(SETTINGS), { head, date: note.date, plans, same })) written.add(SETTINGS);
  const others = changed.filter((rel) => {
    if (r.uncommitted.includes(rel) || written.has(rel)) return false;
    const ours = next.get(rel);
    const now = ours && lookup(root, rel, dirs);
    return !(now && now.kind === 'file' && same(now, ours));
  }).sort();
  r.leftover = others.filter((rel) => !tracked.has(rel) && /^\.ak-update-\d+-\d+$/.test(path.posix.basename(rel)));
  r.aside = others.filter((rel) => !r.leftover.includes(rel));
  r.notWritable = notWritable(root, r.writes.map(([rel]) => rel));
  return r;
}

function listFiles({ root, inGit }) {
  if (inGit) return [...new Set(git(root, 'ls-files', '-z', '--cached', '--others', '--exclude-standard').out.split('\0').filter(Boolean))].filter((rel) => fs.lstatSync(path.join(root, rel), { throwIfNoEntry: false }));
  const found = [];
  const walk = (dir) => {
    for (const e of fs.readdirSync(path.join(root, dir), { withFileTypes: true })) {
      if (['.git', 'node_modules'].includes(e.name)) continue;
      const rel = path.posix.join(dir, e.name);
      if (e.isDirectory()) walk(rel); else found.push(rel);
    }
  };
  walk('');
  return found;
}

/** Looks for a removed file under another name: the same bytes in a file that is not from AK-Core. */
function findMoved(root, missing, own) {
  const bySize = new Map();
  for (const m of missing) if (m.was.data.length) bySize.set(m.was.data.length, [...(bySize.get(m.was.data.length) ?? []), m]);
  for (const rel of bySize.size ? own : []) {
    const found = fs.lstatSync(path.join(root, rel), { throwIfNoEntry: false });
    if (!found?.isFile() || !bySize.has(found.size)) continue;
    const now = lookup(root, rel);
    for (const m of bySize.get(found.size)) if (now.kind === 'file' && now.data.equals(m.was.data)) m.movedTo ??= rel;
  }
}

function hasBullmq5(file) {
  if (file.kind !== 'file') return false;
  try {
    const { dependencies, devDependencies } = JSON.parse(file.data.toString('utf8'));
    return [dependencies, devDependencies].some((d) => /^[~^>=v\s]*5(\.|$)/.test(d?.bullmq ?? ''));
  } catch { return false; }
}

/** The paths of the project that differ from its last commit, staged or not, new ones included, ignored ones not. */
function notCommitted(root) {
  const prefix = git(root, 'rev-parse', '--show-prefix').out.replace(/\n$/, '');
  const r = git(root, 'status', '--porcelain=v1', '-z', '--untracked-files=all', '--no-renames', '--', '.');
  if (r.status !== 0) throw new Stop(`Git cannot say what is not committed in the project: ${r.err}`);
  return [...new Set(r.out.split('\0').filter(Boolean).map((l) => l.slice(3 + prefix.length).replace(/\/$/, '')))];
}

/** What is not committed at, above or below a path of the update, and what stands there that Git ignores. */
function inTheWay(root, involved, changed, tracked) {
  const found = new Set();
  for (const [rel, onDisk] of involved) {
    if (onDisk && !tracked.has(rel)) found.add(rel);
    const b = fold(rel);
    const near = changed.filter((c) => { const a = fold(c); return a === b || a.startsWith(`${b}/`) || b.startsWith(`${a}/`); });
    for (const c of near) found.add(c);
    const other = near.length ? undefined : notHeld(root, rel, tracked);
    if (other) found.add(other);
  }
  return [...found];
}

/** A link, a file or a folder with files that stands at or above the path, and of which Git holds nothing. */
function notHeld(root, rel, tracked) {
  const parts = rel.split('/');
  let at = '';
  try {
    for (const [i, part] of parts.entries()) {
      const names = fs.readdirSync(path.join(root, at));
      const name = names.includes(part) ? part : names.find((n) => fold(n) === fold(part));
      if (name === undefined) return undefined;
      at = path.posix.join(at, name);
      const full = path.join(root, at);
      const found = fs.lstatSync(full);
      // A folder that stands in the index itself is a submodule, and Git holds it.
      if (found.isDirectory() && i < parts.length - 1) { if (tracked.has(at)) return undefined; continue; }
      if (tracked.has(at) || [...tracked].some((t) => t.startsWith(`${at}/`))) return undefined;
      // An empty folder cannot be committed, and there is nothing in it to lose.
      return !found.isDirectory() || fs.readdirSync(full, { recursive: true, withFileTypes: true }).some((e) => !e.isDirectory()) ? at : undefined;
    }
  } catch { return undefined; /* what cannot be read is named as a conflict */ }
  return undefined;
}

/** Files of the update that Git was told not to look at, and that differ from the last commit. */
function hiddenWork(root, involved) {
  // `ls-files -v` marks "assume unchanged" with a small letter, and "skip worktree" with S.
  const marked = new Set(git(root, 'ls-files', '-v', '-z').out.split('\0').filter((l) => /^[a-zS] /.test(l)).map((l) => l.slice(2)));
  return involved.filter(([rel, onDisk]) => onDisk && marked.has(rel)
    && git(root, 'hash-object', '--', rel).out !== git(root, 'rev-parse', `HEAD:./${rel}`).out).map(([rel]) => rel);
}

/** The note and the settings as the last commit of the project holds them, as far as they can be read. */
function committed(root) {
  const show = (rel) => { const r = git(root, 'show', `HEAD:./${rel}`); return r.status === 0 ? r.out : undefined; };
  let note;
  try { note = readNote(show(NOTE) ?? ''); } catch { /* an edited note proves nothing */ }
  return { note, settings: show(SETTINGS) };
}

/** True when the settings on disk are exactly the committed ones joined with the new ones, as the owner block writes them. */
async function isJoin(root, held, ours, { head, date, plans, same }) {
  const base = held.note && (held.note.open.get(SETTINGS) ?? held.note.commit);
  if (!ours || held.settings === undefined || !base || base === head) return false;
  try {
    // The code of that commit runs, so it has to pass the same test as the commit of the note.
    checkOrigin(base, head);
    if (!plans.has(base)) plans.set(base, await planAt(base, date));
    const now = lookup(root, SETTINGS);
    const theirs = { data: Buffer.from(held.settings), executable: now.executable };
    return now.kind === 'file' && same(now, mergeSettings(plans.get(base).get(SETTINGS), ours, theirs).file);
  } catch (e) {
    if (e instanceof Stop || e instanceof SyntaxError) return false;
    throw e;
  }
}

// ---- the owner block

/** The one command block that a person runs for the protected files. All data in it is JSON in plain ASCII. */
export function ownerBlock(r, restore) {
  const files = r.block.map(({ rel, now, then }) => ({ path: rel, now, then }));
  const data = { project: r.project.root, commit: r.head, restore: restore.filter((rel) => files.some((f) => f.path === rel)), files };
  return [
    "node --input-type=module - <<'AK_OWNER_BLOCK'",
    `const { runOwnerBlock } = await import(${JSON.stringify(pathToFileURL(fileURLToPath(import.meta.url)).href)});`,
    `process.exitCode = await runOwnerBlock(${ascii(JSON.stringify(data, null, 1))});`,
    'AK_OWNER_BLOCK',
  ].join('\n');
}

/** Runs only from the block. Every file must be as it was when the block was made, or already done. */
export async function runOwnerBlock({ project: folder, commit, restore, files }) {
  const fail = (message) => { console.error(`Nothing was written. ${message}`); return 2; };
  try {
    const head = git(SOURCE, 'rev-parse', 'HEAD').out.trim();
    if (head !== commit) return fail(`AK-Core stands at another commit than when this block was made. Run update-copy.mjs again and take the new block.`);
    const seen = files.map((f) => ({ ...f, at: lookup(folder, f.path) }));
    const modes = git(folder, 'config', '--type=bool', 'core.fileMode').out.trim() !== 'false';
    const changed = seen.filter((f) => f.at.kind === 'blocked' || ![f.now, f.then].includes(idOf(f.at, modes)));
    if (changed.length) return fail(`Changed since this block was made: ${changed.map((f) => show(f.path)).join(', ')}. Run update-copy.mjs again and take the new block.`);
    const left = seen.filter((f) => idOf(f.at, modes) !== f.then);
    if (!left.length) { console.log('Already done: every protected file is as the block wants it. Nothing was written.'); return 0; }

    const r = await inspect(folder, { restore: restore.filter((rel) => left.some((f) => f.path === rel)) });
    const writes = left.map((f) => {
      const planned = r.block.find((b) => b.rel === f.path);
      return planned?.then === f.then && planned.now === f.now ? [f.path, planned.file, f.now] : undefined;
    });
    if (writes.includes(undefined)) return fail('The plan for these files is no longer the same. Run update-copy.mjs again and take the new block.');
    // The settings name the hooks, so they come after them.
    writes.sort(([a], [b]) => (a === SETTINGS) - (b === SETTINGS));
    const locked = notWritable(folder, [...writes.map(([rel]) => rel), NOTE, `${BACKUPS}/x`]);
    if (locked.length) return fail(`No right to write in ${locked.map(show).join(', ')}.`);

    const old = [...left.filter((f) => f.at.kind === 'file'), { path: NOTE, at: lookup(folder, NOTE) }];
    const probe = lookup(folder, `${BACKUPS}/before-update`);
    if (probe.kind === 'blocked') return fail(`No place for the backup: ${probe.why}.`);
    fs.mkdirSync(path.join(folder, BACKUPS), { recursive: true });
    const backup = fs.mkdtempSync(path.join(folder, BACKUPS, 'before-update-'));
    for (const f of old) {
      const to = path.join(backup, f.path);
      fs.mkdirSync(path.dirname(to), { recursive: true });
      fs.writeFileSync(to, f.at.data, { flag: 'wx', mode: f.at.mode });
    }
    console.log(`Backup of ${old.length} file(s): ${show(backup)}`);
    const done = writeAll(r.project, writes);
    for (const rel of done.written) console.log(`written: ${show(rel)}`);
    if (done.error) {
      for (const rel of done.left) console.error(`NOT written: ${show(rel)}`);
      console.error(`Stopped at ${done.error}. Remove the cause and run the same block again; it does the rest.`);
      return 1;
    }
    // These files are no longer open. A file with a conflict stays in the list of the note.
    const note = lookup(folder, NOTE);
    const from = readNote(note.data.toString('utf8'));
    const open = new Map([...from.open].filter(([rel]) => !files.some((f) => f.path === rel) || r.conflicts.some((c) => c.rel === rel)));
    const text = noteText(from, from.commit, from.version, open);
    if (text !== from.text) {
      const last = writeAll(r.project, [[NOTE, { data: Buffer.from(text), executable: note.executable }, idOf(note, modes)]]);
      if (last.error) { console.error(`The files are written, but not the note: ${last.error}. update-copy.mjs --apply corrects it.`); return 1; }
      console.log(`written: ${NOTE} (these files are off its list of open files)`);
    }
    console.log(`Done: ${done.written.length} protected file(s) written. Look at them with \`git diff\`, then commit.`);
    return 0;
  } catch (e) {
    if (e instanceof Stop) return fail(e.message);
    throw e;
  }
}
