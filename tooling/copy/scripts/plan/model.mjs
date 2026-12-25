// Reads the master plan in docs/15-plan/ into one object: rounds, phases, tasks, features and approvals.
// It writes nothing and judges nothing: check.mjs reports what is wrong, build.mjs writes the pages.
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { listFiles, withoutFences } from '../docs/lib.mjs';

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

const titleOf = (text, id) => (text.match(/^# (.*)$/m)?.[1] ?? id).replace(new RegExp(`^${id}\\s+`), '').replace(/[[\]|]/g, ' ').trim();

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

export function loadPlan(root) {
  const plan = { root, rounds: [], phases: [], tasks: [], features: [], strays: [], missing: [] };
  const files = exists(root, PLAN) ? listFiles(path.join(root, PLAN), { gitIgnore: false }).map((f) => `${PLAN}/${f}`) : [];
  plan.files = files;
  const rounds = new Map();
  const phases = new Map();
  for (const file of files) {
    const rel = file.slice(PLAN.length + 1);
    const feature = rel.match(/^features\/(F\d+)-[^/]*\/README\.md$/);
    if (feature) { plan.features.push(item(root, file, feature[1])); continue; }
    if (rel.startsWith('features/') || rel.startsWith('roles/')) continue;
    const parts = rel.split('/');
    const round = parts.length > 1 && parts[0].match(/^(R\d+)-/);
    const phase = round && parts.length > 2 && parts[1].match(/^(P\d+)-/);
    const task = parts.at(-1).match(/^(T\d+)-.*\.md$/) ?? (parts.at(-1) === 'README.md' ? parts.at(-2)?.match(/^(T\d+)-/) : null);
    if (round) rounds.set(parts[0], { id: round[1], dir: `${PLAN}/${parts[0]}` });
    if (phase) phases.set(`${parts[0]}/${parts[1]}`, { id: phase[1], round: round[1], dir: `${PLAN}/${parts[0]}/${parts[1]}` });
    if (task && phase && parts.length <= 4) plan.tasks.push(item(root, file, task[1], { round: round[1], phase: phase[1] }));
    else if (task) plan.strays.push(file);
  }
  for (const [map, out] of [[rounds, plan.rounds], [phases, plan.phases]]) {
    for (const v of map.values()) {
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
  for (const q of plan.decisions.open) if (q.at === phase.id || q.at === 'all') gaps.push(`open question: ${q.question}`);
  return gaps;
}
