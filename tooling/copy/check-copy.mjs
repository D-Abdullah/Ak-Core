#!/usr/bin/env node
// Checks a project copy that make-copy.mjs wrote: links, no text of AK-Core's own process, every named path, no
// leftover folders, executable scripts, both copies of each skill, the checksum list of the design system and the
// origin note. It reads only and runs no file of the copy. It does not build the design system or run tests
// (rehearse.mjs does). A named path is found by its first folder name, so a path written without one is not seen.
// Usage: node tooling/copy/check-copy.mjs <folder> [--source <tree>] [--manifest <file>]
// Exit codes: 0 = clean; 1 = findings; 2 = usage error.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PROCESS_TEXT } from './edition/process-text.mjs';
import { checksumList, git, matcher } from './manifest.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const USAGE = 'node tooling/copy/check-copy.mjs <folder>';
// The first folder of a path that a file may name.
const TOPS = String.raw`(?:\.claude|\.codex|\.githooks|\.agents|\.github|ai|apps|libs|design|docs|scripts|tooling|agent-kit|infra)`;
// A path right after `"$ROOT"/` counts; one inside a longer path or an address does not.
const NAMED = new RegExp(String.raw`(?<![\w.@~-]|[\w.@~-]\/)(?:\./)?(${TOPS}/[\w@./*<>{}$\[\]|-]*)`, 'g');
// Files that are data for tests or made by a machine: a path in them is not a promise.
const NOT_A_GUIDE = /(\.test\.(mjs|ts)$)|(\.testkit\.ts$)|(^|\/)(tests|testdata)\/|(^|\/)(package-lock\.json|pnpm-lock\.yaml)$/;
const DESIGN = 'design/ak-default/';

/** Every file of the folder. In a Git repository what Git ignores, such as installed packages, is not part of it. */
function listFiles(root) {
  if (fs.existsSync(path.join(root, '.git'))) {
    return git(root, 'ls-files', '-z', '-co', '--exclude-standard').split('\0').filter((f) => f && fs.existsSync(path.join(root, f))).sort();
  }
  return fs.readdirSync(root, { recursive: true, withFileTypes: true }).filter((e) => !e.isDirectory())
    .map((e) => path.relative(root, path.join(e.parentPath, e.name)).split(path.sep).join('/')).sort();
}

/** The parts of a Markdown file that name things exactly: code spans and fenced blocks. */
const codeOf = (text) => [...text.matchAll(/^ *(```|~~~)[^\n]*\n[\s\S]*?^ *\1|`[^`\n]+`/gm)].map((m) => m[0]).join('\n');

function main(argv) {
  const opts = { source: path.resolve(here, '../..') };
  const rest = [];
  for (let i = 0; i < argv.length; i++) {
    if ((argv[i] === '--source' || argv[i] === '--manifest') && argv[i + 1]) opts[argv[i].slice(2)] = path.resolve(argv[++i]);
    else if (argv[i].startsWith('--')) { console.error(`unknown argument: ${argv[i]}\nUsage: ${USAGE}`); return 2; }
    else rest.push(argv[i]);
  }
  if (rest.length !== 1 || !fs.existsSync(rest[0]) || !fs.statSync(rest[0]).isDirectory()) { console.error(`Usage: ${USAGE}`); return 2; }
  const root = path.resolve(rest[0]);
  const rules = JSON.parse(fs.readFileSync(opts.manifest ?? path.join(opts.source, 'tooling/copy/manifest.json'), 'utf8')).check;

  const files = listFiles(root);
  if (!files.length) { console.error(`check-copy: ${root} holds no file`); return 1; }
  const findings = [];
  const bad = (check, at, what) => findings.push(`${check}: ${at}: ${what}`);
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

  // Links, with the checker of AK-Core, so that a changed checker in the copy cannot hide anything.
  const linked = spawnSync(process.execPath, [path.join(here, '../validators/check-references.mjs'), '--root', root], { encoding: 'utf8' });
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
  for (const { path: rel, text } of rules.mustNotContain ?? []) if (texts.get(rel)?.includes(text)) bad('folders', rel, `holds "${text}"`);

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
  const skills = path.join(opts.source, '.claude/skills');
  for (const name of fs.existsSync(skills) ? fs.readdirSync(skills) : []) {
    const [live, origin] = [`.claude/skills/${name}`, `tooling/claude/project/skills/${name}`];
    for (const dir of [live, origin]) if (!have.has(`${dir}/SKILL.md`)) bad('skills', `${dir}/SKILL.md`, 'missing');
    for (const rel of files.filter((f) => f.startsWith(`${live}/`))) {
      const twin = origin + rel.slice(live.length);
      if (!have.has(twin)) bad('skills', twin, `missing: the source of ${rel}`);
      else if (!read(twin).equals(read(rel))) bad('skills', twin, `differs from ${rel}`);
    }
  }

  const list = `${DESIGN}SHA256SUMS`;
  if (have.has(list)) {
    const sums = checksumList(files.filter((f) => f.startsWith(DESIGN) && f !== list).map((f) => [f.slice(DESIGN.length), read(f)]));
    if (sums !== read(list).toString('utf8')) bad('checksums', list, 'does not fit the files of the design system');
  }

  const changes = texts.get('ai/CHANGES-FROM-AK-CORE.md');
  if (!changes || !/commit [0-9a-f]{40}/.test(changes)) bad('origin', 'ai/CHANGES-FROM-AK-CORE.md', 'does not name the AK-Core commit');

  for (const f of findings) console.error(f);
  console.log(JSON.stringify({ check: 'copy', files: files.length, findings: findings.length }));
  return findings.length ? 1 : 0;
}

process.exitCode = main(process.argv.slice(2));
