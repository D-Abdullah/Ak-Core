// Proves that no ID of the catalog is lost: every ID has one place (a skill, a file, a heading) in map.json.
// Usage: node tooling/skills/coverage.mjs [--planned] [--skill <name>] [--list] [--root <folder>] [--map <file>]
// --planned allows places that are not written yet. Without it every skill, file and heading must exist.
// --skill is strict for that one skill and allows unwritten places in the others. A heading counts when text stands
// under it, its own or that of a heading below it.
// Expected: the P0 and P1 entries of catalog Part 4, its P0 and P1 additions (proposed or accepted),
// the five P2 and P3 entries brought forward, and the workflow skills of Part 3.
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const REPO = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const CATALOG = 'docs/spec/AK-CORE-CATALOG.md';
const SOURCE = 'tooling/claude/project/skills';
const BROUGHT_FORWARD = new Set(['parallax-and-scroll-storytelling', 'gsap-motion-engineering',
  'threejs-scene-engineering', 'shader-and-webgl-engineering', '3d-performance-optimization']);
/** The accepted additions that stand in their groups of Part 4: each still needs a heading that holds its ID. */
const ADDITIONS = new Set(['valkey-redis-operations', 'zod-contract-engineering', 'claude-design-artifact-workflow',
  'angular-aria-headless-components', 'market-profile-research', 'test-impact-selection', 'review-findings-triage']);
/** A workflow ID whose skill has another name. */
const ALIAS = { 'ak-change-request': 'change-request' };
const SKILLS = 47;

/** The expected IDs of the catalog text, each with its kind. */
export function catalogIds(text) {
  const ids = new Map();
  const problems = [];
  const add = (id, kind) => (ids.has(id) ? problems.push(`the catalog names ${id} twice`) : ids.set(id, kind));
  let part = 0;
  let additions = false;
  for (const line of text.split('\n')) {
    const heading = /^(#{1,6}) (.*)$/.exec(line);
    if (heading) {
      if (heading[1] === '#') part = Number(/^Part (\d+)/.exec(heading[2])?.[1] ?? 0);
      additions = /^(Proposed|Accepted) additions/.test(heading[2]);
      continue;
    }
    if (!line.startsWith('|')) continue;
    const cells = line.split('|').slice(1, -1).map((c) => c.trim());
    const id = (cell) => /^`([a-z0-9-]+)`$/.exec(cell ?? '')?.[1];
    if (part === 3 && /^\d+$/.test(cells[0]) && id(cells[1])) add(id(cells[1]), 'workflow');
    if (part !== 4 || !id(cells[0])) continue;
    const priority = cells[additions ? 3 : 2];
    if (!/^P[0-3]$/.test(priority)) continue;
    if (priority === 'P0' || priority === 'P1') add(id(cells[0]), additions || ADDITIONS.has(id(cells[0])) ? 'addition' : 'entry');
    else if (BROUGHT_FORWARD.has(id(cells[0]))) add(id(cells[0]), 'forward');
  }
  for (const kind of ['entry', 'addition', 'forward', 'workflow']) {
    if (![...ids.values()].includes(kind)) problems.push(`no ${kind} ID found in the catalog`);
  }
  return { ids, problems };
}

/** The headings of a markdown text that have text under them; lines in a fenced block are not headings. */
function headings(text) {
  let fence = '';
  const all = [];
  let open = [];
  for (const line of text.split('\n')) {
    const mark = /^ *(```|~~~)/.exec(line)?.[1];
    if (mark) fence = fence === mark ? '' : fence || mark;
    const heading = !mark && !fence && /^(#{1,6}) +(.*?) *$/.exec(line);
    if (heading) {
      open = open.filter((h) => h.level < heading[1].length);
      open.push({ level: heading[1].length, title: heading[2], written: false });
      all.push(open.at(-1));
    } else if (line.trim()) for (const h of open) h.written = true;
  }
  return all.filter((h) => h.written).map((h) => h.title);
}

/** True when `part` stands in `text` as a whole name: "ak-review" is not found in "ak-review-pack". */
const holds = (text, part) => text.split(part).slice(0, -1).some((head, i, all) => {
  const start = all.slice(0, i).reduce((n, s) => n + s.length + part.length, 0) + head.length;
  return !/[\w-]/.test(text[start - 1] ?? '') && !/[\w-]/.test(text[start + part.length] ?? '');
});

export function coverage({ root = REPO, map = join(root, 'tooling/skills/map.json'), planned = false, skill: one } = {}) {
  const { ids, problems } = catalogIds(readFileSync(join(root, CATALOG), 'utf8'));
  const { skills, places } = JSON.parse(readFileSync(map, 'utf8'));
  if (new Set(skills).size !== SKILLS || skills.length !== SKILLS) problems.push(`map.json must name ${SKILLS} different skills, it names ${new Set(skills).size}`);

  if (one && !skills.includes(one)) problems.push(`no such skill in the map: ${one}`);
  const strict = (skill) => (one ? skill === one : !planned);

  const placed = new Set();
  const missing = [];
  const counts = {};
  for (const { id, skill, file, heading } of places) {
    if (placed.has(id)) { problems.push(`placed twice: ${id}`); continue; }
    placed.add(id);
    const kind = ids.get(id);
    if (!kind) { problems.push(`not in the catalog: ${id}`); continue; }
    if (!skills.includes(skill)) problems.push(`${id}: unknown skill ${skill}`);
    if (!/^([a-z0-9-]+\/)?[A-Za-z0-9-]+\.md$/.test(file ?? '')) { problems.push(`${id}: not a markdown file of the skill: ${file}`); continue; }
    // A skill that carries the ID as its own name needs no heading.
    const own = skill === id || ALIAS[id] === skill;
    if (!own && !heading) { problems.push(`${id}: no heading`); continue; }
    if (heading && kind !== 'entry' && kind !== 'forward' && !holds(heading, id)) problems.push(`${id}: the heading of a ${kind} step must hold the ID`);

    const path = join(root, SOURCE, skill, file);
    const text = existsSync(path) ? readFileSync(path, 'utf8') : null;
    const written = text !== null && (heading
      ? headings(text).some((h) => holds(h, heading))
      : new RegExp(`^---\\n(?:(?!---\\n).*\\n)*?name: ${skill}\\n`).test(text));
    counts[kind] ??= { placed: 0, written: 0 };
    counts[kind].placed++;
    if (written) counts[kind].written++;
    else {
      const line = `${id}: ${skill}/${file}${heading ? `, heading "${heading}"` : ''}`;
      missing.push(line);
      if (strict(skill)) problems.push(`not written: ${line}`);
    }
  }
  for (const id of ids.keys()) if (!placed.has(id)) problems.push(`not placed: ${id}`);

  for (const skill of skills) if (strict(skill) && !existsSync(join(root, SOURCE, skill, 'SKILL.md'))) problems.push(`no skill: ${skill}`);
  return { problems, missing, counts, expected: ids.size, placed: placed.size };
}

function main(args) {
  const options = {};
  let list = false;
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--planned') options.planned = true;
    else if (args[i] === '--list') list = true;
    else if (args[i] === '--skill' && args[i + 1]) options.skill = args[++i];
    else if (args[i] === '--root' && args[i + 1]) options.root = resolve(args[++i]);
    else if (args[i] === '--map' && args[i + 1]) options.map = resolve(args[++i]);
    else throw new Error(`unknown argument: ${args[i]}`);
  }
  const { problems, missing, counts, expected, placed } = coverage(options);
  for (const line of problems) console.log(`FAIL ${line}`);
  if (list) for (const line of missing) console.log(`TODO ${line}`);
  for (const [kind, c] of Object.entries(counts)) console.log(`${kind}: ${c.placed} placed, ${c.written} written`);
  console.log(`${problems.length ? 'FAILED' : 'OK'} coverage: ${expected} IDs expected, ${placed} placed, ${missing.length} not written, ${problems.length} problem(s)`);
  process.exitCode = problems.length ? 1 : 0;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  try { main(process.argv.slice(2)); } catch (error) { console.log(`FAILED coverage: ${error.message}`); process.exitCode = 2; }
}
