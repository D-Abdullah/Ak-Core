#!/usr/bin/env node
// The run log: one line per slice of agent work, and one per mistake. It sends nothing anywhere.
// The log is ignored by Git, so a lesson that others must get is also kept in the tracked lessons file of the
// project. Only the lesson goes there, never the rest of the log.
//
//   node run-log.mjs start --task T1 --model "Sonnet medium"
//   node run-log.mjs end --task T1 --result joined              (or --result failed --reason "...")
//   node run-log.mjs mistake --what "..." --kind "..." --cause "..." [--guard "..."] [--lesson "..."]
//   node run-log.mjs lessons                                    the kept lessons, for the brief of an agent
//   node run-log.mjs show                                       the slowest and the failed slices, repeated mistakes
//                                                               with the guard or lesson of each cause
//
// Options: --file <path>; default .scratch/notes/run-log.md below the current folder.
//          --lessons <path>; default docs/13-operations/LESSONS.md below the current folder.
// Several sessions may write at the same time: each waits for the others through <file>.lock.
// Times are local HH:MM, so a slice that runs a whole day or longer is counted too short.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const SLICES = ['## Slices', '| Task | Model | Start | End | Result | Reason if failed |'];
const MISTAKES = ['## Mistakes', '| When | What | Kind | Real cause | Guard |'];
const rule = (head) => head.replace(/[^|]+/g, '---');
const cell = (text) => String(text ?? '').replace(/\s*\n\s*/g, ' ').replaceAll('|', '/').trim();
const row = (values) => `| ${values.map(cell).join(' | ')} |`;
const cells = (line) => line.split('|').slice(1, -1).map((c) => c.trim());

const [command, ...args] = process.argv.slice(2);
const option = (name, needed = true) => {
  const value = args.includes(`--${name}`) ? args[args.indexOf(`--${name}`) + 1] : undefined;
  if (needed && !cell(value)) throw new Error(`--${name} is needed`);
  return value ?? '';
};
const file = option('file', false) || '.scratch/notes/run-log.md';
const LESSONS = 'docs/13-operations/LESSONS.md';
const lessonsFile = option('lessons', false) || LESSONS;
const LESSON_HEAD = '| Date | Lesson | From | What we do now |';
const lines = () => (fs.existsSync(file) ? fs.readFileSync(file, 'utf8').trimEnd().split('\n') : ['# Run log']);

// The rows of one table as [line number, cells]; `end` is where the next row goes. A missing table is added.
const table = (all, [title, head]) => {
  let at = all.indexOf(title);
  if (at < 0) {
    all.push('', title, '', head, rule(head));
    at = all.indexOf(title);
  }
  const rows = [];
  let last = at;
  for (let i = at + 1; i < all.length && !all[i].startsWith('## '); i++) {
    if (!all[i].startsWith('|')) continue;
    last = i;
    if (all[i] !== head && !/^[|\s:-]+$/.test(all[i])) rows.push([i, cells(all[i])]);
  }
  return { rows, end: last + 1 };
};
// Read, change and write must be one step, or two writers would each keep only their own row. A lock left behind by a
// crash is never removed on a guess: that could break a live writer, so the message names the file instead.
const lock = `${file}.lock`;
const locked = (work) => {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  for (let tries = 0; ; tries++) {
    try {
      fs.closeSync(fs.openSync(lock, 'wx'));
      break;
    } catch (e) {
      if (e.code !== 'EEXIST') throw e;
      if (tries >= 250) throw new Error(`nothing written, ${lock} is still there; delete it if no other session writes`);
      Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 20);
    }
  }
  try {
    work();
  } finally {
    fs.rmSync(lock, { force: true });
  }
};
const save = (all) => {
  fs.writeFileSync(`${file}.new`, `${all.join('\n')}\n`);
  fs.renameSync(`${file}.new`, file);
};
const time = () => new Date().toTimeString().slice(0, 5);
const minutes = (from, to) => {
  const read = (t) => (/^\d{1,2}:\d{2}$/.test(t) ? t.split(':').reduce((h, m) => h * 60 + Number(m), 0) : NaN);
  return (read(to) - read(from) + 1440) % 1440;
};

// The lines of the lessons file, the rows of its table as cells, and where the next row goes.
const lessonTable = () => {
  const all = fs.readFileSync(lessonsFile, 'utf8').trimEnd().split(/\r?\n/);
  const at = all.findIndex((l) => /^\|\s*Date\s*\|\s*Lesson\s*\|/.test(l));
  if (at < 0) throw new Error(`nothing written, ${lessonsFile} has no table that starts "| Date | Lesson |"`);
  let end = at + 1;
  while (all[end]?.startsWith('|')) end++;
  const rows = all.slice(at + 1, end).filter((l) => !/^[|\s:-]+$/.test(l)).map(cells);
  return { all, rows, end };
};
// A project has its own command for a new document, which also lists the file in the index of documents.
const startLessons = () => {
  if (lessonsFile === LESSONS && fs.existsSync('scripts/docs/new.mjs')) {
    const made = spawnSync(process.execPath, ['scripts/docs/new.mjs', 'document', 'lessons'], { encoding: 'utf8' });
    if (made.status !== 0) throw new Error(`nothing written, the lessons file could not be made: ${cell(made.stderr || made.stdout)}`);
    return;
  }
  if (lessonsFile === LESSONS && !fs.existsSync(path.dirname(LESSONS))) throw new Error(`nothing written, there is no ${path.dirname(LESSONS)}/ here; name a tracked file with --lessons`);
  fs.mkdirSync(path.dirname(lessonsFile), { recursive: true });
  fs.writeFileSync(lessonsFile, `# Lessons\n\n${LESSON_HEAD}\n${rule(LESSON_HEAD)}\n`);
};
// One lesson is one line, so the same words are not kept twice.
const keepLesson = (date, lesson, kind, guard) => {
  if (!fs.existsSync(lessonsFile)) startLessons();
  const { all, rows, end } = lessonTable();
  if (rows.some((r) => r[1]?.toLowerCase() === cell(lesson).toLowerCase())) return;
  all.splice(end, 0, row([date, lesson, kind, guard]));
  fs.writeFileSync(lessonsFile, `${all.join('\n')}\n`);
};

const run = () => {
  const all = lines();
  if (command === 'start') {
    all.splice(table(all, SLICES).end, 0, row([option('task'), option('model'), time(), '', 'running', '']));
    save(all);
  } else if (command === 'end') {
    const task = cell(option('task'));
    const result = option('result');
    const reason = option('reason', /fail/i.test(result));
    const open = table(all, SLICES).rows.findLast(([, c]) => c[0] === task && !c[3]);
    if (!open) throw new Error(`no running slice "${task}" in ${file}`);
    const [at, [, model, from]] = open;
    all[at] = row([task, model, from, time(), result, reason]);
    save(all);
  } else if (command === 'mistake') {
    const date = new Date().toISOString().slice(0, 10);
    const [what, kind, cause, guard] = [option('what'), option('kind'), option('cause'), option('guard', false)];
    // Without a guard the lesson stands in its place, so that `show` can tell which cause it belongs to.
    const lesson = args.includes('--lesson') ? option('lesson') : '';
    all.splice(table(all, MISTAKES).end, 0, row([date, what, kind, cause, guard || (lesson && `lesson: ${lesson}`)]));
    // The lesson goes first: when it is refused, nothing is written and the whole command can be run again.
    if (lesson) keepLesson(date, lesson, kind, guard);
    save(all);
  } else if (command === 'lessons') {
    const kept = fs.existsSync(lessonsFile) ? lessonTable().rows : [];
    if (!kept.length) console.log('no lessons kept');
    for (const [day, lesson, , guard] of kept) console.log(`${day}: ${lesson}${guard ? ` (do: ${guard})` : ''}`);
  } else if (command === 'show') {
    const slices = table(all, SLICES).rows.map(([, c]) => c);
    if (!slices.length) console.log('no runs logged');
    const slow = slices.map((c) => [minutes(c[2], c[3]), c]).filter(([m]) => !Number.isNaN(m)).sort((a, b) => b[0] - a[0]);
    for (const [m, c] of slow.slice(0, 3)) console.log(`slow: ${c[0]} (${c[1]}) ${m} min, ${c[4]}`);
    for (const c of slices.filter((s) => /fail/i.test(s[4]))) console.log(`failed: ${c[0]} (${c[1]}): ${c[5] || 'no reason written'}`);
    const kinds = Map.groupBy(table(all, MISTAKES).rows.map(([, c]) => c), (c) => String(c[2]).toLowerCase());
    for (const [kind, found] of kinds) {
      if (found.length < 2) continue;
      console.log(`repeated mistake: ${kind}, ${found.length} times`);
      // One kind can have several causes, and each has its own guard or lesson.
      for (const same of Map.groupBy(found, (c) => String(c[3]).toLowerCase()).values()) {
        const guards = [...new Set(same.map((c) => c[4]).filter(Boolean))];
        console.log(`  ${same[0][3]}: ${guards.join('; ') || 'no guard or lesson yet'}`);
      }
    }
  } else {
    throw new Error('use start, end, mistake, lessons or show');
  }
};

try {
  if (['start', 'end', 'mistake'].includes(command)) locked(run);
  else run();
} catch (e) {
  console.error(`run log: ${e.message}`);
  process.exitCode = 1;
}
