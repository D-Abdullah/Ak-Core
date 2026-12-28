#!/usr/bin/env node
// Compares what documents say with what the project holds. It reads only, and it reads few forms: a path alone in code
// marks, a script of `node`, `bash` or `sh`, a pnpm script, a service of `docker compose`, and a setting default in a
// table with a "Default" column. A command or a row of these that it sees but cannot read to the end is "not
// compared". It does not judge a sentence: a clean run is not a true document.
// Not seen, and yours to check: a command inside quotes or $( ), a quoted command word, what follows a redirect, a
// code mark over two lines, a table in a quote block, and what follows a fence that is not closed properly.
// Usage (from the project root): node .claude/skills/ak-docs/drift.mjs [--root <dir>] [<document.md>...]
// Without documents it reads those that say what is there now: not requirements, plans, standards, received files or
// the pages under scripts/, which name files that the scripts make later. Name such a page to check it.
// Left to a person: other commands, paths outside the known folders or with a space, built output (dist,
// node_modules), paths that Git ignores, placeholders such as <name>, and in the index docs/README.md a document whose
// row says "not started". A line with <!-- drift-ignore --> is left out.
// Services and defaults are compared with the Compose file and override file that Compose itself would take in the
// root, and what the main file includes.
// Exit codes: 0 = all that it recognised was compared and is right; 1 = drift; 2 = something could not be compared
// (the file, line and reason are printed, with any drift), or there was nothing to compare.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const PRESENT = /^(README\.md|AGENTS\.md|CLAUDE\.md|(apps|libs|infra)\/.*\.md|docs\/README\.md|docs\/(05|06|07|08|10|11|12|13|14)-[^/]*\/.*\.md)$/;
const TOP = /^(\.\/)?(apps|libs|scripts|tooling|infra|docs|design|ai|private|\.claude|\.github|\.githooks)\//;
const BUILT = /(^|\/)(dist|node_modules)(\/|$)/;
const SCRIPT_FILE = /^(\.{1,2}\/)?[\w.@-]+(\/[\w.@-]+)*\.(mjs|cjs|js|sh)$/;
const PLACEHOLDER = /^(<|\[|…|\.\.\.)/;
const NODE_FLAGS = new Set(['--test', '--enable-source-maps', '--watch', '--no-warnings']);
const PNPM_OWN = new Set(['add', 'approve-builds', 'audit', 'ci', 'config', 'create', 'dedupe', 'deploy', 'env', 'fetch', 'import', 'init', 'install', 'i', 'licenses', 'link', 'list', 'ls', 'outdated', 'pack', 'patch', 'prune', 'publish', 'rebuild', 'remove', 'rm', 'self-update', 'setup', 'store', 'uninstall', 'update', 'up', 'upgrade', 'why', 'version']);
// `docker compose <command>`: all operands are services, or only the first one (the rest is the command inside).
const MANY = new Set(['up', 'down', 'stop', 'start', 'restart', 'logs', 'build', 'pull', 'kill', 'rm', 'create', 'ps', 'pause', 'unpause']);
const FIRST = new Set(['run', 'exec']);
const NO_VALUE = new Set(['--rm', '--build', '--wait', '-d', '--detach', '-T', '--no-color', '--no-deps', '--follow', '--volumes', '--no-log-prefix', '--remove-orphans', '--force-recreate', '--no-recreate', '--no-build', '--no-cache', '--timestamps']);
const WITH_VALUE = {
  run: ['--user', '-u', '-e', '--env', '--name', '-v', '--volume', '--entrypoint', '-w', '--workdir', '-p', '--publish'],
  exec: ['--user', '-u', '-e', '--env', '-w', '--workdir'],
  logs: ['--tail', '-n', '--since', '--until'],
  up: ['-t', '--timeout'], down: ['-t', '--timeout'], stop: ['-t', '--timeout'], restart: ['-t', '--timeout'],
};
const FLAG_OF = { logs: ['-f', '-t'], down: ['-v'], rm: ['-f', '-s', '-v'], ps: ['-a', '-q'] };
// The names that Compose looks for, in its order (compose-go, cli/options.go).
const MAIN_FILES = ['compose.yaml', 'compose.yml', 'docker-compose.yml', 'docker-compose.yaml'];
const OVERRIDE_FILES = ['compose.override.yml', 'compose.override.yaml', 'docker-compose.override.yml', 'docker-compose.override.yaml'];

/** The services and setting defaults of the Compose files that the project starts with, or why they are unknown. */
function readCompose(root) {
  const services = new Set();
  const defaults = new Map();
  const notes = [];
  const take = (names) => {
    const there = names.filter((n) => fs.existsSync(path.join(root, n)));
    if (there.length > 1) notes.push(`note: ${there.join(' and ')} both exist; Compose takes ${there[0]}`);
    return there[0];
  };
  const first = take(MAIN_FILES);
  if (!first) return { error: 'the project has no compose.yaml', notes };
  const override = take(OVERRIDE_FILES);
  const queue = override ? [first, override] : [first];
  const seen = new Set();
  while (queue.length) {
    const file = queue.shift();
    if (seen.has(file)) continue;
    seen.add(file);
    let text;
    try { text = fs.readFileSync(path.join(root, file), 'utf8'); } catch { return { error: `${file} cannot be read`, notes }; }
    let block = '';
    let found = 0;
    for (const line of text.split(/\r?\n/)) {
      if (/^\s*(#|$)/.test(line)) continue;
      if (/^\S/.test(line)) {
        block = line.split(':')[0];
        if ((block === 'include' || block === 'services') && !/^\w+:\s*(#.*)?$/.test(line)) return { error: `${file}: "${block}" is written in a form this script does not read`, notes };
      } else if (block === 'include') {
        const item = line.match(/^\s*-\s+["']?([^\s"':{}]+\.ya?ml)["']?\s*(#.*)?$/);
        if (!item) return { error: `${file}: an include is written in a form this script does not read`, notes };
        queue.push(path.posix.join(path.posix.dirname(file), item[1]));
      } else if (block === 'services' && /^ {0,2}\S/.test(line)) {
        const service = line.match(/^ {2}(["']?)([\w.-]+)\1:/);
        if (!service) return { error: `${file}: its services are written in a form this script does not read`, notes };
        services.add(service[2]);
        found++;
      }
      for (const [, name, value] of line.matchAll(/\$\{([A-Z][A-Z0-9_]*):?-([^}]*)\}/g)) {
        if (!defaults.has(name)) defaults.set(name, new Set());
        defaults.get(name).add(value);
      }
    }
    if (/^services:/m.test(text) && !found) return { error: `${file}: its services are written in a form this script does not read`, notes };
  }
  if (!services.size) return { error: `no service found in ${[...seen].join(', ')}`, notes };
  return { services, defaults, notes };
}

const unquoted = (token) => token.replace(/^(["'])(.*)\1$/, '$2');

/** The commands of one line, each as its words; a comment or a redirect ends what is read of one. */
function commandsOf(line) {
  const tokens = line.match(/"(?:[^"\\]|\\.)*"|'[^']*'|\d?>&\d|\d?>>?|[;&|]+|[^\s;&|"']+/g) ?? [];
  const commands = [[]];
  let skip = false;
  for (const token of tokens) {
    if (token.startsWith('#')) break;
    if (/^[;&|]+$/.test(token)) { commands.push([]); skip = false; continue; }
    if (/^\d?>/.test(token)) skip = true;
    if (!skip) commands.at(-1).push(token);
  }
  return commands;
}

/** The services of one `docker compose ...` command, why it cannot be read to the end, and the command inside it. */
function composeCommand([command, ...tokens]) {
  const names = [];
  if (command === undefined) return { names };
  if (command.startsWith('-')) return { names, why: `"${command}" before the command: compare by hand (another Compose file or project?)` };
  if (!/^[a-z]+$/.test(command)) return { names };
  for (let i = 0; i < tokens.length; i++) {
    let token = tokens[i];
    if (PLACEHOLDER.test(token)) { if (FIRST.has(command)) break; continue; }
    if (command === 'up' && /^--scale(=|$)/.test(token)) {
      const value = unquoted(token === '--scale' ? tokens[++i] ?? '' : token.slice('--scale='.length));
      const scaled = value.match(/^([\w.-]+)=\d+$/);
      if (!scaled) return { names, why: `--scale "${value}" is not read` };
      names.push(scaled[1]);
      continue;
    }
    if (token.startsWith('-')) {
      if (token.includes('=') || NO_VALUE.has(token) || FLAG_OF[command]?.includes(token)) continue;
      if (WITH_VALUE[command]?.includes(token)) { i++; continue; }
      return { names, why: `the flag "${token}" of "${command}" is not known to this script` };
    }
    if (!MANY.has(command) && !FIRST.has(command)) return { names, why: `how "docker compose ${command}" names a service is not known to this script` };
    token = unquoted(token).replace(/\)+$/, '');
    if (!/^[\w.-]+$/.test(token)) return { names, why: `${token || 'this word'} does not name a service as written` };
    names.push(token);
    if (FIRST.has(command)) return { names, inside: tokens.slice(i + 1) };
  }
  return { names };
}

function main(argv) {
  let root = process.cwd();
  const named = [];
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--root' && argv[i + 1]) root = path.resolve(argv[++i]);
    else if (argv[i].startsWith('--')) return fail(`unknown argument: ${argv[i]}`);
    else named.push(argv[i]);
  }
  const env = Object.fromEntries(Object.entries(process.env).filter(([k]) => !k.startsWith('GIT_')));
  const git = (...args) => execFileSync('git', ['-C', root, ...args], { env, encoding: 'utf8', maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'pipe'] });
  let files;
  try { files = git('ls-files', '-z', '--cached', '--others', '--exclude-standard').split('\0').filter(Boolean); } catch { return fail(`${root} is not a Git repository`); }
  const there = (rel) => fs.existsSync(path.join(root, rel));
  const read = (rel) => fs.readFileSync(path.join(root, rel), 'utf8');
  const documents = named.length ? named : files.filter((f) => PRESENT.test(f) && there(f));
  if (!documents.length) return fail('no document to check');
  const unreadable = documents.filter((d) => !there(d));
  if (unreadable.length) return fail(`no such document: ${unreadable.join(', ')}`);

  let scripts = null;
  try { scripts = Object.keys(JSON.parse(read('package.json')).scripts ?? {}); } catch { /* reported at each statement */ }
  const packages = new Map();
  for (const file of files.filter((f) => f.endsWith('/package.json') && there(f))) {
    try {
      const { name, scripts: own } = JSON.parse(read(file));
      if (name) packages.set(name, [file, Object.keys(own ?? {})]);
    } catch { /* a package that cannot be read is not found by its name */ }
  }
  const compose = readCompose(root);
  const ignored = (rel) => {
    try { git('check-ignore', '-q', '--', rel); return true; } catch { return false; }
  };

  let statements = 0;
  const findings = [];
  const unknown = [];
  for (const doc of documents) {
    const found = (rel) => [rel, path.posix.join(path.posix.dirname(doc), rel)].some((p) => there(p));
    let at = doc;
    const bad = (kind, what) => findings.push(`${at}: ${kind}: ${what}`);
    const cannot = (why) => unknown.push(`${at}: cannot compare: ${why}`);

    const scriptOf = (tool, args) => {
      let tests = false;
      for (const token of args) {
        const word = unquoted(token).replace(/\)+$/, '');
        if (PLACEHOLDER.test(word)) return;
        if (word.startsWith('-')) {
          if (tool === 'node' && (NODE_FLAGS.has(word) || /^--[\w-]+=/.test(word))) { tests ||= word === '--test'; continue; }
          return cannot(`"${tool} ${word}": what it runs is not read`);
        }
        if (!SCRIPT_FILE.test(word)) return cannot(`"${tool} ${word}": not read as a script file`);
        if (!BUILT.test(word)) {
          statements++;
          if (!found(word)) bad('script', `${word} is not there`);
        }
        // Only `node --test` takes more files; after a script come its own arguments.
        if (!tests) return;
      }
    };

    const pnpm = (args) => {
      let words = args.map((w) => unquoted(w).replace(/\)+$/, ''));
      let list = scripts;
      let manifest = 'package.json';
      if (!words.length || ['-v', '--version', '-h', '--help'].includes(words[0])) return;
      if ((words[0] === '--filter' || words[0] === '-F') && /^(@[\w-]+\/)?[\w-]+$/.test(words[1] ?? '')) {
        const own = packages.get(words[1]);
        if (!own) { statements++; return bad('pnpm', `no package.json is named "${words[1]}"`); }
        [manifest, list] = own;
        words = words.slice(2);
      }
      const word = words[0] ?? '';
      if (word.startsWith('-')) return cannot(`"pnpm ${word}": a flag before the script name`);
      if (word === 'exec' || word === 'dlx') return command(words.slice(1));
      const ran = word === 'run';
      const name = (ran ? words[1] : word) ?? '';
      if (!name || PLACEHOLDER.test(name) || (!ran && PNPM_OWN.has(name))) return;
      if (!list) { statements++; return cannot(`pnpm ${name}: ${manifest} is missing or cannot be read`); }
      if (list.includes(name)) { statements++; return; }
      if (!ran) return cannot(`"pnpm ${name}": no script of ${manifest} and no pnpm command that this script knows`);
      statements++;
      bad('pnpm', `${manifest} has no script "${name}"`);
    };

    // Reads one command. The first word of a tool that it knows decides; other commands are not its business.
    const command = (tokens) => {
      const words = tokens.map((t) => t.replace(/^\(+/, ''));
      const i = words.findIndex((w, n) => ['pnpm', 'node', 'bash', 'sh', 'docker-compose'].includes(w) || (w === 'docker' && words[n + 1] === 'compose'));
      if (i < 0) return;
      const tool = words[i];
      if (tool === 'pnpm') return pnpm(words.slice(i + 1));
      if (tool === 'docker-compose') return words[i + 1] === undefined ? undefined : cannot('"docker-compose" is the old command and is not read');
      if (tool !== 'docker') return scriptOf(tool, words.slice(i + 1));
      const { names, why, inside } = composeCommand(words.slice(i + 2));
      if (why) cannot(why);
      for (const name of names) {
        statements++;
        if (compose.error) cannot(`service ${name}: ${compose.error}`);
        else if (!compose.services.has(name)) bad('service', `the project's Compose files have no service "${name}"`);
      }
      if (inside) command(inside);
    };

    const split = (row) => row.trim().replace(/^\||(?<!\\)\|$/g, '').split(/(?<!\\)\|/).map((c) => c.trim());
    const setting = (name, value) => {
      statements++;
      const real = compose.defaults?.get(name);
      if (compose.error) cannot(`default of ${name}: ${compose.error}`);
      else if (!real) cannot(`default of ${name}: the Compose files give none; it may stand in the code or be gone`);
      else if (real.size > 1) cannot(`default of ${name}: the Compose files give several ("${[...real].join('", "')}")`);
      else if (!real.has(value)) bad('default', `${name} is said to be "${value}", Compose has "${[...real][0]}"`);
    };
    const settingsRow = (cells, columns) => {
      if (columns.length > 1) return cannot('the table has several "Default" columns');
      const [column] = columns;
      const cell = cells[column] ?? '';
      const marked = cells.map((c, n) => (n === column ? [] : [...c.matchAll(/`([A-Z][A-Z0-9_]*)`/g)].map((m) => m[1])));
      // The names stand in the first cell, or else in the one other cell that has any.
      const others = marked.filter((m) => m.length);
      const names = marked[0]?.length ? marked[0] : others.length === 1 ? others[0] : null;
      if (!names) return cell && cell !== '-' ? cannot(`"${cell}": no single cell of the row names the setting in code marks`) : undefined;
      const values = [...cell.matchAll(/`([^`]*)`/g)].map((m) => m[1]);
      if (values.length !== names.length) return cannot(`${names.join(', ')}: ${names.length} names and ${values.length} defaults in code marks`);
      names.forEach((name, n) => setting(name, values[n]));
    };

    const lines = read(doc).split(/\r?\n/);
    let fence = false;
    let columns = [];
    for (let i = 0; i < lines.length; i++) {
      let line = lines[i];
      at = `${doc}:${i + 1}`;
      if (/^\s*(```|~~~)/.test(line)) { fence = !fence; continue; }
      if (fence && /\\\s*$/.test(line)) {
        while (/\\\s*$/.test(line) && i + 1 < lines.length) line = `${line.replace(/\\\s*$/, '')} ${lines[++i]}`;
        if (/(^|[\s;&|(])(docker|docker-compose|pnpm|node|bash|sh)(\s|\\|$)/.test(line) && !line.includes('<!-- drift-ignore -->')) cannot('the command goes on in the next line');
        continue;
      }
      const table = !fence && line.includes('|');
      if (!table) columns = [];
      const separator = table && line.includes('-') && /^[\s:|-]+$/.test(line);
      if (separator) columns = split(lines[i - 1] ?? '').flatMap((c, n) => (/\bdefaults?\b/i.test(c.replace(/[*`_~]/g, '')) ? [n] : []));
      if (line.includes('<!-- drift-ignore -->') || separator) continue;
      const cells = table ? split(line) : [];
      const notStarted = doc === 'docs/README.md' && cells.includes('not started');
      const spans = fence ? [line] : [...line.matchAll(/`([^`]+)`/g)].map((m) => m[1]);
      for (const span of spans) {
        // A path alone in its code mark; a word of a command is the business of the commands below.
        const word = span.replace(/(#|:\d).*$/, '').replace(/[.,;]$/, '');
        if (TOP.test(word) && !/[\s<>{}*$"'()|=…]|\.\.\./.test(word) && !BUILT.test(word) && !notStarted) {
          statements++;
          if (!found(word) && !ignored(word)) bad('path', `${word} is not there`);
        }
        commandsOf(span).forEach(command);
      }
      // The header row has no columns yet: they are set at the line under it.
      if (table && columns.length) settingsRow(cells, columns);
    }
  }
  for (const f of [...findings, ...unknown, ...compose.notes]) console.log(f);
  console.log(JSON.stringify({ documents: documents.length, statements, findings: findings.length, notCompared: unknown.length }));
  if (unknown.length) return 2;
  if (!statements) return fail('no statement of the five kinds was found, so nothing was compared');
  return findings.length ? 1 : 0;
}

function fail(message) {
  console.error(`drift: ${message}`);
  return 2;
}

process.exitCode = main(process.argv.slice(2));
