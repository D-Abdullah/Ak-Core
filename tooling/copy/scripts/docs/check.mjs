#!/usr/bin/env node
// Checks where the documents of a project lie and what they point at. It reads only. It does not judge what a
// document says, and it does not know the plan (status, waves, what waits for what).
//   place    a document outside its place
//   index    a document that the index does not lead to
//   links    a Markdown link or anchor that leads nowhere
//   served   documents in a served folder or a container image
//   private  private papers that Git would keep
//   history  a reference to the history of the template this project was made from
// Usage (from the project root): node scripts/docs/check.mjs [--root <dir>] [--only place,index,...]
// Exit codes: 0 = clean; 1 = findings; 2 = usage error, or the folder is not a project with this tree.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { Usage, anchorsOf, escapeRe, listFiles, loadTable, localLinks, parseArgs, readLines, run, under } from './lib.mjs';

const DOCUMENT = /\.(md|mdx|markdown|rst|adoc|rtf|docx?|dotx?|odt|pdf|pptx?|xlsx?|ods|epub|pages|numbers)$/i;
const TEXT = /\.(md|mdx|markdown|txt|json|jsonc|ya?ml|toml|[cm]?[jt]s|sh|py|html|conf)$|(^|\/)(Dockerfile[^/]*|Caddyfile|\.gitignore)$/i;
const DOCKERFILE = /(^|\/)(Dockerfile(\.[^/]+)?|[^/]+\.Dockerfile)$/i;
const CHECKS = ['place', 'index', 'links', 'served', 'private', 'history'];

const glob = (prefix) => new RegExp(`^${prefix.split('*').map(escapeRe).join('[^/]+')}`);

/** A document belongs under docs/ in a numbered folder, or in one of the few other homes. */
function checkPlace(ctx) {
  const { table, files, report } = ctx;
  const singles = Object.values(table.kinds).filter((k) => !k.id && k.path);
  const byName = new Map(singles.map((k) => [path.posix.basename(k.path).toLowerCase(), k.path]));
  // Items whose file name starts with their ID. Folder items (round, phase, feature) are all README.md.
  const byId = Object.values(table.kinds).filter((k) => k.id && k.path.startsWith('{id}') && k.path.endsWith('.md') && !k.apps)
    .map((k) => ({ re: new RegExp(`^${escapeRe(k.id.prefix)}\\d{${k.id.width},}[-.]`), dir: `${k.dir}/` }));
  for (const rel of files) {
    const parts = rel.split('/');
    const name = parts.at(-1);
    if (under(rel, table.reference) || under(rel, table.asReceived) || table.unlisted.includes(rel)) continue;
    if (parts[0] === 'docs') {
      if (parts.length === 2 && name !== 'README.md') report('place', rel, 'a file sits in a numbered folder of docs/, not beside the index');
      else if (parts.length > 2 && !table.docsFolders.includes(parts[1])) report('place', rel, `docs/${parts[1]}/ is not a folder of the tree; move the file, or add the folder to scripts/docs/kinds.json`);
    } else if (under(rel, table.documentFolders)) {
      continue;
    } else if (name !== 'README.md' && !(parts.length === 1 && table.rootDocuments.includes(name)) && (DOCUMENT.test(name) || (parts.length === 1 && /\.txt$/i.test(name)))) {
      report('place', rel, 'a document belongs under docs/ (or design/, private/, ai/); a code folder holds its README only');
      continue;
    }
    if (!/\.md$/i.test(name) || name === 'README.md') continue;
    const home = byName.get(name.toLowerCase());
    if (home && rel !== home) report('place', rel, `this document belongs at ${home}`);
    const item = byId.find((i) => i.re.test(name));
    if (item && !rel.startsWith(item.dir)) report('place', rel, `this item belongs under ${item.dir}`);
  }
}

/** Every document is reached from the index: directly, through a folder page, or from the page of its own item. */
function checkIndex(ctx) {
  const { table, files, links, report } = ctx;
  const exists = new Set(files);
  const targets = (rel) => links(rel).filter((l) => l.file && !l.outside).map((l) => (exists.has(`${l.file}/README.md`) ? `${l.file}/README.md` : l.file)).filter((t) => exists.has(t));
  const isPage = (rel) => path.posix.basename(rel) === 'README.md';
  const direct = targets(table.index);
  const listed = new Set([table.index, ...direct]);
  // A folder page named by the index lists anything; a page further down lists only what lies beside or below it.
  for (const page of direct.filter(isPage)) for (const t of targets(page)) listed.add(t);
  const queue = [...listed].filter(isPage);
  const seen = new Set();
  while (queue.length) {
    const page = queue.pop();
    if (seen.has(page)) continue;
    seen.add(page);
    const dir = `${path.posix.dirname(page)}/`;
    for (const t of targets(page)) {
      if (!t.startsWith(dir)) continue;
      listed.add(t);
      if (isPage(t)) queue.push(t);
    }
  }
  for (const rel of files) {
    if (!rel.startsWith('docs/') || !/\.(md|mdx|pdf|docx)$/i.test(rel) || under(rel, table.reference) || under(rel, table.asReceived) || table.unlisted.includes(rel)) continue;
    if (!listed.has(rel)) report('index', rel, `not in the index: ${table.index} or its folder page must link it`);
  }
  // Items that live beside the code, such as modules, are listed in the index of their folder.
  for (const kind of Object.values(table.kinds)) {
    if (!kind.index || kind.dir.startsWith('docs/') || !exists.has(kind.index)) continue;
    const named = new Set(targets(kind.index));
    const item = new RegExp(`^${escapeRe(kind.dir)}/[^/]+/README\\.md$`);
    for (const rel of files) if (item.test(rel) && !named.has(rel)) report('index', rel, `not in the index: ${kind.index} must link it`);
  }
}

function checkLinks(ctx) {
  const { root, table, files, links, report } = ctx;
  const anchors = new Map();
  for (const rel of files) {
    if (!/\.md$/i.test(rel) || under(rel, table.asReceived)) continue;
    for (const l of links(rel)) {
      const at = `${rel}:${l.line}`;
      const target = l.file || rel;
      const full = path.join(root, target);
      if (l.outside) report('links', at, `${l.text} leaves the project`);
      else if (!fs.existsSync(full)) report('links', at, `${l.text} does not exist`);
      else if (target.startsWith(table.private) && target !== `${table.private}README.md`) report('links', at, `${l.text} points at a private paper that others do not have`);
      else if (l.hash && /\.md$/i.test(target)) {
        if (!anchors.has(target)) anchors.set(target, anchorsOf(readLines(root, target)));
        if (!anchors.get(target).has(l.hash)) report('links', at, `${l.text} has no such heading`);
      }
    }
  }
}

/** True when a .dockerignore leaves the folder out: the last rule that names it wins. */
function ignores(rules, folder) {
  let out = false;
  for (const rule of rules) {
    const no = rule.startsWith('!');
    const p = rule.replace(/^!/, '').replace(/^\//, '').replace(/\/(\*\*)?$/, '');
    if (p === folder || p === `**/${folder}` || p === '*' || p === '**') out = !no;
  }
  return out;
}

/** Looks at served folders and at what each Dockerfile copies. The build context is taken to be the root. */
function checkServed(ctx) {
  const { root, table, report } = ctx;
  const served = table.served.map(glob);
  const closed = ['docs', table.private.replace(/\/$/, '')];
  const everything = listFiles(root, { gitIgnore: false });
  for (const rel of everything) {
    if (served.some((re) => re.test(rel)) && !table.servedAllow.some((a) => rel.startsWith(a))) {
      const full = path.join(root, rel);
      if (fs.lstatSync(full).isSymbolicLink()) {
        let to = '..';
        try { to = path.relative(fs.realpathSync(root), fs.realpathSync(full)).split(path.sep).join('/'); } catch { /* a broken link is as bad */ }
        if (to.startsWith('..') || closed.some((c) => to === c || to.startsWith(`${c}/`))) report('served', rel, 'a served link leads to documents, private papers or out of the project');
      } else if (DOCUMENT.test(rel)) report('served', rel, 'a document lies in a served folder');
    }
    if (!DOCKERFILE.test(rel) || rel.endsWith('.dockerignore')) continue;
    const ignoreFile = [`${rel}.dockerignore`, '.dockerignore'].find((f) => fs.existsSync(path.join(root, f)));
    const rules = ignoreFile ? readLines(root, ignoreFile).map((l) => l.trim()).filter((l) => l && !l.startsWith('#')) : [];
    const joined = fs.readFileSync(path.join(root, rel), 'utf8').replace(/\\\r?\n/g, ' ');
    for (const line of joined.split(/\r?\n/)) {
      const m = line.match(/^\s*(?:COPY|ADD)\s+(.*)$/i);
      if (!m || /--from=/.test(m[1])) continue;
      let args = m[1].replace(/--\S+\s+/g, '').trim();
      if (args.startsWith('[')) {
        try { args = JSON.parse(args); } catch { args = []; }
      } else args = args.split(/\s+/);
      for (const source of args.slice(0, -1)) {
        const s = source.replace(/^(\.\/|\/)+/, '').replace(/\/+$/, '');
        if (s === '' || s === '.' || s === '*') {
          const open = closed.filter((c) => !ignores(rules, c));
          if (open.length) report('served', rel, `copies the whole project, and ${ignoreFile ?? '.dockerignore (missing)'} does not leave out: ${open.join(', ')}`);
        } else if (closed.some((c) => s === c || s.startsWith(`${c}/`)) || /\.(md|pdf|docx?|xlsx?|pptx?)$/i.test(s)) report('served', rel, `copies documents into the image: ${source}`);
      }
    }
  }
}

function checkPrivate(ctx) {
  const { root, table, report } = ctx;
  const dir = table.private.replace(/\/$/, '');
  if (!fs.existsSync(path.join(root, dir))) return;
  const own = path.join(root, dir, '.gitignore');
  if (!fs.existsSync(own) || !fs.readFileSync(own, 'utf8').split(/\r?\n/).includes('*')) report('private', `${dir}/.gitignore`, 'must hold a line "*" so that Git ignores private papers');
  const env = Object.fromEntries(Object.entries(process.env).filter(([k]) => !k.startsWith('GIT_')));
  const git = spawnSync('git', ['-C', root, 'ls-files', '-z', '--', dir], { env, encoding: 'utf8' });
  if (git.status !== 0) return;
  for (const rel of git.stdout.split('\0').filter(Boolean)) {
    if (rel !== `${dir}/README.md` && rel !== `${dir}/.gitignore`) report('private', rel, 'a private paper is kept by Git');
  }
}

function checkHistory(ctx) {
  const { root, table, files, report } = ctx;
  const patterns = table.history.map((p) => new RegExp(p));
  for (const rel of files) {
    if (!TEXT.test(rel) || table.historyExempt.includes(rel) || under(rel, table.asReceived) || fs.lstatSync(path.join(root, rel)).isSymbolicLink()) continue;
    readLines(root, rel).forEach((line, i) => {
      const hit = patterns.find((re) => re.test(line));
      if (hit) report('history', `${rel}:${i + 1}`, `refers to the history of the template: ${line.match(hit)[0]}`);
    });
  }
}

run((argv) => {
  const { opts, rest } = parseArgs(argv, { options: ['root', 'only'], flags: ['preview'] });
  if (rest.length) throw new Usage(`unknown argument: ${rest[0]}`);
  const only = opts.only ? opts.only.split(',') : CHECKS;
  if (only.some((c) => !CHECKS.includes(c))) throw new Usage(`--only takes ${CHECKS.join(', ')}`);
  const table = loadTable();
  if (!fs.existsSync(path.join(opts.root, table.index))) {
    console.error(`${table.index} is missing: is ${opts.root} the project root?`);
    return 2;
  }
  const files = listFiles(opts.root).filter((f) => !(f.startsWith(table.private) && f !== `${table.private}README.md`) && !f.startsWith('.scratch/'));
  const cache = new Map();
  const links = (rel) => {
    if (!cache.has(rel)) cache.set(rel, fs.existsSync(path.join(opts.root, rel)) ? localLinks(rel, readLines(opts.root, rel)) : []);
    return cache.get(rel);
  };
  let findings = 0;
  const report = (check, at, message) => { findings++; console.error(`${check}: ${at}: ${message}`); };
  const ctx = { root: opts.root, table, files, links, report };
  const all = { place: checkPlace, index: checkIndex, links: checkLinks, served: checkServed, private: checkPrivate, history: checkHistory };
  for (const name of only) all[name](ctx);
  console.log(JSON.stringify({ files: files.length, checks: only.length, findings }));
  return findings ? 1 : 0;
}, 'node scripts/docs/check.mjs [--root <dir>] [--only place,index,links,served,private,history]');
