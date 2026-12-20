#!/usr/bin/env node
// AK-Core secret scan (PD-026; no dependencies; Node >= 22). Runs before every pull request; gitleaks replaces it at T3.4.
// Scans the whole repository that holds --root:
//   1. every tracked file and every untracked file that is not ignored, as it is in the working tree;
//   2. the staged content, where it differs from the working tree;
//   3. with --commits <base>: every commit in <base>..HEAD, its message and the full content of each file it changed,
//      because a secret that a later commit removed is still published by a push.
// Usage: node tooling/validators/scan-secrets.mjs [--root <dir>] [--commits <base>]
// Before a pull request: --commits refs/remotes/origin/main. An ambiguous base is an error, and the allow list must be
// committed, so that a reviewer sees every exception.
// Output: path, line, type and a short hash of the value (withheld for passwords); never the value itself.
// A file whose name says that it holds a secret is reported by its name and never opened.
// A known fake (test fixture) is listed by the sha256 of its value in scan-secrets.allow.json, with a reason.
// Limits: known token formats only. It does not find an unknown format, a password in prose, or text inside compressed
// files. Exit codes: 0 = clean; 1 = findings; 2 = usage error or the scan could not run completely.
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { SECRET_PATTERNS } from '../claude/global/skills/daily-report/scripts/lib/redact.mjs';

class ScanError extends Error {}
const fail = (msg) => { throw new ScanError(msg); };

// The shared list holds the formats. Its "inline credential" rule is left out: it flags ordinary code and prose
// (`token: string`), and a check that always fails is ignored.
const PATTERNS = [
  ...SECRET_PATTERNS.filter(([, type]) => type !== 'inline credential'),
  [/\bsk-(?:ant|proj|svcacct)-[A-Za-z0-9_-]{20,}/g, 'Anthropic or OpenAI key'],
  [/\bAIza[A-Za-z0-9_-]{35}/g, 'Google API key'],
  [/\bnpm_[A-Za-z0-9]{36}\b/g, 'npm token'],
  [/\b[sr]k_live_[A-Za-z0-9]{16,}/g, 'Stripe live key'],
  [/\bctx7sk-[A-Za-z0-9-]{16,}/g, 'Context7 key'],
  [/\bAGE-SECRET-KEY-1[A-Z0-9]{50,}/g, 'age identity'],
  // Word boundaries are removed: a token can follow other letters (`backup_<token>`, or an escaped line break in JSON).
  // The password rule is written again, so that it does not match the source text of the shared rule or of this one.
].map(([re, type]) => [type === 'postgres password' ? new RegExp('PG' + String.raw`PASSWORD=(?!\\S\+)\S+`, 'g') : new RegExp(re.source.replaceAll(String.raw`\b`, ''), re.flags), type]);
// A short hash of a guessable value would confirm a guess, so these types are printed without one.
const GUESSABLE = new Set(['postgres password', 'connection string with a password']);
// The names that the review adapter refuses (tooling/agents/run-codex-review.sh), and every other .env* name.
const SECRET_FILE = new RegExp([
  String.raw`(^|/)\.env[^/]*$`, String.raw`[a-z0-9_-]\.env(\.[^/]*)?$`,
  String.raw`(^|/)(infra/secrets|\.secrets|\.ssh|\.aws|\.gnupg|\.kube)/`,
  String.raw`(^|/)(\.netrc|\.npmrc|\.git-credentials|\.pgpass|id_(rsa|ed25519|ecdsa))$`,
  String.raw`credentials\.json$`, String.raw`(^|/)\.codex/auth\.json$`, String.raw`\.(pem|key|p12|pfx|agekey)$`,
].join('|'), 'i');
const ALLOW_FILE = 'tooling/validators/scan-secrets.allow.json';

const sha256 = (s) => createHash('sha256').update(s).digest('hex');
const matches = (text) => {
  // Two patterns can match the same value; return it once.
  const found = new Map();
  for (const [re, type] of PATTERNS) for (const m of text.matchAll(re)) if (!found.has(sha256(m[0]))) found.set(sha256(m[0]), type);
  return found;
};
// A path is untrusted text: one that holds a secret is shown by its hash, or not at all when the secret is guessable.
// Control characters are escaped.
const show = (rel) => {
  const types = [...matches(rel).values()];
  if (types.some((t) => GUESSABLE.has(t))) return '<path withheld>';
  return types.length ? `<path sha256=${sha256(rel).slice(0, 16)}>` : JSON.stringify(rel).slice(1, -1);
};

const main = () => {
  let root = process.cwd(); let base = null;
  const args = process.argv.slice(2);
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--root' && args[i + 1]) root = path.resolve(args[++i]);
    else if (args[i] === '--commits' && args[i + 1] && !args[i + 1].startsWith('-')) base = args[++i];
    else fail('unknown or incomplete argument; usage: scan-secrets.mjs [--root <dir>] [--commits <base>]');
  }
  // Inherited GIT_* variables (GIT_DIR, GIT_INDEX_FILE) could point git at another repository than --root.
  const env = Object.fromEntries(Object.entries(process.env).filter(([k]) => !k.startsWith('GIT_')));
  const run = (a, input) => spawnSync('git', ['--no-replace-objects', '-c', 'core.warnAmbiguousRefs=true', '-C', root, ...a], { input, env, maxBuffer: 2 ** 30 });
  // Messages name the git command only. Its error text can quote repository content.
  const git = (a, input) => {
    const r = run(a, input);
    if (r.status !== 0) fail(`git ${a[0]} failed`);
    return r.stdout;
  };
  const list = (...a) => {
    const buf = git(a); const text = buf.toString('utf8');
    if (!Buffer.from(text).equals(buf)) fail('a file name is not valid UTF-8, so the file cannot be opened');
    return text.split('\0').filter(Boolean);
  };
  root = fs.realpathSync(git(['rev-parse', '--show-toplevel']).toString('utf8').replace(/\n$/, ''));

  // Reads a regular file of the working tree. Returns null for a path that is gone, is not a regular file, or goes
  // through a symbolic link, so nothing outside the repository is read.
  const readFile = (rel) => {
    const abs = path.join(root, rel);
    const first = fs.lstatSync(abs, { throwIfNoEntry: false });
    if (!first?.isFile()) return null;
    if (fs.realpathSync(abs) !== abs) return null;
    const fd = fs.openSync(abs, fs.constants.O_RDONLY | (fs.constants.O_NOFOLLOW ?? 0));
    try {
      // The path may have been replaced since the check: read only when the open file is the one that was checked.
      const open = fs.fstatSync(fd);
      if (fs.realpathSync(abs) !== abs || open.ino !== first.ino || open.dev !== first.dev) fail('a file changed during the scan; run it again');
      return fs.readFileSync(fd);
    } finally { fs.closeSync(fd); }
  };

  const allowed = new Set();
  const text = fs.lstatSync(path.join(root, ALLOW_FILE), { throwIfNoEntry: false })
    ? readFile(ALLOW_FILE) ?? fail(`${ALLOW_FILE} must be a regular file inside the repository`) : null;
  if (base) {
    const head = run(['cat-file', 'blob', `HEAD:${ALLOW_FILE}`]);
    if (text ? head.status !== 0 || !head.stdout.equals(text) : head.status === 0) fail(`${ALLOW_FILE} differs from the committed file; commit it first`);
  }
  if (text) {
    let entries;
    try { entries = JSON.parse(text.toString('utf8')).knownFakes; } catch { fail(`${ALLOW_FILE} is not valid JSON`); }
    if (!Array.isArray(entries)) fail(`${ALLOW_FILE}: knownFakes must be a list`);
    for (const e of entries) {
      if (typeof e?.sha256 !== 'string' || !/^[0-9a-f]{64}$/.test(e.sha256) || typeof e.reason !== 'string' || !e.reason.trim()) fail(`${ALLOW_FILE}: each entry needs a sha256 and a reason`);
      allowed.add(e.sha256);
    }
  }

  const findings = new Set(); const known = new Set();
  const scanText = (text, where) => {
    for (const [hash, type] of matches(text)) {
      if (allowed.has(hash)) known.add(`${where} ${hash}`); else findings.add(`SECRET ${where} ${type} sha256=${GUESSABLE.has(type) ? 'withheld' : hash.slice(0, 16)}`);
    }
  };
  // Content with NUL bytes is read as bytes and as UTF-16 in both byte orders, at an even and an odd offset.
  const decode = (buf) => {
    if (!buf.includes(0)) return [buf.toString('utf8')];
    const even = (b) => b.subarray(0, b.length - (b.length % 2));
    const utf16 = [even(buf), even(buf.subarray(1))].flatMap((b) => [b, Buffer.from(b).swap16()]);
    return [buf.toString('latin1'), ...utf16.map((b) => b.toString('utf16le'))];
  };
  const scanContent = (buf, where) => {
    for (const text of decode(buf)) text.split('\n').forEach((l, i) => scanText(l, `${where}:${i + 1}`));
  };
  // True when the name allows the content to be read.
  const nameAllowed = (rel, from) => {
    scanText(rel, `${from}file name ${show(rel)}`);
    if (!SECRET_FILE.test(rel)) return true;
    findings.add(`SECRET-FILE ${from}${show(rel)}`);
    return false;
  };
  // Reads objects by ID in one git call, whatever .gitattributes says.
  const scanObjects = (wanted) => {
    if (!wanted.size) return;
    const out = git(['cat-file', '--batch'], [...wanted.keys()].join('\n') + '\n');
    let pos = 0;
    for (const [id, where] of wanted) {
      const eol = out.indexOf(10, pos);
      const [got, , size] = out.toString('latin1', pos, eol).split(' ');
      if (got !== id || !/^\d+$/.test(size ?? '')) fail('git cat-file did not return an object; the history is incomplete');
      scanContent(out.subarray(eol + 1, eol + 1 + Number(size)), where);
      pos = eol + 2 + Number(size);
    }
  };

  // 1. Working tree
  const seen = new Set(); let files = 0;
  for (const rel of new Set(list('ls-files', '-co', '--exclude-standard', '-z'))) {
    if (!nameAllowed(rel, '')) continue;
    const buf = readFile(rel);
    if (!buf) continue;
    files++;
    seen.add(createHash('sha1').update(`blob ${buf.length}\0`).update(buf).digest('hex'));
    scanContent(buf, show(rel));
  }

  // 2. Staged content that is not the same as the working tree
  const staged = new Map();
  for (const e of list('ls-files', '-s', '-z')) {
    const [, mode, id, rel] = e.match(/^(\d+) ([0-9a-f]+) \d\t([^]*)$/) ?? fail('unexpected output of git ls-files');
    if (nameAllowed(rel, '') && mode !== '160000' && !seen.has(id)) { seen.add(id); staged.set(id, `staged ${show(rel)}`); }
  }
  scanObjects(staged);

  // 3. Commits
  let commits = [];
  if (base) {
    if (git(['rev-parse', '--is-shallow-repository']).toString().trim() !== 'false') fail('the clone is shallow; the history is incomplete');
    const ref = run(['rev-parse', '--verify', `${base}^{commit}`]);
    if (ref.status !== 0 || ref.stderr.length) fail('the base is unknown or ambiguous; give a full name such as refs/remotes/origin/main');
    const from = ref.stdout.toString().trim();
    commits = git(['rev-list', `${from}..HEAD`]).toString().split('\n').filter(Boolean);
    const wanted = new Map(commits.map((c) => [c, `commit ${c.slice(0, 10)}`]));
    for (const c of commits) {
      const raw = list('diff-tree', '-r', '-m', '--root', '--raw', '--no-abbrev', '--no-renames', '--no-commit-id', '-z', c);
      for (let i = 0; i < raw.length; i += 2) {
        const [, mode, , id, status] = raw[i].match(/^:\d+ (\d+) ([0-9a-f]+) ([0-9a-f]+) ([A-Z])$/) ?? fail('unexpected output of git diff-tree');
        const rel = raw[i + 1];
        if (status === 'D' || !nameAllowed(rel, `commit ${c.slice(0, 10)} `) || mode === '160000' || seen.has(id)) continue;
        seen.add(id); wanted.set(id, `commit ${c.slice(0, 10)} ${show(rel)}`);
      }
    }
    scanObjects(wanted);
  }

  for (const f of findings) console.log(f);
  console.log(JSON.stringify({ filesScanned: files, stagedScanned: staged.size, commitsScanned: commits.length, knownFakes: known.size, findings: findings.size }));
  return findings.size ? 1 : 0;
};

try { process.exitCode = main(); } catch (e) {
  // Never print the text of an unexpected error: it can quote file content.
  console.error(`scan-secrets: ${e instanceof ScanError ? e.message : `the scan could not run (${e.code ?? e.name})`}`);
  process.exitCode = 2;
}
