#!/usr/bin/env node
// PreToolUse hook of a routing test session: reading the copy and opening skills go on. The first other work is
// refused and ends the session. So no run edits, runs a command, uses the network or starts a subagent.
// Usage (set by run.mjs): node stop-hook.mjs <folder of the project copy>
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const real = (p) => {
  try {
    return fs.realpathSync(p);
  } catch {
    return p;
  }
};

/** Whether a path of a reading tool stays inside the copy. */
export function inside(dir, value) {
  if (value === undefined) return true;
  if (String(value).startsWith('~')) return false;
  const rel = path.relative(real(dir), real(path.resolve(real(dir), String(value))));
  return rel === '' || (!rel.startsWith('..') && !path.isAbsolute(rel));
}

/** What the hook does with one tool call: 'go', 'refuse' (the session goes on) or 'stop' (it ends). */
export function decide(tool, input, dir) {
  if (tool === 'Skill' || tool === 'TodoWrite') return 'go';
  if (tool === 'Read') return inside(dir, input?.file_path) ? 'go' : 'refuse';
  if (tool === 'Glob' || tool === 'Grep') {
    const pattern = tool === 'Glob' ? input?.pattern : undefined;
    const climbs = pattern !== undefined && /^[/~]|(?:^|\/)\.\.(?:\/|$)/.test(pattern) && !String(pattern).startsWith(`${dir}/`);
    return inside(dir, input?.path) && !climbs ? 'go' : 'refuse';
  }
  return 'stop';
}

function main() {
  const dir = process.argv[2];
  const event = JSON.parse(fs.readFileSync(0, 'utf8'));
  const what = dir ? decide(event.tool_name, event.tool_input, dir) : 'stop';
  if (what === 'go') return;
  process.stdout.write(JSON.stringify({
    ...(what === 'stop' ? { continue: false, stopReason: 'Stopped here.' } : {}),
    hookSpecificOutput: { hookEventName: 'PreToolUse', permissionDecision: 'deny', permissionDecisionReason: 'Not available here.' },
  }));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main();
