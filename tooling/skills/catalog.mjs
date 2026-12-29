// Writes into the catalog what exists: status, place, version, licence and last check of each entry, and the counts.
// Sources: map.json and the skills (skill entries), tooling/tools/README.md and the tool inspection (tools).
// Usage: node tooling/skills/catalog.mjs [--check] [--root <folder>]
// --check writes nothing and ends with 1 when the catalog is not what the sources say. A second run changes nothing.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const REPO = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
export const CATALOG = 'docs/spec/AK-CORE-CATALOG.md';
const SKILLS = 'tooling/claude/project/skills';
const INSPECTION = 'docs/spec/tool-inspection-2026-12.md';
const TOOLS = 'tooling/tools/README.md';
const ROUTING = 'tooling/evals/routing/';
/** The day of the routing measurement, from tooling/evals/routing/README.md. */
const MEASURED = /^## Measured on (\d{4}-\d{2}-\d{2})$/m;
const ALIAS = { 'ak-change-request': 'change-request' };

/** Tools that were tried and not taken: status and the reason in half a sentence (tooling/tools/README.md). */
const REFUSED = {
  'Angular Aria': ['REJECTED', 'the CDK does the same for listbox and menu'],
  testcontainers: ['REJECTED', '`compose.yaml` already gives the tests both'],
  spectral: ['DEFERRED', 'it found none of three real faults'],
  orval: ['REJECTED', 'a second source of truth for types'],
  msw: ['REJECTED', 'the mock file of `ak-slice` is enough'],
  trivy: ['REJECTED', 'a second tool for the work of syft and grype'],
  'mcp-postgres-crystaldba': ['REJECTED', 'its database layer could not be seen behind its text check'],
  'mcp-toolbox': ['REJECTED', 'not read-only by itself'],
};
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

/** The rows of the tool list: name → version, verdict, licence, date. */
function tried(text) {
  const out = new Map();
  for (const line of text.split('\n')) {
    const name = /^\| \[([^\]]+)\]\(trials\//.exec(line)?.[1];
    if (!name) continue;
    const c = cells(line);
    out.set(name, { version: short(c[1]), licence: c[3], verdict: c[8], date: c[9] });
  }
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

/** What is known of each skill: how it opens and its status. */
function skillState(root) {
  const map = JSON.parse(readFileSync(join(root, 'tooling/skills/map.json'), 'utf8'));
  const settings = JSON.parse(readFileSync(join(root, '.claude/settings.json'), 'utf8'));
  const measured = MEASURED.exec(readFileSync(join(root, ROUTING, 'README.md'), 'utf8'))?.[1];
  const wanted = new Set(JSON.parse(readFileSync(join(root, ROUTING, 'requests.json'), 'utf8')).flatMap((r) => r.want));
  const skills = new Map();
  for (const name of map.skills) {
    const file = join(root, SKILLS, name, 'SKILL.md');
    const text = existsSync(file) ? readFileSync(file, 'utf8') : '';
    const owner = /^disable-model-invocation: true$/m.test(text.split('\n---')[0]);
    const status = !text ? 'PLANNED' : !owner && measured && wanted.has(name) ? 'VERIFIED' : 'IMPLEMENTED';
    const opens = !text ? '—' : owner ? 'only when the owner types it' : settings.skillOverrides?.[name] ? 'listed by its name only' : 'by its description';
    skills.set(name, { status, opens });
  }
  return { skills, places: new Map(map.places.map((p) => [p.id, p])), measured };
}

/** The catalog as the sources say it should be. */
export function render(text, root = REPO) {
  const { skills, places, measured } = skillState(root);
  const tools = tried(readFileSync(join(root, TOOLS), 'utf8'));
  const seen = inspected(readFileSync(join(root, INSPECTION), 'utf8'));
  const version = readFileSync(join(root, 'VERSION'), 'utf8').trim();
  const lines = text.split('\n');

  let part = 0;
  let header = null;
  const counts = new Map();
  const priorities = { P0: 0, P1: 0, P2: 0, P3: 0 };
  let domain = '';
  const state = (id) => {
    const place = places.get(id);
    const skill = skills.get(ALIAS[id] ?? (place?.skill ?? id));
    if (!place && !skills.has(ALIAS[id] ?? id)) return null;
    return { status: skill?.status ?? 'PLANNED', place: place ? `\`${place.skill}/${place.file}\`` : `\`${ALIAS[id] ?? id}/SKILL.md\`` };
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
      c[at] = found?.status ?? 'PLANNED';
      c[at + 1] = found?.place ?? '—';
      lines[i] = row(c);
      if (domain) {
        counts.set(domain, (counts.get(domain) ?? 0) + 1);
        const p = c[header.indexOf('Priority')];
        priorities[p] += 1;
      }
      continue;
    }
    // Tool tables of Parts 6 to 10: status, version, licence and last check.
    if (part >= 6 && part <= 10 && header.includes('Version')) {
      const id = bare(c[0]);
      const own = tools.get(TRIED[id]);
      const look = seen.get(`${part} ${/^Anthropic frontend-design/.test(id) ? 'Anthropic design skills' : id}`);
      const refused = REFUSED[id];
      const statusAt = header.findIndex((h) => h === 'Initial status' || h === 'Status' || h === 'Proposed now' || (part === 10 && h === 'Initial decision'));
      const status = refused ? `${refused[0]}: refused, ${refused[1]}` : own ? 'TRIAL' : look?.status;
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

  let out = lines.join('\n');
  const total = [...counts.values()].reduce((a, b) => a + b, 0);
  // The counts: the domain table, the line above each group, and the totals.
  out = out.replace(/^\| ([A-T]) \| ([^|]+?) \| \d+ \|$/gm, (all, d, name) => (counts.has(d) ? `| ${d} | ${name} | ${counts.get(d)} |` : all));
  out = out.replace(/^\| \*\*Total\*\* \| \| \*\*\d+\*\* \|$/m, `| **Total** | | **${total}** |`);
  out = out.replace(/^(## ([A-T])\. .*\n\nRelevance: \*\*[^*]+\*\* · )\d+( skills)$/gm, (all, head, d, tail) => `${head}${counts.get(d)}${tail}`);
  out = block(out, 'counts', `The catalog holds **${total}** specialist entries: P0 ${priorities.P0}, P1 ${priorities.P1}, P2 and P3 ${priorities.P2 + priorities.P3} (P2 ${priorities.P2}, P3 ${priorities.P3}). They are the 266 of the blueprint and ${total - 266} accepted additions.`);

  const rows = [...skills].map(([name, s]) => `| \`${name}\` | ${s.status} | ${s.opens} | ${[...places.values()].filter((p) => p.skill === name).length} |`);
  const verified = [...skills.values()].filter((s) => s.status === 'VERIFIED').length;
  out = block(out, 'skills', [
    `${rows.length} skills exist in \`${SKILLS}/\`: ${verified} \`VERIFIED\`, ${rows.length - verified} \`IMPLEMENTED\`. Each is at version AK-Core ${version}, under the MIT licence (parts adapted from other work: \`NOTICE.md\`). \`sync.mjs\` copies them to \`.claude/skills/\` and \`.agents/skills/\`.`,
    '',
    `**What \`VERIFIED\` rests on:** the skill passed its review, and the requests of \`${ROUTING}\` showed on ${measured ?? '(no stored measurement)'} that it opens without being named (Opus and Sonnet; the numbers and the misses stand in its \`README.md\`). **It is not** proof that each entry below the skill was tried in a real project, that the advice works there, that Codex opens it, or an approval of the owner. An entry has the status of the skill that holds it.`,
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
  const after = render(before, root);
  const summary = /The catalog holds .*$/m.exec(after)?.[0] ?? '';
  if (before === after) console.log(`OK catalog: nothing to change. ${summary}`);
  else if (check) { console.log('FAILED catalog: it does not say what exists; run node tooling/skills/catalog.mjs'); process.exitCode = 1; }
  else { writeFileSync(file, after); console.log(`OK catalog: written. ${summary}`); }
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  try { main(process.argv.slice(2)); } catch (error) { console.log(`FAILED catalog: ${error.message}`); process.exitCode = 2; }
}
