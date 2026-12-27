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

/** The roles the project uses, from the `roles:` line of MASTER-PLAN.md; empty when it names none. */
export const rolesOf = (plan) => listOf(plan.master?.match(/^roles:[ \t]*(.*)$/m)?.[1]);

/** The part pages of a feature. */
export const partsOf = (plan, f) => plan.files.filter((x) => x.startsWith(`${path.posix.dirname(f.file)}/parts/`));

/** Whether a task says how to check it: a command in backticks, or a code block that is not empty. */
export function hasCommand(task) {
  const lines = section(task.text, 'Check') ?? [];
  const plain = withoutFences(lines);
  return plain.some((l) => /`[^`]+`/.test(l)) || lines.some((l, i) => !plain[i] && !/^\s*(`{3}|~{3})/.test(l));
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

/**
 * The cells of one table line. The outer pipes may be left out, the line may be indented, and an escaped pipe
 * belongs to its cell.
 */
const tableCells = (line) => line.trim().replace(/^\|/, '').replace(/(?<!\\)\|$/, '').split(/(?<!\\)\|/).map((c) => c.trim());

/**
 * What waits for the owner, as list lines, from the table in STATUS.md. The start page of the plan and the progress
 * command both show it. There are three answers: the rows; "nothing", only for a table with the expected head and no
 * row; and else "unknown" with the reason, so that a page that is missing or not understood never reads as "nothing".
 */
export function ownerItems(root) {
  const lines = exists(root, 'STATUS.md') ? section(read(root, 'STATUS.md').replaceAll('\r\n', '\n'), 'Waiting for the owner') : null;
  if (!lines) return '- unknown: STATUS.md has no section "Waiting for the owner"';
  const body = lines.filter((l) => !/^\s*<!--.*-->\s*$/.test(l));
  const head = body.findIndex((l) => tableCells(l).join('|').toLowerCase() === '#|step|why it waits');
  const rule = head < 0 ? [] : tableCells(body[head + 1] ?? '');
  if (rule.length !== 3 || !rule.every((c) => /^:?-+:?$/.test(c))) return '- unknown: STATUS.md has no table "# | Step | Why it waits" in "Waiting for the owner"';
  // Everything else in the section has to be a row: a step written as plain text must not get lost.
  const other = body.filter((_, i) => i !== head && i !== head + 1).map((l) => (l.includes('|') ? tableCells(l) : []));
  const rows = other.filter(([, step]) => step);
  const open = rows.filter(([, step]) => !step.includes('[[FILL'));
  // The line is shown on other pages: a link would point from the wrong folder, a comment mark could damage a built block.
  const plain = (text) => text.replace(/\[([^\]]*)\]\(([^)]*)\)/g, '$1 ($2)').replaceAll('<!--', '&lt;!--').replace(/[\s\p{Cc}\p{Cf}]+/gu, ' ').trim();
  const items = open.map(([, step, why]) => `- ${plain(step)}${why ? ` (${plain(why)})` : ''}`);
  if (open.length < rows.length) items.push('- unknown: the table in STATUS.md is not filled in yet');
  if (rows.length < other.length) items.push(`- unknown: ${other.length - rows.length} line(s) in "Waiting for the owner" of STATUS.md are not a row with a step`);
  return items.join('\n') || '- nothing';
}
