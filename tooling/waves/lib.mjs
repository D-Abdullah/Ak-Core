// Shared by the wave scripts: Git calls, the task fields and the globs of `owns`.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';

export const GRAPH = 'ai/waves/ak-default-2.0.json';

// Prints the comment block at the top of a script.
export const help = (url) => {
  const lines = fs.readFileSync(new URL(url), 'utf8').split('\n').slice(1);
  console.log(lines.slice(0, lines.findIndex((l) => !l.startsWith('//'))).map((l) => l.replace(/^\/\/ ?/, '')).join('\n'));
};
export const stop = (code, message) => { console.error(message); process.exit(code); };

// A Git hook sets GIT_DIR and others; they would point these calls at another repository.
export const cleanEnv = () => Object.fromEntries(Object.entries(process.env).filter(([k]) => !k.startsWith('GIT_')));
export const git = (cwd, ...args) => {
  const r = spawnSync('git', args, { cwd, encoding: 'utf8', env: cleanEnv(), maxBuffer: 1 << 28 });
  if (r.error) throw r.error;
  if (r.status !== 0) throw new Error(`git ${args[0]} failed: ${r.stderr.trim() || `signal ${r.signal}`}`);
  return r.stdout;
};

export const readGraph = (file) => {
  const graph = JSON.parse(fs.readFileSync(file, 'utf8'));
  if (!Array.isArray(graph?.tasks) || !graph.tasks.length) throw new Error(`${file}: "tasks" must be a list with at least one task`);
  return graph;
};

// --- Globs: `*` is any text inside one folder level, `**` is any number of levels, a final `/` is the whole folder. ---
const ANY = Symbol('any');
const parseGlob = (glob) => (glob.endsWith('/') ? `${glob}**` : glob).split('/')
  .map((part) => (part === '**' ? ANY : [...part].map((c) => (c === '*' ? ANY : c))));
const parsePath = (file) => file.split('/').map((part) => [...part]);
// Is there one sequence that both patterns accept?
const meet = (a, b, same) => {
  if (!a.length && !b.length) return true;
  if (a[0] === ANY) return meet(a.slice(1), b, same) || (b.length > 0 && meet(a, b.slice(1), same));
  if (b[0] === ANY) return meet(b, a, same);
  return a.length > 0 && b.length > 0 && same(a[0], b[0]) && meet(a.slice(1), b.slice(1), same);
};
const samePart = (x, y) => meet(x, y, (c, d) => c === d);
export const owns = (glob, file) => meet(parseGlob(glob), parsePath(file), samePart);
// Conservative: a pattern may turn out to name a folder, so everything below it counts as well.
export const overlap = (a, b) => meet([...parseGlob(a), ANY], [...parseGlob(b), ANY], samePart);

const goodGlob = (g) => typeof g === 'string' && g !== '' && !/^\/|\/\/|[\\?[\]{}!]/.test(g)
  && !g.split('/').some((p) => p === '.' || p === '..' || (p !== '**' && p.includes('**')));

// --- Fields of one task. ---
const text = (v) => typeof v === 'string' && v.trim() !== '';
const list = (ok) => (v) => Array.isArray(v) && v.every(ok);
const oneOf = (...values) => (v) => values.includes(v);
const FIELDS = {
  id: text, wave: oneOf(0, 1, 2, 3, 4, 5, 'skills'), title: text, needs: list(text), after: list(text), owns: list(goodGlob),
  by: (v) => list(oneOf('C', 'X', 'I', 'auditor', 'owner'))(v) && v.length > 0,
  risk: oneOf('S', 'N', 'H'), effort: oneOf('L', 'M', 'H'), check: text, done: text,
  status: oneOf('planned', 'running', 'joined', 'held'),
};
const OPTIONAL = { ownsNote: text, needsNote: text, variants: (v) => list(text)(v) && v.length > 1 };

export const fieldProblems = (task) => {
  if (task === null || typeof task !== 'object') return ['a task is not an object'];
  const name = task.id ?? '(no id)'; const out = [];
  for (const [field, ok] of Object.entries(FIELDS)) if (!ok(task[field])) out.push(`${name}: missing or invalid field "${field}"`);
  for (const field of Object.keys(task)) {
    if (FIELDS[field]) continue;
    if (!OPTIONAL[field]) out.push(`${name}: unknown field "${field}"`);
    else if (!OPTIONAL[field](task[field])) out.push(`${name}: invalid field "${field}"`);
  }
  if (Array.isArray(task.owns) && !task.owns.length && !task.ownsNote) out.push(`${name}: "owns" is empty, so "ownsNote" must say why`);
  return out;
};
