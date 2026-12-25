#!/usr/bin/env node
// Keeps documents out of the repository root (no dependencies; Node >= 22). The root holds entry files and tool files only;
// every other place is in docs/STRUCTURE.md. Reads tracked files and new files that Git does not ignore.
// Usage: node tooling/validators/check-root.mjs [--root <dir>]
// Exit codes: 0 = the root is clean; 1 = a document in the root; 2 = usage error, or Git cannot list the files.
import { spawnSync } from 'node:child_process';
import path from 'node:path';

// The entry files of a repository. A project adds a name here only when a tool or a platform looks for the file in the root.
const ENTRY = ['README.md', 'STATUS.md', 'AGENTS.md', 'CLAUDE.md', 'CHANGELOG.md', 'SECURITY.md', 'CONTRIBUTING.md', 'CODE_OF_CONDUCT.md', 'LICENSE', 'LICENSE.md', 'LICENSE.txt', 'NOTICE', 'NOTICE.md', 'robots.txt', 'requirements.txt', 'CMakeLists.txt'];
// A document, a picture, a data sheet or an archive. Everything else in the root is taken for a tool file.
const DOCUMENT = /\.(md|mdx|markdown|txt|rst|adoc|rtf|docx?|dotx?|odt|pdf|html?|pptx?|xlsx?|ods|csv|tsv|epub|pages|numbers|key|png|jpe?g|gif|webp|avif|svg|heic|fig|sketch|mp4|mov|mp3|zip|tar|t?gz|7z|rar|patch|diff|log|bak|orig)$/i;

const args = process.argv.slice(2);
let root = process.cwd();
for (let i = 0; i < args.length; i++) {
  if (args[i] === '--root' && args[i + 1]) root = path.resolve(args[++i]);
  else { console.error(`unknown argument: ${args[i]}`); process.exit(2); }
}
// ":(glob)*" matches names in the folder itself only. --full-name is not used: the root must be the folder that is checked.
const git = spawnSync('git', ['-C', root, 'ls-files', '-z', '--cached', '--others', '--exclude-standard', '--deduplicate', '--', ':(glob)*'], { encoding: 'utf8' });
if (git.status !== 0) { console.error(`check-root: Git cannot list ${root}: ${(git.stderr || git.error?.message || '').trim()}`); process.exit(2); }
const files = git.stdout.split('\0').filter(Boolean);
if (!files.length) { console.error('check-root: the root has no files; is this the right folder?'); process.exit(2); }
const wrong = files.filter((f) => !f.startsWith('.') && !ENTRY.includes(f) && (DOCUMENT.test(f) || !/[.]/.test(f) && /^(BRS|BRD|PRD|SRS|TRD|TODO|NOTES)$/i.test(f)));
for (const f of wrong) console.error(`${f}: a document does not belong in the root; docs/STRUCTURE.md says where it goes`);
console.log(JSON.stringify({ rootFiles: files.length, findings: wrong.length }));
process.exit(wrong.length ? 1 : 0);
