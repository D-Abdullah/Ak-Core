// What the report commands share: the settings of the plan, the state of a feature, lines in the head of a
// feature page, and writing several files as one step. It decides nothing about a review and sends nothing.
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { Usage, listFiles, run } from '../docs/lib.mjs';
import { PLAN, exists, loadPlan, section } from '../plan/model.mjs';

/** The command said no. Nothing has been written when it is thrown. */
export class Refused extends Error {}
export const refuse = (message) => { throw new Refused(message); };

/** Runs a command: a refusal is exit code 1, a wrong command line exit code 2. */
export function command(main, usage) {
  run((argv) => {
    if (argv.includes('--help')) { console.log(usage); return 0; }
    try {
      return main(argv);
    } catch (e) {
      if (!(e instanceof Refused)) throw e;
      console.error(e.message);
      return 1;
    }
  }, usage);
}

/** File data shown on one line: no line breaks or control characters that could start a line of their own. */
export const flat = (text) => String(text).replace(/[\s\p{Cc}\p{Cf}]+/gu, ' ').trim();

/** Today, or the given date; only a date that the calendar holds is taken. */
export function dateOf(value) {
  const date = value ?? new Date().toLocaleDateString('en-CA');
  const at = new Date(`${date}T00:00:00Z`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(at.getTime()) || at.toISOString().slice(0, 10) !== date) throw new Usage('a date is YYYY-MM-DD and must exist');
  return date;
}

export function projectPlan(root) {
  if (!exists(root, `${PLAN}/README.md`)) throw new Usage(`${PLAN}/README.md is missing: is ${root} the project root?`);
  return loadPlan(root);
}

/**
 * `client: none` and `languages: ar, en` in MASTER-PLAN.md. A project has a client unless it says it has none.
 * A value that is not understood is refused or named, never read as something else.
 */
export function settingsOf(plan) {
  const value = (key) => plan.master?.match(new RegExp(`^${key}:(.*)$`, 'm'))?.[1].trim().toLowerCase() ?? '';
  const client = value('client');
  if (!['', 'yes', 'none'].includes(client)) refuse(`MASTER-PLAN.md: "client: ${flat(client)}" is not understood; write "client: none" or leave the line out`);
  const listed = [...new Set(value('languages').split(',').map((s) => s.trim()).filter(Boolean))];
  return { client: client !== 'none', languages: listed.filter((s) => /^[a-z]{2}$/.test(s)), unreadable: listed.filter((s) => !/^[a-z]{2}$/.test(s)) };
}

export const featureOf = (plan, id) => plan.features.find((f) => f.id === id) ?? refuse(`there is no feature ${flat(id)} with a README.md`);
export const dirOf = (f) => path.posix.dirname(f.file);
export const tasksOf = (plan, f) => plan.tasks.filter((t) => t.head.feature === f.id);

/** The code that the tasks of a feature list under "## Files". Documents and notes are not code. */
export function codePaths(plan, f) {
  const named = tasksOf(plan, f).flatMap((t) => (section(t.text, 'Files') ?? []).flatMap((l) => [...l.matchAll(/`([^`]+)`/g)].map((m) => m[1])));
  const clean = named.map((p) => path.posix.normalize(p).replace(/\/$/, ''));
  return [...new Set(clean)].filter((p) => p !== '.' && !path.posix.isAbsolute(p) && !/^(\.\.|docs|ai|\.scratch)(\/|$)/.test(p)).sort();
}

export const under = (file, p) => file === p || file.startsWith(`${p}/`);
const digest = (bytes) => createHash('sha256').update(bytes).digest('hex');

export function git(root, args, encoding = 'utf8') {
  // Git variables of a hook would point at another repository.
  const env = Object.fromEntries(Object.entries(process.env).filter(([k]) => !k.startsWith('GIT_')));
  return spawnSync('git', ['-c', 'core.quotePath=false', ...args], { cwd: root, env, encoding, maxBuffer: 1 << 28 });
}

/** The content of each code file of the feature as it lies on disk now. */
export function hashesNow(root, paths) {
  const files = listFiles(root).filter((f) => paths.some((p) => under(f, p)) && fs.statSync(path.join(root, f), { throwIfNoEntry: false })?.isFile());
  return Object.fromEntries(files.map((f) => [f, digest(fs.readFileSync(path.join(root, f)))]));
}

/** The same for one commit, so that a review can be compared with the present code. */
export function hashesAt(root, commit, paths) {
  const listed = git(root, ['ls-tree', '-r', '-z', '--name-only', commit]);
  if (listed.status !== 0) refuse(`the reviewed commit ${flat(commit).slice(0, 10)} is not in this repository`);
  const files = listed.stdout.split('\0').filter((f) => f && paths.some((p) => under(f, p))).sort();
  return Object.fromEntries(files.map((f) => [f, digest(git(root, ['cat-file', 'blob', `${commit}:${f}`], 'buffer').stdout)]));
}

export const sameFiles = (a, b) => Object.keys(a).length === Object.keys(b).length && Object.entries(a).every(([k, v]) => b[k] === v);

/** The stored result of the last review, passed or not, or null when there is none that can be read. */
export function reviewOf(root, f) {
  try {
    const data = JSON.parse(fs.readFileSync(path.join(root, dirOf(f), 'review.json'), 'utf8'));
    return data && typeof data.covered === 'object' && data.covered ? data : null;
  } catch { return null; }
}

/** One short name for the content of a set of files. */
export const digestOf = (covered) => digest(JSON.stringify(Object.entries(covered).sort())).slice(0, 16);

/** Whether every task is done and the last review passed and saw exactly the code that is there now. */
export function isReady(plan, f) {
  const tasks = tasksOf(plan, f);
  const stored = reviewOf(plan.root, f);
  return tasks.length > 0 && tasks.every((t) => t.status === 'done') && stored?.result === 'pass' && sameFiles(stored.covered, hashesNow(plan.root, codePaths(plan, f)));
}

export const COPIES = 'docs/14-releases/reports';

/** The newest report that was sent. A folder without sent.json was never finished and does not count. */
export function lastSent(root) {
  const dir = path.join(root, COPIES);
  const days = fs.existsSync(dir) ? fs.readdirSync(dir).filter((d) => fs.existsSync(path.join(dir, d, 'sent.json'))).sort() : [];
  if (!days.length) return null;
  try { return { date: days.at(-1), features: {}, ...JSON.parse(fs.readFileSync(path.join(dir, days.at(-1), 'sent.json'), 'utf8')) }; } catch { return refuse(`${COPIES}/${days.at(-1)}/sent.json cannot be read`); }
}

/** The notes of the client in the folder of a feature, as CLIENT-NOTES.md holds them. */
export function notesOf(root, f) {
  const file = path.join(root, dirOf(f), 'CLIENT-NOTES.md');
  if (!fs.existsSync(file)) return [];
  const notes = [];
  for (const line of fs.readFileSync(file, 'utf8').split(/\r\n|\r|\n/)) {
    const head = line.match(/^## Note (\d+)$/);
    const key = line.match(/^(date|kind|status|against|effect|task): (.*)$/);
    if (head) notes.push({ number: Number(head[1]), words: [] });
    // Only the lines above the quoted words are the note's own; the same word below was typed by a person.
    else if (notes.length && key && !notes.at(-1).words.length) notes.at(-1)[key[1]] ??= key[2];
    else if (notes.length && line.startsWith('>')) notes.at(-1).words.push(line.replace(/^> ?/, ''));
  }
  return notes;
}

export const STATES = ['in work', 'reviewed', 'sent to the client', 'approved by the client'];

/** The one state of a feature. Sent and approved count only while the reviewed code is still the present one. */
export function stateOf(plan, f) {
  if (!isReady(plan, f)) return STATES[0];
  if (f.head.sent && f.head.approved) return STATES[3];
  return f.head.sent ? STATES[2] : STATES[1];
}

/** Sets or removes (null) `key: value` lines above the first section; every other line stays as it was. */
export function setHead(text, changes) {
  const end = text.includes('\r\n') ? '\r' : '';
  const lines = text.split('\n');
  const isKey = (line) => /^(- )?[a-z]+:/.test(line);
  for (const [key, value] of Object.entries(changes)) {
    const first = lines.findIndex((l) => l.startsWith('## '));
    const head = lines.slice(0, first < 0 ? lines.length : first);
    const at = head.findIndex((l) => new RegExp(`^(- )?${key}:`).test(l));
    if (at >= 0) {
      if (value === null) lines.splice(at, 1);
      else lines[at] = `${key}: ${value}${end}`;
    } else if (value !== null) {
      const after = head.reduce((found, l, i) => (isKey(l) ? i : found), 0);
      lines.splice(after + 1, 0, ...(isKey(lines[after]) ? [] : [end]), `${key}: ${value}${end}`);
    }
  }
  return lines.join('\n');
}

/** Papers that only a person changes. */
const SOURCE_DOCUMENT = /(^|\/)(brs|prd|srs|trd)\.[a-z]+$/i;

/**
 * Writes and removals that happen together: all are prepared first, then put in place one by one. A file that
 * says the work is finished is put with `last`, so that a stop on the way never leaves it without the rest.
 */
export class Change {
  constructor(root) {
    this.root = root;
    this.files = new Map();
    this.last = new Set();
  }

  /** What the file holds once this change is applied, or null. */
  read(rel) {
    if (this.files.has(rel)) return this.files.get(rel);
    const full = path.join(this.root, rel);
    return fs.existsSync(full) ? fs.readFileSync(full, 'utf8') : null;
  }

  put(rel, content, { last = false } = {}) {
    this.files.set(rel, content);
    if (last) this.last.add(rel);
  }

  remove(rel) { this.files.set(rel, null); }

  /** Whether the file on disk is not what this change would make of it. */
  differs(rel) {
    const content = this.files.get(rel);
    const full = path.join(this.root, rel);
    if (content === undefined) return false;
    if (content === null) return fs.existsSync(full);
    return !fs.existsSync(full) || !fs.readFileSync(full).equals(Buffer.from(content));
  }

  /** The paths that really differ; with `preview` they are only named. */
  apply(preview) {
    const root = fs.realpathSync(this.root);
    const work = [];
    const ordered = [...this.files].sort(([a], [b]) => Number(this.last.has(a)) - Number(this.last.has(b)));
    for (const [rel, content] of ordered) {
      const full = path.join(root, rel);
      if (SOURCE_DOCUMENT.test(rel)) refuse(`${rel} is a source document: only a person changes it`);
      let there = path.dirname(full);
      while (!fs.existsSync(there)) there = path.dirname(there);
      const real = fs.realpathSync(there);
      if (path.relative(root, full).startsWith('..') || (real !== root && !real.startsWith(root + path.sep))) refuse(`${flat(rel)} would leave the project folder`);
      const stat = fs.lstatSync(full, { throwIfNoEntry: false });
      if (stat && !stat.isFile()) refuse(`${flat(rel)} is not an ordinary file`);
      const same = content === null ? !stat : stat && fs.readFileSync(full).equals(Buffer.from(content));
      if (!same) work.push({ rel, full, content });
    }
    if (!preview) {
      const temps = [];
      try {
        for (const w of work.filter((x) => x.content !== null)) {
          fs.mkdirSync(path.dirname(w.full), { recursive: true });
          // One name for each file, so that a run after a stop takes over what the stopped one left. It starts
          // with a dot, so that it is never read as a task or a page.
          w.temp = path.join(path.dirname(w.full), `.writing-${path.basename(w.full)}`);
          fs.rmSync(w.temp, { force: true });
          temps.push(w.temp);
          fs.writeFileSync(w.temp, w.content, { flag: 'wx' });
        }
      } catch (e) {
        for (const t of temps) fs.rmSync(t, { force: true });
        throw e;
      }
      for (const w of work) {
        if (w.content === null) fs.rmSync(w.full);
        else fs.renameSync(w.temp, w.full);
      }
    }
    for (const w of work) {
      const verb = w.content === null ? ['would remove', 'removed'] : ['would write', 'wrote'];
      console.log(`${verb[preview ? 0 : 1]} ${w.rel}`);
    }
    return work.map((w) => w.rel);
  }
}
