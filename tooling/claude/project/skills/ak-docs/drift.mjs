#!/usr/bin/env node
// Compares what documents say with what the project holds. It reads only, and it checks five kinds of statement that
// stand in code marks: a path, a script of `node` or `bash`, a pnpm script, a service of `docker compose`, and the
// default of a setting in a table row. It does not judge a sentence: a clean run is not a true document.
// Usage (from the project root): node .claude/skills/ak-docs/drift.mjs [--root <dir>] [<document.md>...]
// Without documents it reads those that say what is there now, not requirements, plans, standards or received files.
// A line with <!-- drift-ignore --> is left out: for a line that names something on purpose that is not there.
// Exit codes: 0 = no finding; 1 = findings; 2 = it could not run, or there was nothing to check.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const PRESENT = /^(README\.md|AGENTS\.md|CLAUDE\.md|(apps|libs|infra|scripts)\/.*\.md|docs\/README\.md|docs\/(05|06|07|08|10|11|12|13|14)-[^/]*\/.*\.md)$/;
const TOP = /^(\.\/)?(apps|libs|scripts|tooling|infra|docs|design|ai|private|\.claude|\.github|\.githooks)\//;
const BUILTIN = new Set(['add', 'approve-builds', 'audit', 'ci', 'config', 'create', 'dedupe', 'deploy', 'dlx', 'env', 'exec', 'fetch', 'import', 'init', 'install', 'i', 'licenses', 'link', 'list', 'ls', 'outdated', 'pack', 'patch', 'prune', 'publish', 'rebuild', 'remove', 'run', 'setup', 'store', 'update', 'up', 'why', 'version']);
// Flags of `docker compose <command>` that take no value. After any other flag the service is not guessed.
const BARE = new Set(['--rm', '--build', '--wait', '-d', '--detach', '-T', '--no-color', '--no-deps', '-f', '--follow', '--volumes']);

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

  const scripts = there('package.json') ? Object.keys(JSON.parse(read('package.json')).scripts ?? {}) : null;
  const composeFiles = files.filter((f) => /(^|\/)[^/]*compose[^/]*\.ya?ml$/.test(f) && there(f));
  const services = new Set();
  const defaults = new Map();
  for (const file of composeFiles) {
    let inside = false;
    for (const line of read(file).split('\n')) {
      if (/^\S/.test(line)) inside = line.startsWith('services:');
      const service = inside && line.match(/^ {2}([\w-]+):\s*$/);
      if (service) services.add(service[1]);
      for (const [, name, value] of line.matchAll(/\$\{([A-Z][A-Z0-9_]*):-([^}]*)\}/g)) {
        if (!defaults.has(name)) defaults.set(name, new Set());
        defaults.get(name).add(value);
      }
    }
  }

  const ignored = (rel) => {
    try { git('check-ignore', '-q', '--', rel); return true; } catch { return false; }
  };
  let statements = 0;
  const findings = [];
  for (const doc of documents) {
    const found = (rel) => [rel, path.posix.join(path.posix.dirname(doc), rel)].some((p) => there(p));
    let fence = null;
    read(doc).split('\n').forEach((line, i) => {
      const mark = line.match(/^\s*(```|~~~)\s*(.*)$/);
      if (mark) { fence = fence === null ? mark[2] : null; return; }
      if (line.includes('<!-- drift-ignore -->') || fence?.includes('example')) return;
      const spans = fence === null ? [...line.matchAll(/`([^`]+)`/g)].map((m) => m[1]) : [line];
      const bad = (kind, what) => findings.push(`${doc}:${i + 1}: ${kind}: ${what}`);
      for (const span of spans) {
        for (const [, , script] of span.matchAll(/(^|[\s;&|(])(?:node|bash|sh)\s+((?:\.{1,2}\/)?[\w.@-]+(?:\/[\w.@-]+)*\.(?:mjs|cjs|js|sh))\b/g)) {
          if (/(^|\/)(dist|node_modules)\//.test(script)) continue;
          statements++;
          if (!found(script)) bad('script', `${script} is not there`);
        }
        // A path alone in its code mark; a word of a command is the business of the line above.
        const word = span.replace(/(#|:\d).*$/, '').replace(/[.,;]$/, '');
        if (TOP.test(word) && !/[\s<>{}*$"'()|=…]|\.\.\./.test(word) && !/(^|\/)(dist|node_modules)(\/|$)/.test(word)) {
          statements++;
          if (!found(word) && !ignored(word)) bad('path', `${word} is not there`);
        }
        if (scripts) {
          for (const [, name] of span.matchAll(/(?:^|[\s;&|(])pnpm\s+(?:run\s+)?([a-z][\w:-]*)/g)) {
            if (BUILTIN.has(name)) continue;
            statements++;
            if (!scripts.includes(name)) bad('pnpm', `package.json has no script "${name}"`);
          }
        }
        for (const [, rest] of span.matchAll(/docker compose\s+(?:up|run|logs|exec|restart|stop|build)\b([^`;&|#)]*)/g)) {
          for (const token of rest.trim().split(/\s+/).filter(Boolean)) {
            if (token.startsWith('-')) { if (BARE.has(token)) continue; break; }
            if (/^[a-z][\w-]*$/.test(token) && services.size) {
              statements++;
              if (!services.has(token)) bad('service', `no compose file has a service "${token}"`);
            }
            break;
          }
        }
      }
      // A row of a settings table: | `NAME` | `default` | ... (several names and values go in order).
      const cells = line.split('|').map((c) => c.trim());
      if (fence === null && cells.length > 3 && cells[0] === '') {
        const names = [...cells[1].matchAll(/`([A-Z][A-Z0-9_]+)`/g)].map((m) => m[1]);
        const values = [...cells[2].matchAll(/`([^`]*)`/g)].map((m) => m[1]);
        if (names.length && names.length === values.length) {
          names.forEach((name, n) => {
            const real = defaults.get(name);
            if (!real) return;
            statements++;
            if (!real.has(values[n])) bad('default', `${name} is said to be "${values[n]}", compose has "${[...real].join('" and "')}"`);
          });
        }
      }
    });
  }
  for (const f of findings) console.log(f);
  console.log(JSON.stringify({ documents: documents.length, statements, findings: findings.length }));
  if (!statements) return fail('no statement of the five kinds was found, so nothing was compared');
  return findings.length ? 1 : 0;
}

function fail(message) {
  console.error(`drift: ${message}`);
  return 2;
}

process.exitCode = main(process.argv.slice(2));
