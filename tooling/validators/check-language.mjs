#!/usr/bin/env node
// AK-Core language check (no dependencies; Node >= 22). The repository is English: Arabic letters are allowed only as
// product content of the design system, in samples and test data, and in history that exists already.
// Usage: node tooling/validators/check-language.mjs [--base <ref>]      default base: origin/main
//        node tooling/validators/check-language.mjs --all                  no base: see "Without a base"
//        node tooling/validators/check-language.mjs --text <file>...    whole files, no allow list: the title and body
//                                                                       of a pull request, or release notes
// Checks, since the merge base with the base:
//   1. every added or changed line: working tree with untracked files, staged content, and HEAD. A line that the file
//      held already is not a fault. A file in check-language.allow.json may hold Arabic;
//   2. in an allowed code file, every added comment: it fails when it has more Arabic than Latin letters on its line;
//   3. the name of every new or renamed file, every commit message in <base>..HEAD, and the branch name. No allow list.
// Without a base (--all, or no --base in a repository that has no remote and no origin/main): every tracked and
// untracked file, the staged content, HEAD and every commit message of HEAD. An old line then counts like a new one.
// Not looked at: other branches, and the content of files in older commits. The output says so (NO BASE).
// A history that is not complete is exit 2: a shallow clone without a base, or with a base whose way to HEAD is cut; and
// a HEAD that cannot be read, unless it is a new branch in a repository that holds no commit at all.
// Limits: UTF-8 only. Binary files are checked by name only, and so are files whose name says that they hold a secret.
// Not found: Arabic as HTML entities, and Arabic that one commit adds and a later commit of the same branch removes.
// Exit codes: 0 = clean; 1 = findings; 2 = usage error, unknown base, or nothing to check.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

class CheckError extends Error {}
const fail = (msg) => { throw new CheckError(msg); };

const ALLOW_FILE = 'tooling/validators/check-language.allow.json';
// Letters of Arabic, Supplement, Extended-B, Extended-A and both Presentation Forms blocks; not digits or punctuation.
const ARABIC = /[\p{L}&&[\u0600-\u06FF\u0750-\u077F\u0870-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]]/gv;
const LATIN = /\p{Script=Latin}/gu;
const count = (s, re) => s.match(re)?.length ?? 0;
const hasArabic = (s) => count(s, ARABIC) > 0;
const SECRET_FILE = /(^|\/)(\.env[^/]*|\.netrc|\.npmrc|\.git-credentials|\.pgpass|id_(rsa|ed25519|ecdsa))$|\.(env|pem|key|p12|pfx|agekey)$|credentials\.json$/i;

const clean = (s) => s.replace(/[\p{Cc}\p{Cf}]/gu, ' ').trim();
const excerpt = (s) => [...clean(s)].slice(0, 60).join('');
const linesOf = (text) => text.split(/\r?\n/);

// The comment text of each line. A marker inside quotes that close on the same line does not count, nor does one that
// follows a letter, a star or a colon (`https://`, `image/*`), or `${...}` (a path in a template string).
const CODE = /\.(ts|tsx|mjs|js|css|sh|py|html|tpl)$/;
const QUOTED = String.raw`"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'`;
const HASH = new RegExp(String.raw`${QUOTED}|(?<=^|\s)#`, 'g');
const SLASH = new RegExp(String.raw`${QUOTED}|${'`'}(?:\\.|[^${'`'}\\])*${'`'}|<!--|(?<=^|[\s;,(){}>])(?<!\$\{[^{}]*\})(?://|/\*)`, 'g');
const commentsOf = (lines, rel) => {
  const marker = /\.(sh|py)$/.test(rel) ? HASH : SLASH;
  let end = null;
  return lines.map((line) => {
    const parts = [];
    for (let pos = 0; ;) {
      if (end) {
        const close = line.indexOf(end, pos);
        parts.push(line.slice(pos, close < 0 ? undefined : close));
        if (close < 0) break;
        pos = close + end.length; end = null;
      }
      marker.lastIndex = pos;
      const m = marker.exec(line);
      if (!m) break;
      pos = marker.lastIndex;
      if (m[0] === '//' || m[0] === '#') { parts.push(line.slice(pos)); break; }
      if (m[0] === '/*') end = '*/'; else if (m[0] === '<!--') end = '-->';
    }
    return parts;
  });
};

const readAllowList = (root) => {
  const file = path.join(root, ALLOW_FILE);
  if (!fs.existsSync(file)) return () => false;
  let entries;
  try { entries = JSON.parse(fs.readFileSync(file, 'utf8')).allowed; } catch { fail(`${ALLOW_FILE} is not valid JSON`); }
  if (!Array.isArray(entries)) fail(`${ALLOW_FILE}: allowed must be a list`);
  const patterns = entries.map((e) => {
    if (typeof e?.path !== 'string' || !e.path || typeof e.reason !== 'string' || !e.reason.trim()) fail(`${ALLOW_FILE}: each entry needs a path and a reason`);
    // `*` stays inside one folder; `**` crosses folders.
    return new RegExp(`^${e.path.split(/(\*\*|\*)/).map((p) => (p === '**' ? '.*' : p === '*' ? '[^/]*' : p.replace(/[.+?^${}()|[\]\\]/g, '\\$&'))).join('')}$`);
  });
  return (rel) => patterns.some((re) => re.test(rel));
};

const checkText = (files) => {
  if (!files.length) fail('--text needs at least one file');
  const findings = [];
  for (const file of files) {
    let text;
    try { text = new TextDecoder('utf-8', { fatal: true }).decode(fs.readFileSync(file)); } catch (e) { fail(`cannot read ${clean(file)} as UTF-8 text (${e.code ?? e.name})`); }
    if (text.includes('\0')) fail(`${clean(file)} is not a text file`);
    linesOf(text).forEach((l, i) => { if (hasArabic(l)) findings.push(`ARABIC-TEXT ${clean(file)}:${i + 1} ${excerpt(l)}`); });
  }
  return { findings, summary: { textFilesChecked: files.length } };
};

// `base` null means no base on request. With `optional`, a missing base is none when there is no remote to give it.
const checkBranch = (base, optional) => {
  // Inherited GIT_* variables (GIT_DIR, GIT_INDEX_FILE) could point git at another repository.
  const env = Object.fromEntries(Object.entries(process.env).filter(([k]) => !k.startsWith('GIT_')));
  let root = process.cwd();
  const run = (a, input) => spawnSync('git', ['--no-replace-objects', '-c', 'i18n.logOutputEncoding=UTF-8', '-C', root, ...a], { input, env, maxBuffer: 2 ** 30 });
  const git = (a, input) => {
    const r = run(a, input);
    if (r.status !== 0) fail(`git ${a[0]} failed`);
    return r.stdout;
  };
  const list = (...a) => git(a).toString('utf8').split('\0').filter(Boolean);
  root = git(['rev-parse', '--show-toplevel']).toString('utf8').replace(/\n$/, '');
  // Status 1 is the "no" of these commands; anything else is a failure of Git, which ends the check.
  const ask = (a) => {
    const r = run(a);
    if (r.status !== 0 && r.status !== 1) fail(`git ${a[0]} failed`);
    return r;
  };
  // "No commit yet" has to be proven: HEAD names a branch that is not there, and no commit object exists.
  const readHead = () => {
    if (run(['rev-parse', '--verify', '--quiet', 'HEAD^{commit}']).status === 0) return true;
    const name = run(['symbolic-ref', '--quiet', 'HEAD']);
    const unborn = name.status === 0 && ask(['show-ref', '--verify', '--quiet', name.stdout.toString('utf8').trim()]).status === 1
      && !/ commit /.test(git(['cat-file', '--batch-check', '--batch-all-objects']).toString('latin1'));
    return unborn ? false : fail('HEAD cannot be read: the repository is damaged, or this branch has no commit although others have');
  };
  const head = readHead();
  // The commits where a shallow clone was cut: their parents are not here.
  const cuts = git(['rev-parse', '--is-shallow-repository']).toString('utf8').trim() === 'true'
    ? new Set(linesOf(fs.readFileSync(path.resolve(root, git(['rev-parse', '--git-path', 'shallow']).toString('utf8').trim()), 'utf8')).filter(Boolean))
    : null;
  let baseId = null;
  let from;
  let noBase = base === null ? '--all' : null;
  if (!noBase) {
    const ref = ask(['rev-parse', '--verify', '--quiet', '--end-of-options', `${base}^{commit}`]);
    if (ref.status === 0) baseId = ref.stdout.toString().trim();
    else if (optional && !git(['remote']).toString('utf8').trim()) noBase = `this repository has no remote and no ${base}`;
    else fail(`the base ${clean(base)} does not exist; fetch it or give another one with --base`);
  }
  if (baseId) {
    const mb = run(['merge-base', baseId, 'HEAD']);
    if (mb.status !== 0) fail(`no merge base of ${clean(base)} and HEAD; the history is incomplete or unrelated`);
    from = mb.stdout.toString().trim();
    if (cuts && git(['rev-list', `${baseId}..HEAD`]).toString('utf8').split('\n').some((id) => cuts.has(id))) {
      fail(`the clone is shallow and the history between ${clean(base)} and HEAD is cut; fetch it all (git fetch --unshallow)`);
    }
  } else {
    if (cuts) fail('the clone is shallow, so its history is not complete; fetch it all (git fetch --unshallow) and run again');
    // The empty tree: against it, everything is new.
    from = git(['hash-object', '-t', 'tree', '--stdin'], '').toString().trim();
  }
  const isAllowed = readAllowList(root);

  // What changed: one list for each place that holds content. A rename keeps the old lines as old.
  const raw = (cmd, label, ...a) => {
    const f = list(cmd, '--raw', '-r', '-z', '-M', '-l0', '--no-abbrev', ...a); const out = [];
    for (let i = 0; i < f.length;) {
      const [, oldMode, mode, oldId, id, status] = f[i++].match(/^:(\d+) (\d+) ([0-9a-f]+) ([0-9a-f]+) ([A-Z])\d*$/) ?? fail(`unexpected output of git ${cmd}`);
      const oldRel = f[i++]; const rel = status === 'R' || status === 'C' ? f[i++] : oldRel;
      if (status === 'D' || mode === '160000') continue;
      out.push({ label, rel, oldRel, oldId: /^0+$/.test(oldId) || oldMode === '160000' ? null : oldId, id: label ? id : null, isNew: 'ARC'.includes(status) });
    }
    return out;
  };
  const changes = [
    ...raw('diff-index', '', from),
    ...list('ls-files', '-o', '--exclude-standard', '-z').map((rel) => ({ label: '', rel, oldRel: rel, oldId: null, id: null, isNew: true })),
    ...raw('diff-index', 'staged ', '--cached', from),
    ...(head ? raw('diff-tree', 'committed ', from, 'HEAD') : []),
  ].filter((c) => !c.label || !/^0+$/.test(c.id));

  const blobs = new Map();
  const wanted = [...new Set(changes.filter((c) => !SECRET_FILE.test(c.rel)).flatMap((c) => [c.oldId, c.id]).filter(Boolean))];
  if (wanted.length) {
    const out = git(['cat-file', '--batch'], `${wanted.join('\n')}\n`);
    let pos = 0;
    for (const id of wanted) {
      const eol = out.indexOf(10, pos);
      const [got, , size] = out.toString('latin1', pos, eol).split(' ');
      if (got !== id || !/^\d+$/.test(size ?? '')) fail('git cat-file did not return an object; the history is incomplete');
      blobs.set(id, out.subarray(eol + 1, eol + 1 + Number(size)));
      pos = eol + 2 + Number(size);
    }
  }
  // Null for a path that is gone or is a folder (a nested repository). A symbolic link is read as its target path.
  const readWorkingFile = (rel) => {
    const abs = path.join(root, rel); const st = fs.lstatSync(abs, { throwIfNoEntry: false });
    if (st?.isSymbolicLink()) return Buffer.from(fs.readlinkSync(abs));
    return st?.isFile() ? fs.readFileSync(abs) : null;
  };

  const findings = []; const files = new Set(); const notRead = new Set(); const names = new Set(); const reported = new Set();
  for (const c of changes) {
    files.add(c.rel);
    if (c.isNew && !names.has(c.rel)) {
      names.add(c.rel);
      if (hasArabic(c.rel)) findings.push(`ARABIC-NAME ${clean(c.rel)}`);
    }
    if (SECRET_FILE.test(c.rel)) { notRead.add(c.rel); continue; }
    const buf = c.id ? blobs.get(c.id) : readWorkingFile(c.rel);
    if (!buf) continue;
    if (buf.subarray(0, 8000).includes(0)) { notRead.add(c.rel); continue; }
    const lines = linesOf(buf.toString('utf8'));
    if (!lines.some(hasArabic)) continue;
    const allowed = isAllowed(c.rel);
    if (allowed && !CODE.test(c.rel)) continue;
    // Old lines count once each. A file that leaves the allow list by a rename has no old lines.
    const old = new Map();
    if (c.oldId && (allowed || !isAllowed(c.oldRel))) for (const l of linesOf(blobs.get(c.oldId).toString('utf8'))) old.set(l, (old.get(l) ?? 0) + 1);
    const comments = allowed ? commentsOf(lines, c.rel) : null;
    const here = [];
    lines.forEach((l, i) => {
      if (!hasArabic(l)) return;
      if (old.get(l)) { old.set(l, old.get(l) - 1); return; }
      const bad = allowed ? comments[i].find((t) => count(t, ARABIC) > count(t, LATIN)) : l;
      const key = `${c.rel}\0${l}`;
      if (bad === undefined || reported.has(key)) return;
      here.push(key);
      findings.push(`${allowed ? 'ARABIC-COMMENT' : 'ARABIC'} ${c.label}${clean(c.rel)}:${i + 1} ${excerpt(bad)}`);
    });
    // The same line in the staged content or in HEAD is not reported again.
    for (const k of here) reported.add(k);
  }

  const log = head ? git(['log', '-z', '--format=%H%n%B', baseId ? `${baseId}..HEAD` : 'HEAD']).toString('utf8').split('\0').filter(Boolean) : [];
  for (const entry of log) {
    const [hash, ...message] = linesOf(entry);
    for (const l of message) if (hasArabic(l)) findings.push(`ARABIC-COMMIT ${hash.slice(0, 10)} ${excerpt(l)}`);
  }
  const branch = ask(['symbolic-ref', '--quiet', '--short', 'HEAD']).stdout.toString('utf8').trim();
  if (hasArabic(branch)) findings.push(`ARABIC-BRANCH ${excerpt(branch)}`);
  const nothing = !files.size && !log.length;
  const note = noBase && `NO BASE: ${noBase}, so nothing says which lines are new. Every file${head ? ' and every commit of HEAD' : ''} was checked; an old line counts too.${head ? '' : ' There is no commit yet, so no commit message was checked.'} Not looked at: other branches, and the content of files in older commits.`;
  return { findings, nothing, note, summary: { filesChecked: files.size, filesByNameOnly: notRead.size, commitsChecked: log.length, branchChecked: Boolean(branch) } };
};

const main = () => {
  const args = process.argv.slice(2);
  let result;
  if (args[0] === '--text') result = checkText(args.slice(1));
  else if (!args.length) result = checkBranch('origin/main', true);
  else if (args.length === 1 && args[0] === '--all') result = checkBranch(null);
  else if (args.length === 2 && args[0] === '--base' && args[1] && !args[1].startsWith('-')) result = checkBranch(args[1]);
  else fail('unknown or incomplete argument; usage: check-language.mjs [--base <ref> | --all] | --text <file>...');
  if (result.note) console.log(result.note);
  for (const f of result.findings) console.log(f);
  if (result.nothing) console.log('NOTHING CHECKED: no changed file and no commit since the base. This is not a pass; check --base.');
  console.log(JSON.stringify({ ...result.summary, findings: result.findings.length }));
  return result.findings.length ? 1 : result.nothing ? 2 : 0;
};

try { process.exitCode = main(); } catch (e) {
  console.error(`check-language: ${e instanceof CheckError ? e.message : `the check could not run (${e.code ?? e.name})`}`);
  process.exitCode = 2;
}
