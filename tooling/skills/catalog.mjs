// Writes into the catalog what exists: status, place, version, licence and last check of each entry, and the counts.
// Sources: map.json and the skills (skill entries), the stored routing run (VERIFIED), tooling/tools/README.md and the
// tool inspection (tools).
// Usage: node tooling/skills/catalog.mjs [--check] [--root <folder>]
// --check writes nothing and ends with 1 when the catalog is not what the sources say. A second run changes nothing.
// A mapped file that is not there, or a tool row that cannot be read, ends the run with 1 and nothing is written.
import { existsSync, readFileSync, realpathSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const REPO = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
export const CATALOG = 'docs/spec/AK-CORE-CATALOG.md';
const SKILLS = 'tooling/claude/project/skills';
const INSPECTION = 'docs/spec/tool-inspection-2026-12.md';
const TOOLS = 'tooling/tools/README.md';
const ROUTING = 'tooling/evals/routing/';
/** The stored result of the routing run. */
const RUN = `${ROUTING}measured.json`;
const MODELS = ['opus', 'sonnet'];
const ALIAS = { 'ak-change-request': 'change-request' };

/** A catalog ID and the name of the same tool in tooling/tools/README.md. */
const TRIED = {
  gitleaks: 'gitleaks', 'mcp-chrome-devtools': 'Chrome DevTools MCP', 'lighthouse-ci': 'Lighthouse CI',
  'Angular Aria': 'Angular Aria', 'typescript-language-server': 'typescript-language-server', syft: 'syft', grype: 'grype',
  trivy: 'trivy', 'mcp-context7': 'Context7 MCP', testcontainers: 'testcontainers', 'mcp-postgres-ro': 'pgEdge Postgres MCP',
  'mcp-postgres-crystaldba': 'postgres-mcp (crystaldba)', 'mcp-toolbox': 'MCP Toolbox', spectral: 'spectral',
  oasdiff: 'oasdiff', orval: 'orval', msw: 'MSW',
};

const cells = (line) => line.split(/(?<!\\)\|/).slice(1, -1).map((c) => c.trim());
const row = (list) => `| ${list.join(' | ')} |`;
const bare = (cell) => cell.replace(/`/g, '').replace(/ \(.*$/, '').trim();
const short = (text) => text.replace(/ \(.*?\)/g, '').replace(/;.*$/, '').trim() || text;

/**
 * What the verdict of a tool row says. "pinned" rows become TRIAL; "**refused**: <reason>" rows REJECTED, or DEFERRED
 * when they say "for now". Anything else, or a row that says both, is not guessed: it stops the run.
 */
export function verdictOf(name, cell) {
  const text = cell.replace(/\*\*/g, '');
  const pinned = /^pinned((?:, [^;]+| for [^;]+)?)(; refused for .+)?$/.exec(text);
  if (pinned && !pinned[1].includes('refused')) return { status: 'TRIAL' };
  const refused = /^refused( for now| for [^:]+)?: (.+)$/.exec(text);
  if (refused && !refused[2].includes('pinned')) {
    const [, scope = '', reason] = refused;
    return { status: `${scope === ' for now' ? 'DEFERRED' : 'REJECTED'}: refused${scope}, ${reason}` };
  }
  throw new Error(`${TOOLS}: the verdict of "${name}" cannot be read: "${cell}"`);
}

/** The rows of the tool list: name → version, verdict, licence, date. */
function tried(text) {
  const out = new Map();
  for (const line of text.split('\n')) {
    const name = /^\| \[([^\]]+)\]\(trials\//.exec(line)?.[1];
    if (!name) continue;
    const c = cells(line);
    if (out.has(name)) throw new Error(`${TOOLS}: two rows for "${name}"`);
    if (!Object.values(TRIED).includes(name)) throw new Error(`${TOOLS}: the catalog knows no tool "${name}"`);
    if (c.length !== 10 || !/^\d{4}-\d{2}-\d{2}$/.test(c[9])) throw new Error(`${TOOLS}: the row of "${name}" has no verdict and date`);
    out.set(name, { version: short(c[1]), licence: c[3], ...verdictOf(name, c[8]), date: c[9] });
  }
  for (const name of Object.values(TRIED)) if (!out.has(name)) throw new Error(`${TOOLS}: no row for "${name}"`);
  return out;
}

/** The rows of section 3 of the inspection: "part id" → version, licence, status, date. */
function inspected(text) {
  const out = new Map();
  for (const line of text.split('\n')) {
    if (!line.startsWith('|')) continue;
    const c = cells(line);
    if (c.length !== 10 || !/^\d+(\.\d)?( \(.*\))?$/.test(c[1])) continue;
    out.set(`${parseInt(c[1], 10)} ${bare(c[0])}`,{ version: short(c[4]), licence: short(c[5]), status: c[6], date: c[9] });
  }
  return out;
}

/** The skills that the stored run shows: wanted by a request and opened in a passed session, by each model. */
function observed(root) {
  const file = join(root, RUN);
  if (!existsSync(file)) return { seen: new Set() };
  const run = JSON.parse(readFileSync(file, 'utf8'));
  const requests = new Map(JSON.parse(readFileSync(join(root, ROUTING, 'requests.json'), 'utf8')).map((r) => [r.id, r]));
  const opened = Object.fromEntries(MODELS.map((m) => [m, new Set()]));
  for (const result of run.requests) {
    const want = requests.get(result.id)?.want ?? [];
    for (const model of MODELS) {
      if (result[model]?.passed !== true) continue;
      for (const name of result[model].opened) if (want.includes(name)) opened[model].add(name);
    }
  }
  return { measured: run.measured, seen: new Set([...opened[MODELS[0]]].filter((n) => MODELS.every((m) => opened[m].has(n)))) };
}

/** What is known of each skill (how it opens and its status) and of each place; `problems` gets what is missing. */
function skillState(root, problems) {
  const map = JSON.parse(readFileSync(join(root, 'tooling/skills/map.json'), 'utf8'));
  const settings = JSON.parse(readFileSync(join(root, '.claude/settings.json'), 'utf8'));
  const { measured, seen } = observed(root);
  const skills = new Map();
  for (const name of map.skills) {
    const file = join(root, SKILLS, name, 'SKILL.md');
    const text = existsSync(file) ? readFileSync(file, 'utf8') : '';
    const head = text.split('\n---')[0];
    const owner = /^disable-model-invocation: true$/m.test(head);
    const status = !text ? 'PLANNED' : !owner && seen.has(name) ? 'VERIFIED' : 'IMPLEMENTED';
    const how = settings.skillOverrides?.[name] ? 'listed by its name only' : 'by its description';
    const opens = !text ? '—' : owner ? 'only when the owner types it'
      : /^paths:/m.test(head) ? `${how}, and only after Claude has read a matching file (\`paths\`)` : how;
    skills.set(name, { status, opens, missing: !text });
    if (!text) problems.push(`missing: ${name}/SKILL.md`);
  }
  const places = new Map();
  for (const place of map.places) {
    const missing = !existsSync(join(root, SKILLS, place.skill, place.file));
    if (!skills.has(place.skill)) problems.push(`${place.id}: map.json names no skill "${place.skill}"`);
    else if (missing && place.file !== 'SKILL.md') problems.push(`missing: ${place.skill}/${place.file} (${place.id})`);
    places.set(place.id, { ...place, missing });
  }
  return { skills, places, measured };
}

/** The catalog as the sources say it should be. What is mapped and not there is added to `problems`. */
export function render(text, root = REPO, problems = []) {
  const { skills, places, measured } = skillState(root, problems);
  const tools = tried(readFileSync(join(root, TOOLS), 'utf8'));
  const seen = inspected(readFileSync(join(root, INSPECTION), 'utf8'));
  const version = readFileSync(join(root, 'VERSION'), 'utf8').trim();
  const lines = text.split('\n');

  let part = 0;
  let header = null;
  const counts = new Map();
  const priorities = { P0: 0, P1: 0, P2: 0, P3: 0 };
  const entries = { written: 0, planned: 0, missing: 0 };
  const used = new Set();
  let domain = '';
  const state = (id) => {
    const place = places.get(id);
    const skill = skills.get(ALIAS[id] ?? (place?.skill ?? id));
    if (!place && !skills.has(ALIAS[id] ?? id)) return { status: 'PLANNED', place: '—', kind: 'planned' };
    const missing = place?.missing || !skill || skill.missing;
    return { status: missing ? 'PLANNED' : skill.status, kind: missing ? 'missing' : 'written',
      place: place ? `\`${place.skill}/${place.file}\`` : `\`${ALIAS[id] ?? id}/SKILL.md\`` };
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const heading = /^(#{1,6}) (.*)$/.exec(line);
    if (heading) {
      if (heading[1] === '#') part = Number(/^Part (\d+)/.exec(heading[2])?.[1] ?? 0);
      domain = part === 4 ? (/^([A-T])\. /.exec(heading[2])?.[1] ?? '') : '';
      header = null;
      continue;
    }
    if (!line.startsWith('|')) { header = null; continue; }
    if (!header) { header = cells(line); continue; }
    if (/^\|[-| ]+\|$/.test(line)) { lines[i] = `|${'---|'.repeat(cells(lines[i - 1]).length)}`; continue; }
    const c = cells(line);
    // Skill tables of Parts 3 and 4: a Status column and a Place column.
    if ((part === 3 || part === 4) && header.includes('Status')) {
      const id = /^`([a-z0-9-]+)`$/.exec(c[header[0] === '#' ? 1 : 0])?.[1];
      if (!id) continue;
      const found = state(id);
      const at = header.indexOf('Status');
      c[at] = found.status;
      c[at + 1] = found.place;
      lines[i] = row(c);
      if (domain) {
        counts.set(domain, (counts.get(domain) ?? 0) + 1);
        const p = c[header.indexOf('Priority')];
        priorities[p] += 1;
        entries[found.kind] += 1;
      }
      continue;
    }
    // Tool tables of Parts 6 to 10: status, version, licence and last check.
    if (part >= 6 && part <= 10 && header.includes('Version')) {
      const id = bare(c[0]);
      const own = tools.get(TRIED[id]);
      if (own) used.add(TRIED[id]);
      const look = seen.get(`${part} ${/^Anthropic frontend-design/.test(id) ? 'Anthropic design skills' : id}`);
      const statusAt = header.findIndex((h) => h === 'Initial status' || h === 'Status' || h === 'Proposed now' || (part === 10 && h === 'Initial decision'));
      const status = own ? own.status : look?.status;
      if (statusAt >= 0 && status) c[statusAt] = status;
      const at = header.indexOf('Version');
      const from = own && own.version !== 'none' ? own : look;
      const clean = (v) => (v && v !== 'not read' && v !== 'not found' ? v.replace(/\|/g, '\\|') : '—');
      c[at] = clean(from?.version);
      c[at + 1] = clean(from?.licence);
      c[at + 2] = own ? `tried ${own.date}` : look ? `read ${look.date}` : '—';
      lines[i] = row(c);
    }
  }
  for (const name of tools.keys()) if (!used.has(name)) problems.push(`no row of the catalog holds the tried tool "${name}"`);

  let out = lines.join('\n');
  const total = [...counts.values()].reduce((a, b) => a + b, 0);
  // The counts: the domain table, the line above each group, and the totals.
  out = out.replace(/^\| ([A-T]) \| ([^|]+?) \| \d+ \|$/gm, (all, d, name) => (counts.has(d) ? `| ${d} | ${name} | ${counts.get(d)} |` : all));
  out = out.replace(/^\| \*\*Total\*\* \| \| \*\*\d+\*\* \|$/m, `| **Total** | | **${total}** |`);
  out = out.replace(/^(## ([A-T])\. .*\n\nRelevance: \*\*[^*]+\*\* · )\d+( skills)$/gm, (all, head, d, tail) => `${head}${counts.get(d)}${tail}`);
  out = block(out, 'counts', `The catalog holds **${total}** specialist entries: P0 ${priorities.P0}, P1 ${priorities.P1}, P2 and P3 ${priorities.P2 + priorities.P3} (P2 ${priorities.P2}, P3 ${priorities.P3}). They are the 266 of the blueprint and ${total - 266} accepted additions. By what exists: ${entries.written} stand in a written skill, ${entries.planned} are \`PLANNED\`, ${entries.missing} point at a file that is missing.`);

  const rows = [...skills].map(([name, s]) => `| \`${name}\` | ${s.status} | ${s.opens} | ${[...places.values()].filter((p) => p.skill === name).length} |`);
  const of = (status) => [...skills.values()].filter((s) => s.status === status).length;
  const gone = [...skills.values()].filter((s) => s.missing).length;
  out = block(out, 'skills', [
    `${rows.length - gone} skills exist in \`${SKILLS}/\`: ${of('VERIFIED')} \`VERIFIED\`, ${of('IMPLEMENTED')} \`IMPLEMENTED\`${gone ? `, and ${gone} are missing` : ''}. Each is at version AK-Core ${version}, under the MIT licence (parts adapted from other work: \`NOTICE.md\`). \`sync.mjs\` copies them to \`.claude/skills/\` and \`.agents/skills/\`.`,
    '',
    `**What \`VERIFIED\` rests on:** the stored result of one routing run, \`${RUN}\` (${measured ?? 'no stored run'}), and nothing else: for a skill marked so, Opus and Sonnet each opened it in at least one passed request that wanted it, and no request names a skill. The numbers and the misses stand in \`${ROUTING}README.md\`. A skill that only the owner starts stays \`IMPLEMENTED\`. The script reads no review result, so the status says nothing about a review. **It is not** proof that each entry below the skill was tried in a real project, that the advice works there, that Codex opens it, or an approval of the owner. An entry has the status of the skill that holds it.`,
    '',
    'The column Opens is read from the files and settings of this repository; it is not what one session was seen to list.',
    '',
    '| Skill | Status | Opens | Entries of Parts 3 and 4 |',
    '|---|---|---|---|',
    ...rows,
  ].join('\n'));
  return out;
}

/** Replaces what stands between the two marks of one generated block. */
function block(text, name, body) {
  const [from, to] = [`<!-- generated:${name} -->`, `<!-- /generated:${name} -->`];
  const a = text.indexOf(from);
  const b = text.indexOf(to);
  if (a < 0 || b < a) throw new Error(`the catalog has no block "${name}"`);
  return `${text.slice(0, a + from.length)}\n${body}\n${text.slice(b)}`;
}

function main(args) {
  let check = false;
  let root = REPO;
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--check') check = true;
    else if (args[i] === '--root' && args[i + 1]) root = resolve(args[++i]);
    else throw new Error(`unknown argument: ${args[i]}`);
  }
  const file = join(root, CATALOG);
  const before = readFileSync(file, 'utf8');
  const problems = [];
  const after = render(before, root, problems);
  const summary = /The catalog holds .*$/m.exec(after)?.[0] ?? '';
  if (problems.length) {
    for (const line of problems) console.log(`FAIL ${line}`);
    console.log(`FAILED catalog: ${problems.length} problem(s), nothing written`);
    process.exitCode = 1;
  } else if (before === after) console.log(`OK catalog: nothing to change. ${summary}`);
  else if (check) { console.log('FAILED catalog: it does not say what exists; run node tooling/skills/catalog.mjs'); process.exitCode = 1; }
  else { writeFileSync(file, after); console.log(`OK catalog: written. ${summary}`); }
}

// Also when it is started through a link.
if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try { main(process.argv.slice(2)); } catch (error) { console.log(`FAILED catalog: ${error.message}`); process.exitCode = 2; }
}
