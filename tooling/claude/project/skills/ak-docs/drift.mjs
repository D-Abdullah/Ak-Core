#!/usr/bin/env node
// Compares what documents say with what the project holds. It reads only, and it compares five kinds of statement that
// stand in code marks: a path, a script of `node` or `bash`, a pnpm script, a service of `docker compose`, and a
// setting default in a table column headed "Default". It does not judge a sentence: a clean run is not a true document.
// Usage (from the project root): node .claude/skills/ak-docs/drift.mjs [--root <dir>] [<document.md>...]
// Without documents it reads those that say what is there now: not requirements, plans, standards, received files or
// the pages under scripts/, which name files that the scripts make later. Name such a page to check it.
// Left to a person: built output (dist, node_modules), paths that Git ignores, placeholders such as <name>, and in the
// index docs/README.md a document whose row says "not started". A line with <!-- drift-ignore --> is left out.
// Services and defaults are compared with compose.yaml, its override file and what it includes.
// Exit codes: 0 = all that it recognised was compared and is right; 1 = drift; 2 = something could not be compared
// (the file, line and reason are printed, with any drift), or there was nothing to compare.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const PRESENT = /^(README\.md|AGENTS\.md|CLAUDE\.md|(apps|libs|infra)\/.*\.md|docs\/README\.md|docs\/(05|06|07|08|10|11|12|13|14)-[^/]*\/.*\.md)$/;
const TOP = /^(\.\/)?(apps|libs|scripts|tooling|infra|docs|design|ai|private|\.claude|\.github|\.githooks)\//;
const BUILT = /(^|\/)(dist|node_modules)(\/|$)/;
const PNPM_OWN = new Set(['add', 'approve-builds', 'audit', 'ci', 'config', 'create', 'dedupe', 'deploy', 'dlx', 'env', 'exec', 'fetch', 'import', 'init', 'install', 'i', 'licenses', 'link', 'list', 'ls', 'outdated', 'pack', 'patch', 'prune', 'publish', 'rebuild', 'remove', 'run', 'setup', 'store', 'update', 'up', 'why', 'version']);
// `docker compose <command>`: all operands are services, or only the first one (the rest is the command inside).
const MANY = new Set(['up', 'down', 'stop', 'start', 'restart', 'logs', 'build', 'pull', 'kill', 'rm', 'create', 'ps', 'pause', 'unpause']);
const FIRST = new Set(['run', 'exec']);
const NO_VALUE = new Set(['--rm', '--build', '--wait', '-d', '--detach', '-T', '--no-color', '--no-deps', '--follow', '--volumes', '--no-log-prefix', '--remove-orphans', '--force-recreate', '--no-recreate', '--no-build', '--no-cache', '--timestamps']);
const WITH_VALUE = {
  run: ['--user', '-u', '-e', '--env', '--name', '-v', '--volume', '--entrypoint', '-w', '--workdir', '-p', '--publish'],
  exec: ['--user', '-u', '-e', '--env', '-w', '--workdir'],
  logs: ['--tail', '-n', '--since', '--until'],
  up: ['-t', '--timeout', '--scale'], down: ['-t', '--timeout'], stop: ['-t', '--timeout'], restart: ['-t', '--timeout'],
};
const FLAG_OF = { logs: ['-f', '-t'], down: ['-v'], rm: ['-f', '-s', '-v'], ps: ['-a', '-q'] };

/** The services and setting defaults of the Compose files that the project starts with, or why they are unknown. */
function readCompose(root) {
  const services = new Set();
  const defaults = new Map();
  const names = ['compose.yaml', 'compose.yml', 'docker-compose.yaml', 'docker-compose.yml'];
  const first = names.find((n) => fs.existsSync(path.join(root, n)));
  if (!first) return { error: 'the project has no compose.yaml' };
  const extension = path.extname(first);
  const override = `${first.slice(0, -extension.length)}.override${extension}`;
  const queue = [first, ...(fs.existsSync(path.join(root, override)) ? [override] : [])];
  const seen = new Set();
  while (queue.length) {
    const file = queue.shift();
    if (seen.has(file)) continue;
    seen.add(file);
    let text;
    try { text = fs.readFileSync(path.join(root, file), 'utf8'); } catch { return { error: `${file} cannot be read` }; }
    let block = '';
    let found = 0;
    for (const line of text.split('\n')) {
      if (/^\s*(#|$)/.test(line)) continue;
      if (/^\S/.test(line)) {
        block = line.split(':')[0];
        if ((block === 'include' || block === 'services') && !/^\w+:\s*(#.*)?$/.test(line)) return { error: `${file}: "${block}" is written in a form this script does not read` };
      } else if (block === 'include') {
        const item = line.match(/^\s*-\s+["']?([^\s"':{}]+\.ya?ml)["']?\s*(#.*)?$/);
        if (!item) return { error: `${file}: an include is written in a form this script does not read` };
        queue.push(path.posix.join(path.posix.dirname(file), item[1]));
      } else if (block === 'services') {
        const service = line.match(/^ {2}([\w.-]+):/);
        if (service) { services.add(service[1]); found++; }
      }
      for (const [, name, value] of line.matchAll(/\$\{([A-Z][A-Z0-9_]*):?-([^}]*)\}/g)) {
        if (!defaults.has(name)) defaults.set(name, new Set());
        defaults.get(name).add(value);
      }
    }
    if (/^services:/m.test(text) && !found) return { error: `${file}: its services are written in a form this script does not read` };
  }
  if (!services.size) return { error: `no service found in ${[...seen].join(', ')}` };
  return { services, defaults };
}

/** The service statements of one `docker compose ...` command: { names } or { why } it cannot be read. */
function composeCommand(rest) {
  const tokens = rest.match(/"(?:[^"\\]|\\.)*"|'[^']*'|\\$|[;&|]+|[^\s;&|"']+/g) ?? [];
  const command = tokens.shift();
  if (command === undefined || /^[;&|#]/.test(command)) return { names: [] };
  if (command.startsWith('-')) return { why: `"${command}" before the command: compare by hand (another Compose file or project?)` };
  if (!/^[a-z]+$/.test(command)) return { names: [] };
  const names = [];
  for (let i = 0; i < tokens.length; i++) {
    let token = tokens[i];
    if (/^([;&|#]|\d?>)/.test(token)) break;
    if (token === '\\') return { why: 'the command goes on in the next line' };
    if (/^[<[…]|^\.\.\./.test(token)) { if (FIRST.has(command)) break; continue; }
    if (token.startsWith('-')) {
      if (token.includes('=') || NO_VALUE.has(token) || FLAG_OF[command]?.includes(token)) continue;
      if (WITH_VALUE[command]?.includes(token)) { i++; continue; }
      return { why: `the flag "${token}" of "${command}" is not known to this script` };
    }
    if (!MANY.has(command) && !FIRST.has(command)) return { why: `how "docker compose ${command}" names a service is not known to this script` };
    token = token.replace(/\)+$/, '');
    if (!/^[\w.-]+$/.test(token)) return { why: `${token} does not name a service as written` };
    names.push(token);
    if (FIRST.has(command)) break;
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
    let fence = null;
    let column = -1;
    let before = '';
    read(doc).split('\n').forEach((line, i) => {
      const mark = line.match(/^\s*(```|~~~)\s*(.*)$/);
      if (mark) { fence = fence === null ? mark[2] : null; return; }
      const cells = line.split(/(?<!\\)\|/).map((c) => c.trim());
      if (fence === null && /^\|[\s:|-]+\|\s*$/.test(line)) column = before.split(/(?<!\\)\|/).findIndex((c) => /^default\b/i.test(c.trim()));
      else if (!line.startsWith('|')) column = -1;
      before = line;
      if (line.includes('<!-- drift-ignore -->') || fence?.includes('example')) return;
      const spans = fence === null ? [...line.matchAll(/`([^`]+)`/g)].map((m) => m[1]) : [line];
      const at = `${doc}:${i + 1}`;
      const bad = (kind, what) => findings.push(`${at}: ${kind}: ${what}`);
      const cannot = (why) => unknown.push(`${at}: cannot compare: ${why}`);
      const notStarted = doc === 'docs/README.md' && cells.includes('not started');
      for (const span of spans) {
        for (const [, script] of span.matchAll(/(?:^|[\s;&|(])(?:node|bash|sh)\s+(?:--?[\w=.:-]+\s+)*((?:\.{1,2}\/)?[\w.@-]+(?:\/[\w.@-]+)*\.(?:mjs|cjs|js|sh))\b/g)) {
          if (BUILT.test(script)) continue;
          statements++;
          if (!found(script)) bad('script', `${script} is not there`);
        }
        // A path alone in its code mark; a word of a command is the business of the line above.
        const word = span.replace(/(#|:\d).*$/, '').replace(/[.,;]$/, '');
        if (TOP.test(word) && !/[\s<>{}*$"'()|=…]|\.\.\./.test(word) && !BUILT.test(word) && !notStarted) {
          statements++;
          if (!found(word) && !ignored(word)) bad('path', `${word} is not there`);
        }
        for (const [, tail] of span.matchAll(/(?:^|[\s;&|(])pnpm\s+([^;&|)#]+)/g)) {
          let words = tail.trim().split(/\s+/);
          let list = scripts;
          let manifest = 'package.json';
          if (['-v', '--version', '-h', '--help'].includes(words[0])) continue;
          // `pnpm --filter <one package name> <script>` is compared with that package.
          if ((words[0] === '--filter' || words[0] === '-F') && /^(@[\w-]+\/)?[\w-]+$/.test(words[1] ?? '')) {
            const own = packages.get(words[1]);
            if (!own) { statements++; bad('pnpm', `no package.json is named "${words[1]}"`); continue; }
            [manifest, list] = own;
            words = words.slice(2);
          }
          if (words[0]?.startsWith('-')) { cannot(`"pnpm ${words[0]}": a flag before the script name`); continue; }
          const ran = words[0] === 'run';
          const name = ran ? words[1] : words[0];
          if (!/^[a-z][\w:-]*$/.test(name ?? '') || (!ran && PNPM_OWN.has(name))) continue;
          statements++;
          if (!list) cannot(`pnpm ${name}: ${manifest} is missing or cannot be read`);
          else if (!list.includes(name)) bad('pnpm', `${manifest} has no script "${name}"`);
        }
        for (const [, rest] of span.matchAll(/docker compose\s+(.*?)(?=docker compose|$)/g)) {
          const { names, why } = composeCommand(rest);
          if (why) cannot(why);
          for (const name of names ?? []) {
            statements++;
            if (compose.error) cannot(`service ${name}: ${compose.error}`);
            else if (!compose.services.has(name)) bad('service', `the project's Compose files have no service "${name}"`);
          }
        }
      }
      // A row of a settings table: | `NAME` | ... | `default` | (several names and values go in order).
      if (fence !== null || column < 1 || /^\|[\s:|-]+\|\s*$/.test(line)) return;
      const names = [...(cells[1] ?? '').matchAll(/`([A-Z][A-Z0-9_]*)`/g)].map((m) => m[1]);
      if (!names.length) return;
      const values = [...(cells[column] ?? '').matchAll(/`([^`]*)`/g)].map((m) => m[1]);
      if (values.length !== names.length) {
        cannot(`${names.join(', ')}: ${names.length} names and ${values.length} defaults in code marks`);
        return;
      }
      names.forEach((name, n) => {
        statements++;
        const real = compose.defaults?.get(name);
        if (compose.error) cannot(`default of ${name}: ${compose.error}`);
        else if (!real) cannot(`default of ${name}: the Compose files give none; it may stand in the code or be gone`);
        else if (real.size > 1) cannot(`default of ${name}: the Compose files give several ("${[...real].join('", "')}")`);
        else if (!real.has(values[n])) bad('default', `${name} is said to be "${values[n]}", Compose has "${[...real][0]}"`);
      });
    });
  }
  for (const f of [...findings, ...unknown]) console.log(f);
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
