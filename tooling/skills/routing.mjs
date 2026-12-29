// Checks the table "Tool routing" of a CLAUDE.md against what the folder really holds: one row for every skill, every
// connected tool and every subagent, no row for something that is not there, and the rule and the limits around it.
// A skill that is listed by its name only opens when something names it, so a missing row hides the skill.
// Usage: node tooling/skills/routing.mjs [--root <folder>]
// It reads names and fixed sentences. Whether a request really opens the right skill is a question for a trial.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const REPO = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const COMMANDS = ['gh'];
const LONGEST = 190; // letters of a need; CLAUDE.md is loaded in every session

// What has to stand above and under the table.
const RULE = ['Open every skill that fits, in the order in which the work needs them', 'say in one short line which ones you use and why',
  'Open them before you search or ask (only a file that a row tells you to read comes first), one for each part of the request, also when you cannot find yet what it names',
  'Look again when the work changes its kind', 'Never ask the owner which skill or tool to use', 'If none fits, say so', 'use the next best one',
  'A brief for a subagent names the skills of its task'];
// The whole text under the table, from its first to its last word: an exception behind it would open what it closes.
export const LIMITS = 'The limits stay, also when a row fits. Spending money, sending files of the owner to a service, sending messages to people, deleting, production and secrets need a yes of the owner. What agents never do (merge, tag, release, publish) stays so, also after a yes.';

const front = (text) => /^---\n([\s\S]*?)\n---/.exec(text)?.[1] ?? '';

/** What a folder holds. `files` are its paths, `read` gives the text of one. */
export function heldBy(files, read, moreAgents = []) {
  const skills = files.flatMap((f) => {
    const name = /^\.claude\/skills\/([^/]+)\/SKILL\.md$/.exec(f)?.[1];
    if (!name) return [];
    const head = front(read(f));
    return [{ name, ownerOnly: /^disable-model-invocation: true$/m.test(head), byPath: /^paths:/m.test(head) }];
  });
  const agents = files.flatMap((f) => /^\.claude\/agents\/([^/]+)\.md$/.exec(f)?.[1] ?? []);
  const servers = files.includes('.mcp.json') ? Object.keys(JSON.parse(read('.mcp.json')).mcpServers) : [];
  return { skills, agents: [...agents, ...moreAgents], servers };
}

/** The faults of the table in `text`, for a folder that holds these skills, agents and servers. */
export function routingFaults(text, { skills, agents, servers }) {
  const section = /^## Tool routing\n([\s\S]*?)(?=\n## |(?![\s\S]))/m.exec(text)?.[1];
  if (!section) return ['no section "Tool routing"'];
  const faults = [];
  const lines = section.split('\n');
  const start = lines.findIndex((l) => l.startsWith('|'));
  const rows = lines.filter((l) => l.startsWith('|'));
  if (rows.length < 3 || !/^\|[-| ]+\|$/.test(rows[1])) return ['the section holds no table'];
  const above = lines.slice(0, start).join('\n');
  for (const words of RULE) if (!above.includes(words)) faults.push(`the rule above the table no longer says: ${words}`);
  const under = lines.slice(start).filter((l) => !l.startsWith('|')).join('\n').trim();
  if (under !== LIMITS) faults.push(`the text under the table is not exactly: ${LIMITS}`);

  const entries = [
    ...skills.map((s) => [s.ownerOnly ? `/${s.name}` : s.name, { kind: '', ...s }]),
    ...agents.map((name) => [name, { kind: ' (subagent)' }]),
    ...servers.map((name) => [name, { kind: ' (connected tool)' }]),
    ...COMMANDS.map((name) => [name, { kind: ' (command)' }]),
  ];
  const known = new Map(entries);
  // A row names a thing by its name only, so two things with one name could share a row unseen.
  for (const [name] of entries.filter(([n], i) => entries.findIndex(([m]) => m === n) !== i)) faults.push(`two different things have this name, rename one: ${name}`);
  const seen = new Map();
  const needs = new Set();
  for (const row of rows.slice(2)) {
    const cells = row.slice(1, -1).split('|').map((c) => c.trim());
    if (cells.length !== 2 || !cells[0] || !cells[1]) { faults.push(`not a need and a name: ${row}`); continue; }
    const [need, open] = cells;
    if (needs.has(need)) faults.push(`two rows with one need: ${need}`);
    needs.add(need);
    if (need.length > LONGEST) faults.push(`a need of ${need.length} letters, at most ${LONGEST}: ${need}`);
    const names = [...open.matchAll(/`([^`]+)`/g)].map((m) => m[1]);
    if (!names.length) faults.push(`a row names nothing: ${row}`);
    for (const name of names) {
      seen.set(name, (seen.get(name) ?? 0) + 1);
      const what = known.get(name);
      if (!what) { faults.push(`names something that is not here: ${name}`); continue; }
      if (what.ownerOnly) {
        if (!/Only the owner starts/.test(need)) faults.push(`does not say that only the owner starts it: ${name}`);
      } else if (names.length > 1) faults.push(`shares its row: ${name}`);
      else if (open !== `\`${name}\`${what.kind}`) faults.push(`is not written as \`${name}\`${what.kind}: ${open}`);
      if (what.byPath && !/Read a file of that kind first/.test(need)) faults.push(`opens only after a file of its kind was read, and the row does not say it: ${name}`);
    }
  }
  for (const name of known.keys()) if (!seen.has(name)) faults.push(`has no row: ${name}`);
  for (const [name, times] of seen) if (times > 1) faults.push(`has ${times} rows: ${name}`);
  return faults;
}

/** The same for a folder on disk. */
export function checkFolder(root, moreAgents = []) {
  const list = (dir, depth) => (existsSync(join(root, dir)) ? readdirSync(join(root, dir), { withFileTypes: true }) : [])
    .flatMap((e) => (e.isDirectory() ? (depth ? list(`${dir}/${e.name}`, depth - 1) : []) : [`${dir}/${e.name}`]));
  const files = [...list('.claude/skills', 1), ...list('.claude/agents', 0), ...(existsSync(join(root, '.mcp.json')) ? ['.mcp.json'] : [])];
  const read = (path) => readFileSync(join(root, path), 'utf8');
  return routingFaults(read('CLAUDE.md'), heldBy(files, read, moreAgents));
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const args = process.argv.slice(2);
  if (args.length && (args[0] !== '--root' || args.length !== 2)) { console.log('Usage: node tooling/skills/routing.mjs [--root <folder>]'); process.exit(2); }
  const root = args.length ? resolve(args[1]) : REPO;
  // AK-Core uses two subagents that its setup installs on the computer.
  const laptop = join(root, 'tooling/claude/global/agents');
  const faults = checkFolder(root, existsSync(laptop) ? readdirSync(laptop).map((f) => f.replace(/\.md$/, '')) : []);
  for (const f of faults) console.log(`FAIL routing: ${f}`);
  console.log(`${faults.length ? 'FAILED' : 'OK'} routing: ${faults.length} fault(s)`);
  process.exitCode = faults.length ? 1 : 0;
}
