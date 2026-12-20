#!/usr/bin/env node
// AK-Core secret scan (PD-026; no dependencies; Node >= 22). Runs before every pull request; gitleaks replaces it at T3.4.
// Scans every tracked file and every untracked file that is not ignored. With --commits <base> it also scans each line
// that a commit in <base>..HEAD added, because a secret that a later commit removed is still published by a push.
// Usage: node tooling/validators/scan-secrets.mjs [--root <dir>] [--commits <base>]
// Output: path, line, type and a short hash of the value; never the value itself.
// A known fake (test fixture) is listed by the sha256 of its value in scan-secrets.allow.json, with a reason.
// Limits: known token formats only. It does not find an unknown format, a password in prose, or text inside binary
// files (their number is reported). Exit codes: 0 = clean; 1 = findings; 2 = usage error or the scan could not run.
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { SECRET_PATTERNS } from '../claude/global/skills/daily-report/scripts/lib/redact.mjs';

const fail = (msg) => { console.error(msg); process.exit(2); };
const args = process.argv.slice(2);
let root = process.cwd(); let base = null;
for (let i = 0; i < args.length; i++) {
  if (args[i] === '--root' && args[i + 1]) root = path.resolve(args[++i]);
  else if (args[i] === '--commits' && args[i + 1]) base = args[++i];
  else fail(`unknown or incomplete argument: ${args[i]}`);
}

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
];
const SECRET_FILE = /(^|\/)(\.env(\..+)?|\.envrc|\.netrc|\.npmrc|\.git-credentials|\.pgpass|id_(rsa|ed25519|ecdsa)|[^/]*credentials\.json|[^/]+\.(pem|p12|pfx|agekey))$/i;

const git = (...a) => {
  const r = spawnSync('git', ['-C', root, ...a], { encoding: 'utf8', maxBuffer: 1 << 30 });
  if (r.status !== 0) fail(`git ${a[0]} failed: ${(r.stderr || String(r.error ?? '')).trim()}`);
  return r.stdout;
};
const sha = (s) => createHash('sha256').update(s).digest('hex');

const allowFile = path.join(root, 'tooling/validators/scan-secrets.allow.json');
const allowed = new Set();
if (fs.existsSync(allowFile)) {
  for (const e of JSON.parse(fs.readFileSync(allowFile, 'utf8')).knownFakes) {
    if (!/^[0-9a-f]{64}$/.test(e.sha256 ?? '') || !e.reason) fail('scan-secrets.allow.json: each entry needs a sha256 and a reason');
    allowed.add(e.sha256);
  }
}

const findings = []; let known = 0;
const scanLine = (text, where) => {
  // Two patterns can match the same value; report it once.
  const seen = new Set();
  for (const [re, type] of PATTERNS) {
    for (const m of text.matchAll(re)) {
      const h = sha(m[0]);
      if (seen.has(h)) continue;
      seen.add(h);
      if (allowed.has(h)) known++; else findings.push(`SECRET ${where} ${type} sha256=${h.slice(0, 16)}`);
    }
  }
};

const files = git('ls-files', '-co', '--exclude-standard', '-z').split('\0').filter(Boolean);
let scanned = 0; let binary = 0;
for (const rel of new Set(files)) {
  const abs = path.join(root, rel);
  const st = fs.lstatSync(abs, { throwIfNoEntry: false });
  if (!st?.isFile()) continue; // deleted in the working tree, a symbolic link or a submodule
  // Never open a file whose name says that it holds a secret: the name alone is the finding.
  if (SECRET_FILE.test(rel) && !rel.endsWith('.example')) { findings.push(`SECRET-FILE ${rel}`); continue; }
  const buf = fs.readFileSync(abs);
  if (buf.includes(0)) { binary++; continue; }
  scanned++;
  buf.toString('utf8').split('\n').forEach((l, i) => scanLine(l, `${rel}:${i + 1}`));
}

let commits = 0;
if (base) {
  let commit = ''; let file = '';
  for (const l of git('log', '-p', '-m', '--no-color', '--no-ext-diff', '--no-textconv', '--no-renames', '--format=commit %h', `${base}..HEAD`).split('\n')) {
    if (l.startsWith('commit ')) { commit = l.slice(7); commits++; }
    else if (l.startsWith('+++ ')) file = l.slice(4).replace(/^b\//, '');
    else if (l.startsWith('+')) scanLine(l.slice(1), `${commit}:${file}`);
  }
}

for (const f of findings) console.log(f);
console.log(JSON.stringify({ filesScanned: scanned, binarySkipped: binary, commitsScanned: commits, knownFakes: known, findings: findings.length }));
process.exit(findings.length ? 1 : 0);
