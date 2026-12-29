#!/usr/bin/env node
// Checks a fresh project copy that make-copy.mjs wrote. It works the copy out again from AK-Core, at the same commit,
// and compares every file: none missing, added, changed or with another executable bit. So it fits a copy that nobody
// has edited yet. Then it checks the content: links, no text of AK-Core's own process, no private path or address,
// every named path, no leftover folders, the licence notice of AK-Core, executable scripts, both copies of each
// skill, the checksum list and the origin note. It changes nothing and runs no file of the copy. It does not build the
// design system or run tests (rehearse.mjs does). A named path is found by its first folder name, so a path written
// without one is not seen.
// With --own-files the copy stands beside files of the folder's owner: then only the files of the copy are checked,
// and the others are neither reported as added nor checked. If the folder is a repository, a file of the copy that Git
// ignores there gives a warning, which is not a finding: the copy is whole, but a commit would miss the file.
// Usage: node tooling/copy/check-copy.mjs <folder> [--own-files] [--source <tree>] [--manifest <file>]
// Exit codes: 0 = clean; 1 = findings; 2 = usage error.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { heldBy, routingFaults } from '../skills/routing.mjs';
import { PRIVATE_TEXT, PROCESS_TEXT } from './edition/process-text.mjs';
import { checksumList, CopyError, git, matcher, planCopy } from './manifest.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const USAGE = 'node tooling/copy/check-copy.mjs <folder>';
// The first folder of a path that a file may name.
const TOPS = String.raw`(?:\.claude|\.codex|\.githooks|\.agents|\.github|ai|apps|libs|design|docs|scripts|tooling|agent-kit|infra)`;
// A path right after `"$ROOT"/` counts; one inside a longer path or an address does not.
const NAMED = new RegExp(String.raw`(?<![\w.@~-]|[\w.@~-]\/)(?:\./)?(${TOPS}/[\w@./*<>{}$\[\]|-]*)`, 'g');
// Files that are data for tests or made by a machine: a path in them is not a promise.
const NOT_A_GUIDE = /(\.test\.(mjs|ts)$)|(\.testkit\.ts$)|(^|\/)(tests|testdata)\/|(^|\/)(package-lock\.json|pnpm-lock\.yaml)$/;
const DESIGN = 'design/ak-default/';
const ORIGIN = 'ai/CHANGES-FROM-AK-CORE.md';
// make-copy.mjs leaves this file behind only when a run did not finish.
const MARKER = 'COPY-NOT-FINISHED.txt';

/** The files that the copy must hold, worked out from the source. Throws a CopyError when the two cannot be compared. */
function planOf(source, manifest, changes) {
  const commit = changes?.match(/commit ([0-9a-f]{40})\b/)?.[1];
  if (!commit) throw new CopyError(`${ORIGIN}: does not name the AK-Core commit`);
  const head = git(source, 'rev-parse', 'HEAD').trim();
  if (commit !== head) throw new CopyError(`${ORIGIN}: made from commit ${commit}, but the source is at ${head}: check it from a clean checkout of the first`);
  if (git(source, 'status', '--porcelain', '--untracked-files=no')) throw new CopyError(`${source}: has changes that are not committed, so the copy cannot be compared with it`);
  return planCopy(source, manifest, changes.match(/\b\d{4}-\d{2}-\d{2}\b/)?.[0]).targets;
}

/** Every file of the folder. In a Git repository what Git ignores, such as installed packages, is not part of it. */
function listFiles(root) {
  if (fs.existsSync(path.join(root, '.git'))) {
    return git(root, 'ls-files', '-z', '-co', '--exclude-standard').split('\0').filter((f) => f && fs.existsSync(path.join(root, f))).sort();
  }
  return fs.readdirSync(root, { recursive: true, withFileTypes: true }).filter((e) => !e.isDirectory())
    .map((e) => path.relative(root, path.join(e.parentPath, e.name)).split(path.sep).join('/')).sort();
}

/** The paths of the copy that are there as files, in a folder that also holds other files. Never follows a link. */
function filesOfCopy(root, paths, linked) {
  return paths.filter((rel) => {
    const parts = rel.split('/');
    let at = root;
    for (const [i, part] of parts.entries()) {
      at = path.join(at, part);
      let found;
      try { found = fs.lstatSync(at); } catch { return false; }
      if (i === parts.length - 1) return !found.isDirectory();
      if (found.isSymbolicLink()) { linked(rel, parts.slice(0, i + 1).join('/')); return false; }
      if (!found.isDirectory()) return false;
    }
    return false;
  }).sort();
}

/** Warnings about files of the copy that Git ignores in the folder. A file that Git already tracks is not ignored. */
function ignoredByGit(root, files) {
  const env = Object.fromEntries(Object.entries(process.env).filter(([k]) => !k.startsWith('GIT_')));
  const r = spawnSync('git', ['-C', root, 'check-ignore', '-z', '--stdin'], { input: files.join('\0'), env, encoding: 'utf8', maxBuffer: 1 << 28 });
  // 0 = some are ignored, 1 = none; anything else is no answer.
  if (r.status === 0) return r.stdout.split('\0').filter(Boolean).map((rel) => `${rel}: is ignored by Git here, so \`git add\` leaves it out`);
  return r.status === 1 ? [] : [`Git did not say which files it ignores: ${(r.stderr || r.error?.message || '').trim()}`];
}

/** Runs the link checker on the folder or, beside own files, on a temporary folder with the files of the copy alone. */
function checkLinks(root, files, own) {
  const checker = path.join(here, '../validators/check-references.mjs');
  if (!own) return spawnSync(process.execPath, [checker, '--root', root], { encoding: 'utf8' });
  const alone = fs.mkdtempSync(path.join(os.tmpdir(), 'ak-links-'));
  try {
    for (const rel of files) {
      if (!fs.lstatSync(path.join(root, rel)).isFile()) continue;
      fs.mkdirSync(path.dirname(path.join(alone, rel)), { recursive: true });
      fs.copyFileSync(path.join(root, rel), path.join(alone, rel));
    }
    return spawnSync(process.execPath, [checker, '--root', alone], { encoding: 'utf8' });
  } finally {
    fs.rmSync(alone, { recursive: true, force: true });
  }
}

/** The parts of a Markdown file that name things exactly: code spans and fenced blocks. */
const codeOf = (text) => [...text.matchAll(/^ *(```|~~~)[^\n]*\n[\s\S]*?^ *\1|`[^`\n]+`/gm)].map((m) => m[0]).join('\n');

function main(argv) {
  const opts = { source: path.resolve(here, '../..') };
  const rest = [];
  let own = false;
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--own-files') own = true;
    else if ((argv[i] === '--source' || argv[i] === '--manifest') && argv[i + 1]) opts[argv[i].slice(2)] = path.resolve(argv[++i]);
    else if (argv[i].startsWith('--')) { console.error(`unknown argument: ${argv[i]}\nUsage: ${USAGE}`); return 2; }
    else rest.push(argv[i]);
  }
  if (rest.length !== 1 || !fs.existsSync(rest[0]) || !fs.statSync(rest[0]).isDirectory()) { console.error(`Usage: ${USAGE}`); return 2; }
  const root = path.resolve(rest[0]);
  const manifest = opts.manifest ?? path.join(opts.source, 'tooling/copy/manifest.json');
  const rules = JSON.parse(fs.readFileSync(manifest, 'utf8')).check;

  const findings = [];
  const bad = (check, at, what) => findings.push(`${check}: ${at}: ${what}`);
  const throughLink = (rel, link) => bad('files', rel, `is reached through the link ${link}`);
  let plan;
  try {
    const note = path.join(root, ORIGIN);
    const real = filesOfCopy(root, [ORIGIN], throughLink).length && fs.lstatSync(note).isFile();
    plan = planOf(opts.source, manifest, real ? fs.readFileSync(note, 'utf8') : undefined);
  } catch (e) {
    if (!(e instanceof CopyError)) throw e;
    findings.push(`origin: ${e.message}`);
  }
  const files = own ? filesOfCopy(root, [...(plan?.keys() ?? [])], throughLink) : listFiles(root);
  if (!own && !files.length) { console.error(`check-copy: ${root} holds no file`); return 1; }
  if (fs.existsSync(path.join(root, MARKER))) bad('unfinished', MARKER, 'a run of make-copy did not finish; this file says how to clear up');
  const have = new Set(files);
  const folders = new Set(files.flatMap((f) => f.split('/').slice(0, -1).map((_, i, p) => p.slice(0, i + 1).join('/'))));
  const exists = (p) => have.has(p) || folders.has(p);
  const read = (rel) => fs.readFileSync(path.join(root, rel));
  const mode = (rel) => fs.statSync(path.join(root, rel)).mode;
  const texts = new Map();
  for (const rel of files) {
    if (fs.lstatSync(path.join(root, rel)).isSymbolicLink()) { bad('folders', rel, 'a link; a copy holds real files only'); continue; }
    const data = read(rel);
    if (!data.includes(0)) texts.set(rel, data.toString('utf8'));
  }

  let added = 0;
  if (plan) {
    for (const [rel, file] of plan) {
      if (!have.has(rel)) bad('files', rel, 'missing');
      else if (fs.lstatSync(path.join(root, rel)).isSymbolicLink()) continue;
      else if (!read(rel).equals(file.data)) bad('files', rel, 'is not as AK-Core has it');
      else if (Boolean(mode(rel) & 0o111) !== file.executable) bad('files', rel, file.executable ? 'must be executable' : 'must not be executable');
    }
    for (const rel of files) if (!plan.has(rel)) { bad('files', rel, 'is not part of a copy'); added++; }
  }

  // Links, with the checker of AK-Core, so that a changed checker in the copy cannot hide anything.
  const linked = checkLinks(root, files, own);
  if (linked.status !== 0) {
    const broken = linked.stdout.split('\n').filter((l) => l.startsWith('BROKEN-LINK '));
    for (const line of broken) bad('links', line.slice('BROKEN-LINK '.length), 'broken link');
    if (!broken.length) bad('links', 'check-references.mjs', `did not run: ${linked.stderr.trim()}`);
  }

  const exempt = (rules.processTextExempt ?? []).map((e) => ({ ...e, hit: matcher([e.path]) }));
  for (const [rel, text] of texts) {
    const off = exempt.filter((e) => e.hit(rel));
    if (off.some((e) => !e.rules)) continue;
    const skip = new Set(off.flatMap((e) => e.rules));
    text.split('\n').forEach((line, i) => {
      for (const [name, re] of PROCESS_TEXT) if (!skip.has(name) && re.test(line)) bad('process text', `${rel}:${i + 1}`, `${name}: ${line.match(re)[0]}`);
    });
  }

  // Private text counts everywhere, the design system included. Only the exact made-up words of the list may stay.
  for (const [rel, text] of texts) {
    const fine = new Set((rules.privateTextAllowed ?? []).filter((a) => a.path === rel).map((a) => a.text));
    text.split('\n').forEach((line, i) => {
      for (const [name, re] of PRIVATE_TEXT) {
        for (const [found] of line.matchAll(re)) if (!fine.has(found)) bad('private text', `${rel}:${i + 1}`, `${name}: ${found}`);
      }
    });
  }

  const later = matcher(rules.createdLater ?? []);
  const notRead = matcher((rules.namedPathsExempt ?? []).map((e) => e.path));
  for (const [rel, text] of texts) {
    if (rel.startsWith(DESIGN) || NOT_A_GUIDE.test(rel) || notRead(rel)) continue;
    const here_ = path.posix.dirname(rel);
    const body = rel.endsWith('.md') ? codeOf(text) : text;
    const seen = new Set();
    for (const [, raw] of body.matchAll(NAMED)) {
      // A word with a placeholder or a pattern names no one file.
      if (/[*<>{}$[\]|]/.test(raw)) continue;
      const named = raw.replace(/[.\/-]+$/, '');
      if (seen.has(named) || !named.includes('/') && !folders.has(named)) continue;
      seen.add(named);
      // Also relative to the folder of the file, and below its "files/", where an example keeps what it adds.
      if ([named, path.posix.join(here_, named), path.posix.join(here_, 'files', named)].some(exists) || later(named)) continue;
      bad('named paths', rel, `names ${named}, which the copy does not have`);
    }
  }

  const gone = (rules.mustNotExist ?? []).map((p) => [p, matcher([p])]);
  for (const rel of files) for (const [pattern, hit] of gone) if (hit(rel)) bad('folders', rel, `must not be in a copy (${pattern})`);
  for (const folder of rules.onlyReadme ?? []) {
    for (const rel of files) if (rel.startsWith(`${folder}/`) && path.posix.basename(rel) !== 'README.md') bad('folders', rel, `${folder}/ starts with its README only`);
  }
  // A rule names a text or a pattern that the files of its path must not hold.
  for (const { path: where, text, pattern } of rules.mustNotContain ?? []) {
    const [hit, re] = [matcher([where]), pattern && new RegExp(pattern)];
    for (const [rel, body] of texts) if (hit(rel) && (re ? re.test(body) : body.includes(text))) bad('folders', rel, `holds "${text ?? pattern}"`);
  }
  // Checked on its own, so that neither a dropped rule nor a text change of the manifest can lose a licence notice.
  for (const { path: rel, sameAs } of rules.mustHold ?? []) {
    if (!have.has(rel)) bad('notice', rel, 'missing');
    else if (!read(rel).equals(fs.readFileSync(path.join(opts.source, sameAs)))) bad('notice', rel, `is not the text of ${sameAs}`);
  }

  for (const [rel, text] of texts) {
    const runs = rel.startsWith('.githooks/') || (rel.endsWith('.sh') && text.startsWith('#!'));
    if (runs && !(mode(rel) & 0o111)) bad('executable', rel, 'is not executable');
  }
  const settings = texts.get('.claude/settings.json');
  if (settings) {
    try { JSON.parse(settings); } catch { bad('settings', '.claude/settings.json', 'is not valid JSON'); }
    for (const [, hook] of settings.matchAll(/\$CLAUDE_PROJECT_DIR\\?"?\/([\w./-]+)/g)) {
      if (!have.has(hook)) bad('named paths', '.claude/settings.json', `runs ${hook}, which the copy does not have`);
      else if (hook.endsWith('.sh') && !(mode(hook) & 0o111)) bad('executable', hook, 'a hook of settings.json that is not executable');
    }
  }

  // Every skill of AK-Core is there, and the copy in use equals its source.
  for (const agent of ['.claude', '.agents']) {
    const skills = path.join(opts.source, agent, 'skills');
    for (const entry of fs.existsSync(skills) ? fs.readdirSync(skills, { withFileTypes: true }) : []) {
      if (!entry.isDirectory()) continue;
      const [live, origin] = [`${agent}/skills/${entry.name}`, `tooling/claude/project/skills/${entry.name}`];
      for (const dir of [live, origin]) if (!have.has(`${dir}/SKILL.md`)) bad('skills', `${dir}/SKILL.md`, 'missing');
      for (const rel of files.filter((f) => f.startsWith(`${live}/`))) {
        const twin = origin + rel.slice(live.length);
        if (!have.has(twin)) bad('skills', twin, `missing: the source of ${rel}`);
        else if (!read(twin).equals(read(rel))) bad('skills', twin, `differs from ${rel}`);
      }
    }
  }

  // The table that leads to a skill without its name fits what this copy holds.
  const guide = texts.get('CLAUDE.md');
  if (guide !== undefined) for (const f of routingFaults(guide, heldBy([...texts.keys()], (rel) => texts.get(rel)))) bad('routing', 'CLAUDE.md', f);

  const list = `${DESIGN}SHA256SUMS`;
  if (have.has(list)) {
    const sums = checksumList(files.filter((f) => f.startsWith(DESIGN) && f !== list).map((f) => [f.slice(DESIGN.length), read(f)]));
    if (sums !== read(list).toString('utf8')) bad('checksums', list, 'does not fit the files of the design system');
  }

  if (own && fs.existsSync(path.join(root, '.git'))) for (const w of ignoredByGit(root, files)) console.error(`warning: ${w}`);
  for (const f of findings) console.error(f);
  if (added) console.error('If the files that are not part of a copy are your own, run again with --own-files.');
  console.log(JSON.stringify({ check: 'copy', files: files.length, findings: findings.length }));
  return findings.length ? 1 : 0;
}

process.exitCode = main(process.argv.slice(2));
