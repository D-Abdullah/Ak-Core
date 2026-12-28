// Reads manifest.json and works out, in memory, every file of a project copy: where it comes from, where it goes and
// what its content is. It reads only files that Git tracks, writes nothing, and stops on the first kind of fault it
// finds: a tracked file that no rule or two rules name, a rule that matches nothing, two sources for one target, and
// a text change that no longer applies.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { isSourceOnly, PROTECTED, SOURCE, STATE, stateText, TARGETS } from '../skills/sync.mjs';

/** A fault of the manifest or of the source tree; its message is for the person at the command line. */
export class CopyError extends Error {}

/** Git without the variables of a hook, which would point it at another repository. */
export const git = (dir, ...args) => execFileSync('git', ['-C', dir, ...args], {
  env: Object.fromEntries(Object.entries(process.env).filter(([k]) => !k.startsWith('GIT_'))),
  encoding: 'utf8', maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'pipe'],
});

/** A path pattern: `*` stays in one folder, `**` crosses folders, a final `/` means all that is below. */
export function glob(pattern) {
  const body = (pattern.endsWith('/') ? `${pattern}**` : pattern)
    .split(/(\*\*\/|\*\*|\*)/)
    .map((p) => ({ '**/': '(?:.*/)?', '**': '.*', '*': '[^/]*' })[p] ?? p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
    .join('');
  return new RegExp(`^${body}$`);
}

/** A test of one path against a list of patterns. */
export const matcher = (patterns = []) => {
  const list = patterns.map(glob);
  return (rel) => list.some((re) => re.test(rel));
};

const isText = (buffer) => !buffer.includes(0);

/** The tracked files of a repository as { path, mode }. A link or a submodule cannot be copied and stops the tool. */
export function trackedFiles(source) {
  return git(source, 'ls-files', '-s', '-z').split('\0').filter(Boolean).map((line) => {
    const [meta, file] = line.split('\t');
    const [mode] = meta.split(' ');
    if (mode !== '100644' && mode !== '100755') throw new CopyError(`not a regular file: ${file} (mode ${mode})`);
    return { path: file, mode };
  });
}

const readJson = (file) => {
  try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch (e) { throw new CopyError(`cannot read ${file}: ${e.message}`); }
};

/**
 * Gives every tracked file exactly one fate. Returns the files of the copy as a Map from target path to
 * { source, data, executable, from }, where `from` is "tree", "edition" or "copy".
 */
function place(source, manifest, tracked) {
  const problems = [];
  const editionDir = manifest.edition ? `${manifest.edition.replace(/\/$/, '')}/` : null;
  const editionMap = editionDir && tracked.some((f) => f.path === `${editionDir}map.json`)
    ? readJson(path.join(source, editionDir, 'map.json')).files : [];
  const edition = new Map(editionMap.map((e) => [`${editionDir}files/${e.source}`, e]));
  for (const file of edition.keys()) if (!tracked.some((f) => f.path === file)) problems.push(`the edition names a file that Git does not track: ${file}`);

  const rules = [
    ...(manifest.copy ?? []).map((r) => ({ ...r, kind: 'copy', name: r.from, patterns: [r.from], skip: matcher(r.except) })),
    ...(manifest.leave ?? []).map((r) => ({ ...r, kind: 'leave', name: r.paths.join(', '), patterns: r.paths, skip: matcher(r.except) })),
  ].map((r) => ({ ...r, hit: matcher(r.patterns), used: 0 }));

  const targets = new Map();
  const add = (target, entry, rule) => {
    const there = targets.get(target);
    if (there) {
      // A README of the skeleton takes the place of the README of the folder tree.
      const over = there.from === 'tree' && rule?.readmeOverTree && path.posix.basename(target) === 'README.md';
      if (!over) return problems.push(`two files for ${target}: ${there.source} and ${entry.source}`);
    }
    targets.set(target, entry);
  };

  // The tree goes first, so that a README of the skeleton can take its place.
  const tree = manifest.tree ? `${manifest.tree.replace(/\/$/, '')}/` : null;
  const ordered = [...tracked].sort((a, b) => Number(!a.path.startsWith(tree)) - Number(!b.path.startsWith(tree)));
  for (const { path: file, mode } of ordered) {
    const claims = [];
    if (tree && file.startsWith(tree)) claims.push({ kind: 'tree' });
    if (edition.has(file)) claims.push({ kind: 'edition' });
    for (const rule of rules) if (rule.hit(file) && !rule.skip(file)) claims.push(rule);
    if (!claims.length) { problems.push(`no rule names ${file}: copy it, or leave it out with a reason, in manifest.json`); continue; }
    if (claims.length > 1) { problems.push(`two rules name ${file}: ${claims.map((c) => c.name ?? c.kind).join(' | ')}`); continue; }
    const [claim] = claims;
    if (claim.used !== undefined) claim.used++;
    if (claim.kind === 'leave') continue;
    const entry = { source: file, data: fs.readFileSync(path.join(source, file)), executable: mode === '100755', from: claim.kind };
    if (claim.kind === 'tree') add(file.slice(tree.length), entry);
    else if (claim.kind === 'edition') {
      const { target, executable } = edition.get(file);
      add(target, { ...entry, executable: Boolean(executable) });
    } else {
      const to = claim.to ?? claim.from;
      // A folder rule keeps the path below the folder; a file rule names the target itself.
      add(claim.from.endsWith('/') ? `${to}${file.slice(claim.from.length)}` : to, entry, claim);
    }
  }
  for (const rule of rules) if (!rule.used && !rule.optional) problems.push(`the rule "${rule.name}" matches no file: remove it or correct it`);
  if (problems.length) throw new CopyError(problems.join('\n'));
  return targets;
}

/** Changes the text of targets as the manifest says. A change that finds nothing is a fault: the source has moved on. */
function edit(targets, manifest) {
  const problems = [];
  for (const rule of manifest.edits ?? []) {
    const [hit, skip] = [matcher([].concat(rule.in)), matcher(rule.except)];
    const find = rule.pattern ? new RegExp(rule.pattern, 'g') : rule.find;
    let applied = 0;
    for (const [target, file] of targets) {
      if (!hit(target) || skip(target) || !isText(file.data)) continue;
      const text = file.data.toString('utf8');
      const next = typeof find === 'string' ? text.split(find).join(rule.with) : text.replace(find, rule.with);
      if (next === text) continue;
      applied++;
      file.data = Buffer.from(next);
    }
    if (!applied && !rule.optional) problems.push(`the change of "${rule.in}" found nothing: ${rule.pattern ?? rule.find}`);
  }
  for (const rule of manifest.json ?? []) {
    const file = targets.get(rule.in);
    if (!file) { problems.push(`no file to change: ${rule.in}`); continue; }
    const value = JSON.parse(file.data.toString('utf8'));
    for (const keys of rule.remove) {
      const holder = keys.slice(0, -1).reduce((o, k) => o?.[k], value);
      if (holder && keys.at(-1) in holder) delete holder[keys.at(-1)];
      else problems.push(`nothing to remove in ${rule.in}: ${keys.join(' > ')}`);
    }
    file.data = Buffer.from(`${JSON.stringify(value, null, 2)}\n`);
  }
  if (problems.length) throw new CopyError(problems.join('\n'));
}

/** Writes a short note below the first heading of the history documents, which are not rewritten. */
function note(targets, manifest) {
  if (!manifest.originNote) return;
  for (const target of manifest.originNote.files) {
    const file = targets.get(target);
    if (!file) throw new CopyError(`no file for the origin note: ${target}`);
    const [first, ...rest] = file.data.toString('utf8').split('\n');
    file.data = Buffer.from([first, '', `> ${manifest.originNote.text}`, ...rest].join('\n'));
  }
}

/** Turns a link to a file that stays in AK-Core into its plain text, in the documents that the manifest names. */
function unlink(targets, manifest) {
  if (!manifest.unlink) return;
  const hit = matcher(manifest.unlink);
  const folders = new Set([...targets.keys()].flatMap((t) => t.split('/').slice(0, -1).map((_, i, p) => p.slice(0, i + 1).join('/'))));
  for (const [target, file] of targets) {
    if (!hit(target) || !target.endsWith('.md')) continue;
    const text = file.data.toString('utf8');
    const next = text.replace(/(?<!!)\[([^\]]*)\]\(([^)\s]+)\)/g, (whole, label, href) => {
      const [to] = href.split('#');
      if (!to || /^[a-z][a-z0-9+.-]*:/i.test(to)) return whole;
      const full = path.posix.normalize(path.posix.join(path.posix.dirname(target), to)).replace(/\/$/, '');
      return targets.has(full) || folders.has(full) ? whole : label;
    });
    if (next !== text) file.data = Buffer.from(next);
  }
}

/** The list of files that may hold Arabic, with the paths of the copy, from the list of AK-Core. */
function languageList(source, targets, manifest) {
  const rule = manifest.languageAllow;
  if (!rule) return;
  const list = readJson(path.join(source, rule.from));
  const moves = (manifest.copy ?? []).map((r) => [r.from, r.to ?? r.from]).sort((a, b) => b[0].length - a[0].length);
  const move = (pattern) => {
    const found = moves.find(([from]) => (from.endsWith('/') ? pattern.startsWith(from) : pattern === from));
    return found ? found[1] + pattern.slice(found[0].length) : pattern;
  };
  const allowed = list.allowed.map((e) => ({ ...e, path: move(e.path) }))
    .filter((e) => [...targets.keys()].some((t) => glob(e.path).test(t)));
  allowed.push(...(rule.add ?? []));
  const data = Buffer.from(`${JSON.stringify({ about: rule.about, allowed }, null, 2)}\n`);
  targets.set(rule.to, { source: rule.from, data, executable: false, from: 'generated' });
}

/** The list that ds-checksums.sh would write for the files of the design system in the copy. */
export function checksumList(files) {
  return [...files].sort(([a], [b]) => Buffer.compare(Buffer.from(a), Buffer.from(b)))
    .map(([name, data]) => `${createHash('sha256').update(data).digest('hex')}  ${name}\n`).join('');
}

function checksums(targets, manifest) {
  if (!manifest.checksums) return;
  const folder = `${manifest.checksums}/`;
  const list = `${folder}SHA256SUMS`;
  const files = [...targets].filter(([t]) => t.startsWith(folder) && t !== list).map(([t, f]) => [t.slice(folder.length), f.data]);
  if (files.length) targets.set(list, { source: list, data: Buffer.from(checksumList(files)), executable: false, from: 'generated' });
}

/**
 * The state of sync.mjs for a copy that gets this tool: the hash of each skill file as the copy receives it, so that
 * the first run in the project tells a hand edit from what the copy wrote. It lists what sync.mjs itself would list.
 */
function skillState(targets) {
  if (!targets.has('tooling/skills/sync.mjs')) return;
  const state = {};
  for (const [target, file] of targets) {
    const folder = TARGETS.find((t) => target.startsWith(`${t}/`));
    const name = folder && target.slice(folder.length + 1);
    if (!name || PROTECTED.has(target) || isSourceOnly(name) || !targets.has(`${SOURCE}/${name}`)) continue;
    state[target] = createHash('sha256').update(file.data).digest('hex');
  }
  targets.set(STATE, { source: STATE, data: Buffer.from(stateText(state)), executable: false, from: 'generated' });
}

/** Writes commit, version and date of AK-Core into the marked places of the copy. */
function origin(targets, manifest, values) {
  for (const rule of manifest.origin ?? []) {
    const file = targets.get(rule.in);
    if (!file) throw new CopyError(`no file for the origin: ${rule.in}`);
    let text = file.data.toString('utf8');
    if (!text.includes(rule.find)) throw new CopyError(`no marked place in ${rule.in}: ${rule.find}`);
    text = text.split(rule.find).join(rule.with.replace(/\{(commit|version|date)\}/g, (_, key) => values[key]));
    file.data = Buffer.from(text);
  }
}

/** The whole copy of the source tree at `source`, ready to be written. `date` is the day in the origin note. */
export function planCopy(source, manifestFile, date = new Date().toISOString().slice(0, 10)) {
  const manifest = readJson(manifestFile);
  const targets = place(source, manifest, trackedFiles(source));
  edit(targets, manifest);
  note(targets, manifest);
  unlink(targets, manifest);
  const versionFile = path.join(source, 'VERSION');
  origin(targets, manifest, {
    commit: git(source, 'rev-parse', 'HEAD').trim(),
    version: fs.existsSync(versionFile) ? fs.readFileSync(versionFile, 'utf8').trim() : 'not numbered',
    date,
  });
  languageList(source, targets, manifest);
  checksums(targets, manifest);
  skillState(targets);
  return { manifest, targets };
}
