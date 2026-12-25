// The pack mode of the Codex adapter, with a stand-in for Codex. No model is called.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { after, test } from 'node:test';
import { fileURLToPath } from 'node:url';

const TOOLING = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const HOLDS = ['review/review.mjs', 'review/standards.md', 'review/p21.md', 'review/findings.schema.json', 'agents/run-codex-review.sh',
  'validators/scan-secrets.mjs', 'claude/global/skills/daily-report/scripts/lib/redact.mjs'];
const made = [];
after(() => made.forEach((d) => fs.rmSync(d, { recursive: true, force: true })));
const temp = () => { const d = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'adapter-test-'))); made.push(d); return d; };
const write = (file, text, mode) => { fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, text, { mode }); };

const setup = () => {
  const dir = temp(); const bin = temp();
  const git = (...args) => assert.equal(spawnSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@example.invalid', ...args], { cwd: dir }).status, 0);
  git('init', '-q');
  for (const n of HOLDS) write(path.join(dir, 'tooling', n), fs.readFileSync(path.join(TOOLING, n)), n.endsWith('.sh') ? 0o755 : 0o644);
  write(path.join(dir, 'agent-kit/prompts/21-INDEPENDENT-REVIEW.md'), 'old prompt\n');
  write(path.join(dir, 'agent-kit/schemas/review-findings.schema.json'), '{}\n');
  write(path.join(dir, '.gitignore'), '.scratch/\n');
  write(path.join(dir, 'AGENTS.md'), 'RULES-OF-THE-BASE\n');
  write(path.join(dir, 'a.js'), '1\n');
  git('add', '-A'); git('commit', '-qm', 'base');
  write(path.join(dir, 'a.js'), '2\n'); write(path.join(dir, 'AGENTS.md'), 'RULES-OF-THE-CHANGE\n');
  git('add', '-A'); git('commit', '-qm', 'change');
  const request = path.join(temp(), 'r.md');
  write(request, ['Request', 'Done when', 'Applies', 'How to run', 'Test users and sample data', 'Known gaps'].map((s) => `## ${s}\ntext for ${s}\n`).join('\n'));
  const tool = (...args) => spawnSync(process.execPath, ['tooling/review/review.mjs', ...args], { cwd: dir, encoding: 'utf8' });
  assert.equal(tool('check', '--name', 'unit', '--', 'true').status, 0);
  const pack = tool('pack', '--base', 'HEAD~1', '--request', request).stdout.trim();
  // The stand-in keeps what it was given and answers with the file that the test prepared.
  write(path.join(bin, 'codex'), `#!/usr/bin/env bash
[[ "$1" == --version ]] && { echo stub; exit 0; }
while [[ $# -gt 0 ]]; do case "$1" in -o) out="$2"; shift;; --output-schema) cp "$2" '${bin}/schema';; esac; shift; done
cat > '${bin}/input'; cp '${bin}/answer' "$out"
`, 0o755);
  const answer = (extra) => write(path.join(bin, 'answer'), JSON.stringify({ ...JSON.parse(fs.readFileSync(path.join(pack, 'findings.json'), 'utf8')),
    reviewer: 'codex', coverage: Array.from({ length: 10 }, (_, i) => ({ standard: i + 1, state: 'checked', note: 'read it' })), ...extra }));
  answer({});
  const adapter = (...args) => spawnSync('bash', ['tooling/agents/run-codex-review.sh', ...args],
    { cwd: dir, encoding: 'utf8', env: { ...process.env, PATH: `${bin}:${process.env.PATH}`, AK_RUNS_DIR: `${dir}/.scratch/runs`, AK_REVIEWS_DIR: `${dir}/.scratch/reviews` } });
  return { dir, bin, pack, answer, adapter };
};

test('pack mode sends the pack and the rules of the base, and takes a sound answer', () => {
  const f = setup();
  const r = f.adapter('pack', f.pack);
  assert.equal(r.status, 0, r.stderr);
  const input = fs.readFileSync(path.join(f.bin, 'input'), 'utf8');
  assert.match(input, /RULES-OF-THE-BASE[\s\S]*<<<MATERIAL/);
  assert.doesNotMatch(input.split('<<<MATERIAL')[0], /RULES-OF-THE-CHANGE|old prompt/);
  assert.match(fs.readFileSync(path.join(f.bin, 'schema'), 'utf8'), /coverage/);
});
test('pack mode refuses an answer about another pack, and a folder that is not a pack of this repository', () => {
  const f = setup();
  f.answer({ pack: 'other' });
  assert.equal(f.adapter('pack', f.pack).status, 4);
  const outside = temp();
  for (const n of ['codex-input.md', 'pack.json']) fs.copyFileSync(path.join(f.pack, n), path.join(outside, n));
  assert.equal(f.adapter('pack', outside).status, 2);
  fs.rmSync(path.join(f.pack, 'codex-input.md'));
  fs.symlinkSync(path.join(f.dir, 'a.js'), path.join(f.pack, 'codex-input.md'));
  assert.equal(f.adapter('pack', f.pack).status, 2);
  assert.equal(f.adapter('pack').status !== 0, true);
});
