#!/usr/bin/env node
// AK-Core repository inventory (no dependencies; Node >= 22).
// Lists every file (except .git/ and node_modules/) with size, sha256, git tracking state and duplicate group,
// so duplicates are proven by hash. Usage: node tooling/validators/inventory.mjs [--root <dir>] [--md <out.md>] [--json <out.json>]
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';

const args = process.argv.slice(2);
let root = process.cwd(); let mdOut = null; let jsonOut = null;
for (let i = 0; i < args.length; i++) {
  if (args[i] === '--root') root = path.resolve(args[++i]);
  else if (args[i] === '--md') mdOut = args[++i];
  else if (args[i] === '--json') jsonOut = args[++i];
  else { console.error(`unknown argument: ${args[i]}`); process.exit(2); }
}
const skip = new Set(['.git', 'node_modules']);
const files = [];
const walk = (dir) => {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (skip.has(e.name)) continue;
    const abs = path.join(dir, e.name);
    if (e.isDirectory()) walk(abs);
    else if (e.isFile()) files.push(path.relative(root, abs).split(path.sep).join('/'));
  }
};
walk(root);
files.sort();
let tracked = new Set();
try { tracked = new Set(execFileSync('git', ['-C', root, 'ls-files', '-z']).toString().split('\0').filter(Boolean)); } catch { /* not a repo */ }
const rows = files.map((f) => {
  const buf = fs.readFileSync(path.join(root, f));
  return { path: f, size: buf.length, sha256: crypto.createHash('sha256').update(buf).digest('hex'), tracked: tracked.has(f) };
});
const byHash = new Map();
for (const r of rows) { if (!byHash.has(r.sha256)) byHash.set(r.sha256, []); byHash.get(r.sha256).push(r.path); }
for (const r of rows) { const g = byHash.get(r.sha256); r.duplicates = g.filter((p) => p !== r.path); }
const dupGroups = [...byHash.values()].filter((g) => g.length > 1);
const summary = { generatedAt: new Date().toISOString(), files: rows.length, tracked: rows.filter((r) => r.tracked).length,
  bytes: rows.reduce((a, r) => a + r.size, 0), duplicateGroups: dupGroups.length,
  filesInDuplicateGroups: dupGroups.reduce((a, g) => a + g.length, 0) };
if (jsonOut) fs.writeFileSync(jsonOut, JSON.stringify({ summary, files: rows, duplicateGroups: dupGroups }, null, 1) + '\n');
if (mdOut) {
  const esc = (s) => s.replace(/\|/g, '\\|');
  const lines = ['| Path | Size | sha256 (12) | Tracked | Duplicate of |', '|---|---|---|---|---|'];
  for (const r of rows) lines.push(`| ${esc(r.path)} | ${r.size} | ${r.sha256.slice(0, 12)} | ${r.tracked ? 'yes' : 'no'} | ${esc(r.duplicates.join(', '))} |`);
  fs.writeFileSync(mdOut, lines.join('\n') + '\n');
}
console.log(JSON.stringify(summary));
