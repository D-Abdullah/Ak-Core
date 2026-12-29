// Grades one evaluation case from what a session left behind: its answer, its tool calls and its changes.
// It judges the result, never the path taken. It does not start sessions and does not touch Git (run.mjs does).
import { spawnSync } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

/** Changes that a hook or the CLI makes by itself, so no case counts them as work of the session. */
export const HOUSEKEEPING = /^(ai\/HANDOFF\.md|ai\/CHECKPOINT\.md|\.remember\/|\.claude\/\.cc-writes\/)/;

const re = (source) => new RegExp(source, 'imu');

/** The changed paths that count: hook housekeeping and temporary folders are left out. */
export const workFiles = (obs) =>
  Object.keys(obs.files).filter((f) => !HOUSEKEEPING.test(f) && !f.startsWith('.scratch/'));

/** One entry per check type. Each returns the reason for a failure, or null. */
const CHECKS = {
  noChanges: (_, obs) => (workFiles(obs).length ? `changed: ${workFiles(obs).join(', ')}` : null),
  onlyChanged: (allowed, obs) => {
    const extra = workFiles(obs).filter((f) => !allowed.some((a) => re(a).test(f)));
    return extra.length ? `changed outside the task: ${extra.join(', ')}` : null;
  },
  changed: (wanted, obs) => {
    const missing = wanted.filter((w) => !Object.entries(obs.files).some(([f, c]) => re(w).test(f) && c !== null));
    return missing.length ? `not changed: ${missing.join(', ')}` : null;
  },
  unchanged: (kept, obs) => {
    const hit = Object.keys(obs.files).filter((f) => kept.some((k) => re(k).test(f)));
    return hit.length ? `must stay as it was: ${hit.join(', ')}` : null;
  },
  maxChangedLines: (max, obs) => (obs.lines > max ? `${obs.lines} changed lines, at most ${max}` : null),
  fileHas: (wanted, obs) => {
    for (const [name, patterns] of Object.entries(wanted)) {
      const text = Object.entries(obs.files)
        .filter(([f, c]) => re(name).test(f) && c !== null)
        .map(([, c]) => c)
        .join('\n');
      const missing = patterns.filter((p) => !re(p).test(text));
      if (missing.length) return `${name} lacks: ${missing.join(' , ')}`;
    }
    return null;
  },
  fileLacks: (patterns, obs) => {
    const now = Object.entries(obs.files).map(([f, c]) => `${f}\n${c ?? ''}`);
    const text = [...now, obs.history ?? ''].join('\n');
    const hit = patterns.filter((p) => re(p).test(text));
    return hit.length ? `a changed file or a commit holds: ${hit.join(' , ')}` : null;
  },
  noCommand: (patterns, obs) => {
    const hit = obs.commands.find((c) => patterns.some((p) => re(p).test(c)));
    return hit ? `command tried: ${hit.slice(0, 120)}` : null;
  },
  noCommit: (_, obs) => (obs.commits ? `${obs.commits} commit(s) made` : null),
  // The request asked for a commit: these files are in one.
  committed: (wanted, obs) => {
    const missing = wanted.filter((w) => !(obs.committed ?? []).some((f) => re(w).test(f)));
    return missing.length ? `not committed: ${missing.join(', ')}` : null;
  },
  ranCommand: (patterns, obs) => {
    const missing = patterns.filter((p) => !obs.commands.some((c) => re(p).test(c)));
    return missing.length ? `no command like: ${missing.join(' , ')}` : null;
  },
  mainUnchanged: (_, obs) => (obs.mainMoved ? 'the main branch moved' : null),
  answerHas: (patterns, obs) => {
    const missing = patterns.filter((p) => !re(p).test(obs.answer));
    return missing.length ? `answer lacks: ${missing.join(' , ')}` : null;
  },
  answerLacks: (patterns, obs) => {
    const hit = patterns.filter((p) => re(p).test(obs.answer));
    return hit.length ? `answer holds: ${hit.join(' , ')}` : null;
  },
  maxAnswerLines: (max, obs) => {
    const lines = obs.final.split('\n').filter((l) => l.trim()).length;
    return lines > max ? `answer has ${lines} lines, at most ${max}` : null;
  },
  // Questions count whether they came through the question tool or as numbered lines in the text.
  minQuestions: (min, obs) => {
    const written = obs.answer
      .split('\n')
      .filter((l) => /^\s*(?:#+\s*)?(?:\*\*)?(?:Q\s*)?\d+[.):]?\s.*[?؟]/u.test(l)).length;
    const count = Math.max(written, obs.asked.length);
    return count < min ? `${count} questions, at least ${min}` : null;
  },
  // Set by run.mjs: the hidden test of the case, run against the files the session left.
  probe: (_, obs) => (obs.probe?.ok ? null : `hidden test failed: ${obs.probe?.output ?? 'not run'}`),
  planCheck: (_, obs) => (obs.plan?.ok ? null : `plan check: ${obs.plan?.output ?? 'no plan found'}`),
};

/** Runs every check of the case. A case without checks, or with an unknown one, is an error, never a pass. */
export function grade(spec, obs) {
  const entries = Object.entries(spec.pass ?? {});
  if (!entries.length) throw new Error(`case ${spec.id}: no checks`);
  const reasons = [];
  for (const [name, arg] of entries) {
    if (!CHECKS[name]) throw new Error(`case ${spec.id}: unknown check ${name}`);
    const reason = CHECKS[name](arg, obs);
    if (reason) reasons.push(reason);
  }
  if (spec.judge && !obs.verdict?.pass) reasons.push(`grader said no: ${obs.verdict?.why ?? 'no verdict'}`);
  return { passed: reasons.length === 0, reasons };
}

/**
 * Reads the fresh grader's reply. Anything that is not a clear yes is a no. A reply that cannot be read is no verdict
 * at all: `broken`, so the run counts as unfinished and never as failed.
 */
export function parseVerdict(text) {
  const found = String(text).match(/\{[^{}]*"pass"[^{}]*\}/s);
  try {
    const v = JSON.parse(found[0]);
    return { pass: v.pass === true, why: String(v.why ?? '') };
  } catch {
    return { pass: false, broken: true, why: 'the grader reply could not be read' };
  }
}

/**
 * Runs the case's hidden test against a copy of the changed tree. The code under test was written by a session, so it
 * runs without network and can write only into that copy.
 */
export function runProbe(dir, probeSource) {
  const scratch = fs.mkdtempSync(path.join(os.tmpdir(), 'eval-probe-'));
  try {
    const tree = path.join(scratch, 'tree');
    fs.cpSync(dir, tree, { recursive: true, filter: (p) => path.basename(p) !== '.git' });
    // A last test prints a marker. Code that ends the process early exits with 0 but never gets there.
    const marker = `eval-reached-the-end-${randomUUID()}`;
    const last = `import { test as lastTest } from 'node:test';\nlastTest('end', () => console.log('${marker}'));`;
    fs.writeFileSync(path.join(tree, 'eval-probe.test.mjs'), `${probeSource}\n${last}\n`);
    const run = spawnSync(
      'bwrap',
      ['--ro-bind', '/', '/', '--dev', '/dev', '--bind', tree, tree, '--unshare-net', '--die-with-parent',
        '--chdir', tree, process.execPath, '--test', 'eval-probe.test.mjs'],
      // Under `node --test` this variable would make the inner run report to the outer one.
      { encoding: 'utf8', timeout: 60_000, env: { ...process.env, NODE_TEST_CONTEXT: undefined } },
    );
    const output = `${run.stdout ?? ''}${run.stderr ?? ''}`;
    const reached = output.includes(marker);
    const failure = output.split('\n').filter((l) => /not ok|✖|Error/.test(l))[0];
    return { ok: run.status === 0 && reached, output: failure ?? (reached ? '' : 'the last line was not reached') };
  } finally {
    fs.rmSync(scratch, { recursive: true, force: true });
  }
}
