// The shared half of apply.mjs and undo.mjs: safe reading and writing below one home folder, the record of what was
// changed, and the edits of the settings file. It does not know the parts beyond their names, and it prints nothing.
//
// The record is kept in <home>/.config/ak-global-settings/: `state.json` says which part changed which file and how,
// `backups/` holds the bytes from before, each file named after its own SHA-256. The settings file may be among them,
// so only the owner can read the folder. When the last part is undone, the folder is removed.
import { createHash, randomBytes } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { isDeepStrictEqual } from 'node:util';
import { PARTS } from './parts.mjs';

export const REPO = path.resolve(import.meta.dirname, '../../..');
export const BACKUPS = '.config/ak-global-settings/backups';
const STORE = path.dirname(BACKUPS);
const STATE = `${STORE}/state.json`;
const LOCK = '.ak-global-settings.lock';

/** A reason to change nothing. Its text goes to the owner, so it never holds a value from a settings file. */
export class Refusal extends Error {}
const refuse = (text) => { throw new Refusal(text); };

export const sha256 = (bytes) => createHash('sha256').update(bytes).digest('hex');

/** `--part <name> [--home <folder>] [--yes]`; anything else is refused. */
export const readArguments = (args) => {
  const found = { yes: false };
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--yes') found.yes = true;
    else if ((args[i] === '--part' || args[i] === '--home') && args[i + 1] && !args[i + 1].startsWith('--')) {
      found[args[i].slice(2)] = args[++i];
    } else refuse(`"${args[i]}" is not understood. Use: --part <name> [--home <folder>] [--yes]`);
  }
  if (!Object.hasOwn(PARTS, found.part ?? '')) refuse(`Name one part with --part: ${Object.keys(PARTS).join(', ')}`);
  if (!found.home) {
    // These move the folders that the tools read, and this block would then change files that nothing uses.
    for (const name of ['CLAUDE_CONFIG_DIR', 'CODEX_HOME']) {
      if (process.env[name]) refuse(`${name} is set, so the settings are not in the usual folder. This block does not support that.`);
    }
  }
  const home = fs.realpathSync(found.home ?? os.homedir());
  if (!fs.statSync(home).isDirectory()) refuse('The home folder is not a folder.');
  return { ...found, home };
};

// Every step below the home must be a real folder: through a link, a write would land somewhere else.
const checked = (home, relative) => {
  const steps = relative.split('/');
  let at = home;
  steps.forEach((step, i) => {
    at = path.join(at, step);
    const stat = fs.lstatSync(at, { throwIfNoEntry: false });
    if (!stat) return;
    const shown = `~/${steps.slice(0, i + 1).join('/')}`;
    const last = i === steps.length - 1;
    if (stat.isSymbolicLink()) refuse(`${shown} is a link. Nothing is changed through a link.`);
    if (last ? !stat.isFile() : !stat.isDirectory()) refuse(`${shown} is not a ${last ? 'file' : 'folder'}. Nothing is changed.`);
    if (last && stat.nlink > 1) refuse(`${shown} has a second name on the disk (a hard link). Nothing is changed.`);
  });
  return at;
};

/** The bytes of a file below the home, or null when it is not there. */
export const read = (home, relative) => {
  const file = checked(home, relative);
  return fs.existsSync(file) ? fs.readFileSync(file) : null;
};

export const modeOf = (home, relative) => fs.statSync(checked(home, relative)).mode & 0o777;

// The names in a folder of the record; none when it is not there.
const names = (home, folder) => {
  const at = path.dirname(checked(home, `${folder}/x`));
  return fs.existsSync(at) ? fs.readdirSync(at) : [];
};

const same = (a, b) => (a === null || b === null ? a === b : a.equals(b));

// Replaces a file in one step, so that a crash leaves the old or the new text and never half of one.
const put = (home, relative, bytes, mode, expected) => {
  const file = checked(home, relative);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const temporary = `${file}.${randomBytes(6).toString('hex')}.tmp`;
  const fd = fs.openSync(temporary, 'wx', 0o600);
  try {
    try {
      fs.writeFileSync(fd, bytes);
      fs.fchmodSync(fd, fs.existsSync(file) ? fs.statSync(file).mode & 0o777 : mode);
      fs.fsyncSync(fd);
    } finally {
      fs.closeSync(fd);
    }
    if (expected !== undefined && !same(read(home, relative), expected)) refuse(`~/${relative} changed while this ran. Run the command again.`);
    fs.renameSync(temporary, file);
  } catch (error) {
    fs.rmSync(temporary, { force: true });
    throw error;
  }
};

/** Writes the new bytes, or removes the file when they are null, and reads the result back. */
export const change = (home, relative, bytes, expected, mode) => {
  if (bytes === null) {
    if (!same(read(home, relative), expected)) refuse(`~/${relative} changed while this ran. Run the command again.`);
    fs.rmSync(checked(home, relative), { force: true });
  } else put(home, relative, bytes, mode, expected);
  if (!same(read(home, relative), bytes)) refuse(`~/${relative} does not hold what was written.`);
};

/**
 * Opens the record: `parts` maps a part to its files, and each file to { old, mode, kind, sha | swap | add }. A part
 * without files is one whose files are as they were; only its backups may still have to go.
 */
export const openRecord = (home) => {
  const bytes = read(home, STATE);
  let state = { folders: [], parts: {} };
  if (bytes) {
    try { state = JSON.parse(bytes); } catch { state = null; }
    if (!isObject(state) || !Array.isArray(state.folders) || !isObject(state.parts) || !Object.values(state.parts).every(isObject)) {
      refuse(`~/${STATE} is damaged. Nothing is changed; the old files are in ~/${BACKUPS}.`);
    }
  } else if (names(home, BACKUPS).length) {
    refuse(`~/${STATE} is missing, but old files are kept in ~/${BACKUPS}. Nothing is changed. Bring the record back, or, when no part is applied any more, move ~/${STORE} away.`);
  }
  const { parts } = state;
  const save = () => put(home, STATE, Buffer.from(`${JSON.stringify(state, null, 2)}\n`), 0o600);
  return {
    parts,
    save,
    /** Makes the folders above a file and remembers them, so that undo can remove them. */
    folders(relative, mode = 0o755) {
      checked(home, relative);
      const steps = relative.split('/').slice(0, -1);
      steps.forEach((_, i) => {
        const folder = steps.slice(0, i + 1).join('/');
        if (fs.existsSync(path.join(home, folder))) return;
        fs.mkdirSync(path.join(home, folder), { mode });
        state.folders.push(folder);
      });
    },
    /** Keeps the old bytes and returns their name; null stands for "there was no file". */
    keep(old) {
      if (old === null) return null;
      const sha = sha256(old);
      if (!read(home, `${BACKUPS}/${sha}`)) put(home, `${BACKUPS}/${sha}`, old, 0o600);
      return sha;
    },
    old(sha) {
      if (sha === null) return null;
      const kept = read(home, `${BACKUPS}/${sha}`);
      if (!kept || sha256(kept) !== sha) refuse(`The backup ~/${BACKUPS}/${sha} is missing or damaged. Nothing is changed.`);
      return kept;
    },
    /**
     * Forgets a part that was undone. With the last one, the record and the folders made by this block go too. The
     * record goes after the backups: a run that is cut off never leaves a backup that the next run does not know.
     */
    close(part) {
      parts[part] = {};
      save();
      const used = new Set(Object.values(parts).flatMap((files) => Object.values(files).map(({ old }) => old)));
      for (const name of names(home, BACKUPS)) {
        if (!used.has(name)) fs.rmSync(path.join(home, BACKUPS, name));
      }
      for (const [name, files] of Object.entries(parts)) if (!Object.keys(files).length) delete parts[name];
      // The innermost first. A folder that holds something else by now stays.
      const stays = (folder) => { try { fs.rmdirSync(path.join(home, folder)); return false; } catch { return true; } };
      const holdsRecord = (folder) => BACKUPS.startsWith(folder);
      const folders = state.folders.toSorted((a, b) => b.length - a.length);
      state.folders = folders.filter((folder) => holdsRecord(folder) || stays(folder));
      if (Object.keys(parts).length) { save(); return; }
      for (const name of names(home, STORE)) if (/^state\.json(\.[0-9a-f]{12}\.tmp)?$/.test(name)) fs.rmSync(path.join(home, STORE, name));
      folders.filter(holdsRecord).forEach(stays);
    },
  };
};

/** Runs `work` while no other run of this block can change the same home. */
export const locked = (home, work) => {
  const lock = path.join(home, LOCK);
  try { fs.closeSync(fs.openSync(lock, 'wx', 0o600)); } catch (error) {
    if (error.code !== 'EEXIST') throw error;
    refuse(`Another run is active. If none is, a run was cut off: delete ~/${LOCK} and run the command again.`);
  }
  try { return work(); } finally { fs.rmSync(lock, { force: true }); }
};

const decode = (bytes, relative) => {
  try { return new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(bytes); } catch { return refuse(`~/${relative} is not UTF-8 text. Nothing is changed.`); }
};
const isObject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);

// The message of JSON.parse quotes the text around the fault, so it is never passed on.
const parseSettings = (bytes, relative) => {
  const text = decode(bytes, relative);
  let settings;
  let keys = -1; // the reviver also sees the whole value, as if it had a key
  let exact = true;
  try {
    settings = JSON.parse(text, function look(key, value, { source }) {
      if (!Array.isArray(this)) keys++;
      if (typeof value === 'number' && String(value) !== source) exact = false;
      return value;
    });
  } catch { refuse(`~/${relative} is not valid JSON. Repair it first; nothing is changed.`); }
  // Writing the file again would lose these without a word.
  if (!exact) refuse(`~/${relative} has a number that would not be written back as it stands (very large, or like 1.0 or 1e3). Nothing is changed.`);
  const written = [...text.matchAll(/"[^"\\]*(?:\\.[^"\\]*)*"(\s*:)?/g)].filter(([, colon]) => colon).length;
  if (written !== keys) refuse(`~/${relative} has the same key twice in one place. Remove one of them first; nothing is changed.`);
  const hooks = isObject(settings) ? settings.hooks ?? {} : null;
  if (!isObject(hooks) || !Object.values(hooks).every(Array.isArray)) refuse(`~/${relative} does not have the expected form. Nothing is changed.`);
  return settings;
};
const printSettings = (settings, like) => {
  const indent = /^[ \t]+(?=")/m.exec(like)?.[0] ?? '  ';
  return Buffer.from(`${JSON.stringify(settings, null, indent)}\n`);
};
// Whether any entry below the event runs the script of this one, in whatever form.
const runs = (settings, event, entry) => (settings.hooks?.[event] ?? [])
  .some((one) => one?.hooks?.some?.((hook) => hook?.command === entry.hooks[0].command));

/** The settings with the entries added, and the events that got one. */
export const addHooks = (bytes, add, relative) => {
  const settings = bytes ? parseSettings(bytes, relative) : {};
  const added = [];
  for (const [event, entry] of Object.entries(add)) {
    if (runs(settings, event, entry)) {
      if (!settings.hooks[event].some((one) => isDeepStrictEqual(one, entry))) refuse(`~/${relative}: the entry of this part below hooks.${event} was edited. Nothing is changed.`);
      continue;
    }
    settings.hooks ??= {};
    (settings.hooks[event] ??= []).push(entry);
    added.push(event);
  }
  return { bytes: added.length ? printSettings(settings, bytes ? decode(bytes, relative) : '') : bytes, added };
};

/**
 * The settings without the entries. Everything that was changed since stays. When what is left says the same as `old`,
 * the bytes of `old` come back, or null when there was no file.
 */
export const removeHooks = (bytes, add, old, relative) => {
  if (!bytes) return bytes;
  const settings = parseSettings(bytes, relative);
  const before = old ? parseSettings(old, relative) : {};
  let removed = false;
  for (const [event, entry] of Object.entries(add)) {
    const list = settings.hooks?.[event] ?? [];
    const at = list.findIndex((one) => isDeepStrictEqual(one, entry));
    if (at >= 0) {
      list.splice(at, 1);
      removed = true;
      if (!list.length && !before.hooks?.[event]) delete settings.hooks[event];
    }
    if (runs(settings, event, entry)) refuse(`~/${relative}: the entry of this part below hooks.${event} was edited. Remove it by hand, then run this again.`);
  }
  if (!removed) return bytes;
  if (!Object.keys(settings.hooks).length && !before.hooks) {
    if (Object.hasOwn(before, 'hooks')) settings.hooks = before.hooks; else delete settings.hooks;
  }
  if (JSON.stringify(settings) === JSON.stringify(before)) return old;
  return printSettings(settings, decode(bytes, relative));
};

/** Swaps whole lines. Gives the same bytes back when all are swapped already; refuses unless each is there once. */
export const swapLines = (bytes, swap, relative) => {
  const lines = decode(bytes, relative).split('\n');
  const count = (line) => lines.filter((one) => one === line).length;
  for (const [from, to] of swap) {
    if (count(from) === 0 && count(to) === 1) continue;
    if (count(from) !== 1 || count(to) !== 0) refuse(`~/${relative} does not hold the expected line exactly once. Nothing is changed. The line is:\n  ${from}`);
    lines[lines.indexOf(from)] = to;
  }
  return Buffer.from(lines.join('\n'));
};
