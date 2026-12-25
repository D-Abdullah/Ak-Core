// Reads the master plan in docs/15-plan/ into one object: rounds, phases, tasks, features and approvals.
// It writes nothing and judges nothing: check.mjs reports what is wrong, build.mjs writes the pages.
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { escapeRe, idRe, listFiles, withoutFences } from '../docs/lib.mjs';

export const PLAN = 'docs/15-plan';
export const STATUSES = ['planned', 'running', 'done', 'blocked'];
/** The roles a task can name. A project limits them with a `roles:` line in MASTER-PLAN.md. */
export const ROLES = ['product', 'project', 'analysis', 'architecture', 'design', 'data', 'backend', 'web', 'mobile', 'ai', 'integrations', 'hardware', 'security', 'testing', 'devops', 'content', 'docs', 'outside'];
/** The sections a task needs before anyone can carry it out; Result is filled at the end. */
export const TASK_SECTIONS = ['Purpose', 'Files', 'Steps', 'Check', 'Done when', 'Result'];
/** The rows of "What must be finished", as in the feature template. */
export const FEATURE_PARTS = ['Business rules and settings', 'Roles and permissions', 'Pages and all their states', 'Texts in both languages', 'Data and API', 'Integrations and messages', 'Offline, money and limits', 'Security and personal data', 'Logs, alerts and reports', 'Tests, guide, switch and way back'];

export const hash = (text) => createHash('sha256').update(text).digest('hex').slice(0, 12);
export const read = (root, rel) => fs.readFileSync(path.join(root, rel), 'utf8').replace(/\r\n/g, '\n');
export const exists = (root, rel) => fs.existsSync(path.join(root, rel));
/** Orders IDs by their number, so that T1000 comes after T999. */
export const byId = (a, b) => a.id.localeCompare(b.id, 'en', { numeric: true }) || a.file.localeCompare(b.file, 'en');
export const listOf = (value) => (value ?? '').split(',').map((s) => s.trim()).filter(Boolean);

/** The lines of one `## ` section without the empty ones, or null when there is no such heading. */
export function section(text, name) {
  const lines = text.split('\n');
  const from = lines.indexOf(`## ${name}`);
  if (from < 0) return null;
  const rest = lines.slice(from + 1);
  const to = rest.findIndex((l) => l.startsWith('## ') || l.startsWith('<!-- built:'));
  return rest.slice(0, to < 0 ? undefined : to).filter((l) => l.trim());
}

/** The `key: value` lines above the first section, with or without a list dash. */
function headOf(text) {
  const head = {};
  for (const line of text.split('\n')) {
    if (line.startsWith('## ')) break;
    const m = line.match(/^(?:- )?([a-z]+):\s*(.*?)\s*$/);
    if (m) head[m[1]] = m[2];
  }
  return head;
}

const titleOf = (text, id) => (text.match(/^# (.*)$/m)?.[1] ?? id).replace(new RegExp(`^${escapeRe(id)}:?\\s+`), '').replace(/[[\]|]/g, ' ').trim();

function item(root, file, id, extra) {
  const text = read(root, file);
  return { ...extra, id, file, text, title: titleOf(text, id), head: headOf(text) };
}

/** Approval and open-question lines of DECISIONS.md. Lines inside code blocks are examples and do not count. */
export function decisionsOf(text) {
  const approvals = [];
  const bad = [];
  const open = [];
  for (const line of withoutFences(text.split('\n'))) {
    if (/^\s*[-*]\s*approved\b/i.test(line)) {
      const m = line.match(/^- approved: (.+?) · by: owner · date: (\d{4}-\d{2}-\d{2})\s*$/);
      if (m) approvals.push({ what: m[1], date: m[2], line });
      else bad.push(line);
    }
    const q = line.match(/^- open: (\S+) (.*)$/);
    if (q) open.push({ at: q[1], question: q[2] });
  }
  return { approvals, bad, open };
}

/**
 * The ID of an item: the first word of its heading when its name starts with it, else the leading letters and
 * number of the name. A project may use its own prefixes, so none is fixed here. Null when there is no ID.
 */
function idOf(name, text) {
  const head = text.match(/^# (\S+)/m)?.[1];
  if (head && /\d/.test(head) && (name === head || ['-', '_', '.'].some((c) => name.startsWith(head + c)))) return head;
  return name.match(/^[A-Za-z]+(?:[-_.]?\d+)+(?=[-_.]|$)/)?.[0] ?? null;
}

const TOP_FILES = ['README.md', 'MASTER-PLAN.md', 'DECISIONS.md'];
const FEATURE_FILES = /^(README|CONTRACT|CLIENT-NOTES)\.md$|^parts\/[^/]+\.md$|^(?!.*\.md$)/;

export function loadPlan(root) {
  const plan = { root, rounds: [], phases: [], tasks: [], features: [], unknown: [], missing: [] };
  const files = exists(root, PLAN) ? listFiles(path.join(root, PLAN), { gitIgnore: false }).map((f) => `${PLAN}/${f}`) : [];
  plan.files = files;
  const rounds = new Map();
  const phases = new Map();
  const features = new Map();
  const text = (rel) => (exists(root, rel) ? read(root, rel) : '');
  /** The item folder below `dir`, remembered so that a folder without a page is reported. */
  const folder = (map, dir, extra) => {
    if (!map.has(dir)) {
      const id = idOf(path.posix.basename(dir), text(`${dir}/README.md`));
      map.set(dir, id ? { ...extra, id, dir } : null);
    }
    return map.get(dir);
  };
  // Where a file lies says what it is. Whatever has no place here is reported, never skipped.
  for (const file of files) {
    const rel = file.slice(PLAN.length + 1);
    const parts = rel.split('/');
    if (parts.some((x) => x.startsWith('.'))) continue;
    const unknown = () => plan.unknown.push(file);
    if (parts.length === 1) {
      if (!TOP_FILES.includes(rel)) unknown();
    } else if (parts[0] === 'roles') {
      if (parts.length !== 2 || !rel.endsWith('.md')) unknown();
    } else if (parts[0] === 'features') {
      if (parts.length === 2) {
        if (!/^(README|PLAN-PROMPT)\.md$/.test(parts[1])) unknown();
      } else if (!folder(features, `${PLAN}/features/${parts[1]}`) || !FEATURE_FILES.test(parts.slice(2).join('/'))) unknown();
    } else {
      const round = folder(rounds, `${PLAN}/${parts[0]}`);
      if (!round) { unknown(); continue; }
      if (parts.length === 2) {
        if (parts[1] !== 'README.md') unknown();
        continue;
      }
      const phase = folder(phases, `${round.dir}/${parts[1]}`, { round: round.id });
      if (!phase) { unknown(); continue; }
      if (parts.length === 3 && /^(README|PROMPT)\.md$/.test(parts[2])) continue;
      // A task is one file, or a folder with a README.md and the files of its own.
      if (parts.length > 3 && parts.slice(3).join('/') !== 'README.md') {
        if (!files.includes(`${phase.dir}/${parts[2]}/README.md`)) unknown();
        continue;
      }
      const name = parts.length === 3 ? parts[2].replace(/\.md$/, '') : parts[2];
      const id = file.endsWith('.md') && idOf(name, text(file));
      if (id) plan.tasks.push(item(root, file, id, { round: round.id, phase: phase.id }));
      else unknown();
    }
  }
  for (const [dir, v] of features) {
    if (!v) continue;
    if (files.includes(`${dir}/README.md`)) plan.features.push(item(root, `${dir}/README.md`, v.id));
    else plan.missing.push(`${dir}/README.md`);
  }
  for (const [map, out] of [[rounds, plan.rounds], [phases, plan.phases]]) {
    for (const v of [...map.values()].filter(Boolean)) {
      const file = `${v.dir}/README.md`;
      if (files.includes(file)) out.push(item(root, file, v.id, v));
      else { plan.missing.push(file); out.push({ ...v, file, text: '', title: v.id, head: {} }); }
    }
    out.sort(byId);
  }
  plan.tasks.sort(byId);
  plan.features.sort(byId);
  for (const t of plan.tasks) {
    t.status = t.head.status ?? '';
    t.needs = listOf(t.head.needs);
  }
  plan.master = exists(root, `${PLAN}/MASTER-PLAN.md`) ? read(root, `${PLAN}/MASTER-PLAN.md`) : null;
  plan.decisions = decisionsOf(exists(root, `${PLAN}/DECISIONS.md`) ? read(root, `${PLAN}/DECISIONS.md`) : '');
  plan.approved = plan.decisions.approvals.some((a) => a.what === 'MASTER-PLAN');
  return plan;
}

/** The rows of a feature's "What must be finished" table as `[part, cell]`. */
export function featureRows(feature) {
  return (section(feature.text, 'What must be finished') ?? []).filter((l) => l.startsWith('|'))
    .map((l) => l.split('|').slice(1, -1).map((c) => c.trim()))
    .filter((c) => c.length >= 2 && c[0] !== 'Part' && !/^-+$/.test(c[0]));
}

/** The IDs a table cell names: every known task, and anything shaped like a task ID of this plan. */
export function taskIdsIn(plan, cell) {
  const prefixes = new Set(['T', ...plan.tasks.map((t) => t.id.replace(/\d+$/, ''))]);
  const shaped = new RegExp(`(?<![A-Za-z0-9_-])(?:${[...prefixes].map(escapeRe).join('|')})\\d+(?![A-Za-z0-9_])`, 'g');
  return [...new Set([...plan.tasks.filter((t) => idRe(t.id).test(cell)).map((t) => t.id), ...(cell.match(shaped) ?? [])])];
}

/** The first circle through each group of nodes, as the list `a, b, a`. */
function circles(ids, needsOf) {
  const state = new Map();
  const stack = [];
  const out = [];
  const visit = (id) => {
    if (state.get(id) === 'seen') return;
    if (state.get(id) === 'open') return void out.push([...stack.slice(stack.indexOf(id)), id]);
    state.set(id, 'open');
    stack.push(id);
    for (const n of needsOf(id)) visit(n);
    stack.pop();
    state.set(id, 'seen');
  };
  ids.forEach(visit);
  return out;
}

/**
 * What is wrong with the order of the work: unknown needs, waves, circles of tasks or of phases, and a file
 * taken by two tasks of one wave. Each entry names the tasks it concerns.
 */
export function orderFindings(plan) {
  const out = [];
  const tasks = new Map(plan.tasks.map((t) => [t.id, t]));
  const add = (file, ids, message) => out.push({ file, tasks: ids, message });
  for (const t of plan.tasks) {
    for (const n of t.needs) {
      const other = tasks.get(n);
      if (!other) add(t.file, [t.id], `needs ${n}, which does not exist`);
      else if (other.phase === t.phase && other.head.wave >= t.head.wave) add(t.file, [t.id], `needs ${n}, which is not in an earlier wave`);
    }
  }
  const known = (id) => tasks.get(id).needs.filter((n) => tasks.has(n));
  for (const c of circles([...tasks.keys()], known)) add(tasks.get(c[0]).file, c, `circle: ${c.join(' waits for ')}`);
  // Phases can wait for each other although no single task does: one task of each needs one of the other.
  const before = new Map(plan.phases.map((p) => [p.id, new Map()]));
  for (const t of plan.tasks) {
    for (const n of known(t.id)) {
      const other = tasks.get(n);
      if (other.phase !== t.phase) before.get(t.phase)?.set(other.phase, [...(before.get(t.phase).get(other.phase) ?? []), t.id]);
    }
  }
  for (const c of circles([...before.keys()], (id) => [...(before.get(id)?.keys() ?? [])])) {
    const involved = c.slice(0, -1).flatMap((id, i) => before.get(id).get(c[i + 1]));
    add(plan.phases.find((p) => p.id === c[0]).file, involved, `phases wait for each other: ${c.join(' waits for ')}`);
  }
  const taken = new Map();
  for (const t of plan.tasks) {
    for (const line of section(t.text, 'Files') ?? []) {
      for (const [, f] of line.matchAll(/`([^`]+)`/g)) {
        const key = `${t.phase} ${t.head.wave} ${f}`;
        if (taken.has(key) && taken.get(key) !== t.id) add(t.file, [t.id, taken.get(key)], `${f} is also a file of ${taken.get(key)} in the same wave`);
        taken.set(key, t.id);
      }
    }
  }
  return out;
}

/** What stops a phase from being started, in plain words; empty means READY. */
export function phaseGaps(plan, phase) {
  const tasks = plan.tasks.filter((t) => t.phase === phase.id);
  const gaps = [];
  if (!plan.approved) gaps.push('the owner has not approved the master plan');
  if (!tasks.length) gaps.push('the phase has no task yet');
  for (const t of tasks) {
    const empty = TASK_SECTIONS.filter((s) => s !== 'Result' && !section(t.text, s)?.length);
    for (const k of ['role', 'owner']) if (!t.head[k]) empty.push(k);
    if (empty.length) gaps.push(`${t.id} is not complete: ${empty.join(', ')}`);
    for (const n of t.needs) {
      const other = plan.tasks.find((o) => o.id === n);
      if (other && other.phase !== phase.id && other.status !== 'done') gaps.push(`${t.id} waits for ${n}, which is not done`);
    }
  }
  for (const f of plan.features.filter((f) => tasks.some((t) => t.head.feature === f.id))) {
    if (featureRows(f).some((r) => !r[1])) gaps.push(`${f.id} is not planned completely`);
  }
  const mine = new Set(tasks.map((t) => t.id));
  for (const o of orderFindings(plan)) if (o.tasks.some((id) => mine.has(id))) gaps.push(`${o.tasks.find((id) => mine.has(id))}: ${o.message}`);
  for (const q of plan.decisions.open) if (q.at === phase.id || q.at === 'all') gaps.push(`open question: ${q.question}`);
  return gaps;
}
