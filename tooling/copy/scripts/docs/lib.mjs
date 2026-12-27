// What the document scripts share: arguments, the kinds table, listing files and reading Markdown.
// It writes nothing and knows nothing about one particular project.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

/** A wrong command line: the scripts turn it into exit code 2. */
export class Usage extends Error {}

/** Reads `--name value` options and `--name` flags; everything else is positional. */
export function parseArgs(argv, { options = [], flags = [] } = {}) {
  const opts = {};
  const rest = [];
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (!a.startsWith('--')) rest.push(a);
    else if (flags.includes(a.slice(2))) opts[a.slice(2)] = true;
    else if (options.includes(a.slice(2)) && argv[i + 1] !== undefined && !argv[i + 1].startsWith('--')) opts[a.slice(2)] = argv[++i];
    else throw new Usage(`unknown argument or missing value: ${a}`);
  }
  opts.root = path.resolve(opts.root ?? process.cwd());
  return { opts, rest };
}

/** Runs a script's main function and maps usage errors to exit code 2. */
export function run(main, usage) {
  try {
    process.exitCode = main(process.argv.slice(2)) ?? 0;
  } catch (e) {
    if (!(e instanceof Usage)) throw e;
    console.error(`${e.message}\nUsage: ${usage}`);
    process.exitCode = 2;
  }
}

/** The one table that says where each kind of file goes. */
export const loadTable = () => JSON.parse(fs.readFileSync(new URL('./kinds.json', import.meta.url), 'utf8'));

/** True when `rel` starts with one of the folder prefixes. */
export const under = (rel, prefixes) => prefixes.some((p) => rel.startsWith(p));

// Folders that hold other people's code or build output.
const SKIP = new Set(['.git', 'node_modules', 'dist', 'coverage', '.nx', '.angular', '.expo']);

/**
 * Lists files below `root` as forward-slash relative paths. With `gitIgnore`, what Git ignores is left out.
 * A link is listed, never followed.
 */
export function listFiles(root, { gitIgnore = true } = {}) {
  const ignored = new Set();
  if (gitIgnore) {
    // GIT_* variables of a hook would point Git at another repository.
    const env = Object.fromEntries(Object.entries(process.env).filter(([k]) => !k.startsWith('GIT_')));
    const asked = spawnSync('git', ['ls-files', '-z', '--others', '--ignored', '--exclude-standard', '--directory'], { cwd: root, env, encoding: 'utf8', maxBuffer: 1 << 28 });
    if (asked.status === 0) for (const p of asked.stdout.split('\0')) ignored.add(p);
  }
  const out = [];
  const walk = (dir) => {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      const abs = path.join(dir, e.name);
      const rel = path.relative(root, abs).split(path.sep).join('/');
      if (e.isDirectory()) {
        if (!SKIP.has(e.name) && !ignored.has(`${rel}/`)) walk(abs);
      } else if (!ignored.has(rel)) out.push(rel);
    }
  };
  walk(root);
  return out.sort();
}

/** Reads a file of the project as lines. */
export const readLines = (root, rel) => fs.readFileSync(path.join(root, rel), 'utf8').split(/\r?\n/);

/** The same lines with fenced code blocks emptied, so that line numbers stay true. */
export function withoutFences(lines) {
  let fence = null;
  return lines.map((line) => {
    const m = line.match(/^\s*(`{3,}|~{3,})/);
    if (fence) {
      if (m && m[1][0] === fence[0] && m[1].length >= fence.length) fence = null;
      return '';
    }
    if (m) { fence = m[1]; return ''; }
    return line;
  });
}

/** The anchor that a Markdown heading gets on GitHub. */
export const anchor = (heading) => heading.trim().toLowerCase()
  .replace(/<[^>]+>/g, '').replace(/[`*~]/g, '')
  .replace(/[^\p{L}\p{N}\s_-]/gu, '').replace(/\s/g, '-');

/** Every anchor of a document, with the numbering that repeated headings get. */
export function anchorsOf(lines) {
  const set = new Set();
  const seen = new Map();
  for (const line of withoutFences(lines)) {
    const h = line.match(/^#{1,6}\s+(.*?)\s*#*\s*$/);
    if (h) {
      const a = anchor(h[1]);
      const n = seen.get(a) ?? 0;
      seen.set(a, n + 1);
      set.add(n ? `${a}-${n}` : a);
    }
    for (const t of line.matchAll(/<a\s+(?:id|name)="([^"]+)"/g)) set.add(t[1]);
  }
  return set;
}

/**
 * The links of a document that point inside the project: `{ line, file, hash }`, with `file` relative to the
 * root ('' for the document itself). A target outside the root is returned with `outside: true`.
 */
export function localLinks(rel, lines) {
  const out = [];
  withoutFences(lines).forEach((raw, i) => {
    const line = raw.replace(/`[^`]*`/g, '');
    const targets = [
      ...[...line.matchAll(/\]\(\s*(<[^>]*>|[^()\s]*(?:\([^()\s]*\))?[^()\s]*)(?:\s+"[^"]*")?\s*\)/g)].map((m) => m[1]),
      ...[...line.matchAll(/^\s*\[[^\]]+\]:\s*(<[^>]*>|\S+)/g)].map((m) => m[1]),
    ];
    for (let t of targets) {
      t = t.replace(/^<|>$/g, '');
      if (!t || /^[a-z][a-z0-9+.-]*:/i.test(t)) continue;
      const [file, hash = ''] = t.split('#');
      let decoded = file;
      try { decoded = decodeURIComponent(file); } catch { /* a stray % is part of the name */ }
      const target = !decoded ? '' : path.posix.normalize(decoded.startsWith('/') ? decoded.slice(1) : path.posix.join(path.posix.dirname(rel), decoded)).replace(/\/$/, '');
      out.push({ line: i + 1, file: target, hash, text: t, outside: target === '..' || target.startsWith('../') });
    }
  });
  return out;
}

/** A name made safe for a file: lower case English letters, digits and dashes. */
export const slugOf = (title) => title.normalize('NFKD').replace(/[̀-ͯ]/g, '').toLowerCase()
  .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60).replace(/-+$/, '');

/** Escapes text for use inside a regular expression. */
export const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** The ID that a line of a requirement document defines: a table row, a heading or a list item that starts with one. */
export function definedIn(line, pattern) {
  return line.match(new RegExp(`^\\s*(?:\\|\\s*|#{1,6}\\s+|[-*+]\\s+|\\d+\\.\\s+)[*\`_]*(${pattern})[*\`_]*(?=\\s*(\\||:|\\s|$|\\.\\s|\\)))`))?.[1];
}

/** Matches an ID as a whole word, so that it is not found inside a longer number or a numbered part of itself. */
export const idRe = (id) => new RegExp(`(?<![A-Za-z0-9_-])${escapeRe(id)}(?![A-Za-z0-9_]|[-.]\\d)`);

/** Why `rel` cannot be created in `root`, or null. Names that differ only in case count as the same file. */
export function clashOf(root, rel) {
  let dir = root;
  const parts = rel.split('/');
  for (let i = 0; i < parts.length; i++) {
    const last = i === parts.length - 1;
    const names = fs.readdirSync(dir);
    const found = names.includes(parts[i]) ? parts[i] : names.find((n) => n.toLowerCase() === parts[i].toLowerCase());
    if (found === undefined) return null;
    const at = parts.slice(0, i).concat(found).join('/');
    const stat = fs.lstatSync(path.join(dir, found));
    if (stat.isSymbolicLink()) return `${at} is a link`;
    if (last || !stat.isDirectory()) return `${at} already exists`;
    if (found !== parts[i]) return `${at}/ differs only in case from ${parts[i]}/`;
    dir = path.join(dir, found);
  }
  return null;
}
