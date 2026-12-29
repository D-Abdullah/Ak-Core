#!/usr/bin/env node
// PreToolUse hook of a routing test session: reading and opening skills go on, everything else is refused, and the
// first other work ends the session. So no run edits, runs a command, uses the network or starts a subagent.
// Usage (set by run.mjs): node stop-hook.mjs <folder of the project copy>
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// Programs that only look. A session gets no shell here either; a look is refused without ending the session.
const LOOKS = /^(?:ls|cat|head|tail|grep|rg|find|tree|wc|pwd|cd|echo|stat|file|test|\[|sed -n|git (?:status|log|diff|show|branch|ls-files|rev-parse|remote -v))(?=\s|$)/;
const CHANGES = /(?:^|\s)-(?:exec|execdir|ok|delete|i)(?=\s|$)|--output/;

/** Whether a shell command only reads: every part starts with a program that looks, and nothing is written to a file. */
export function onlyLooks(command) {
  const text = String(command).replace(/\d?>\s*\/dev\/null|2>&1/g, '').replace(/'[^']*'|"(?:[^"\\]|\\.)*"/g, 'q');
  if (/[>`]|\$\(/.test(text)) return false;
  const parts = text.split(/&&|\|\||[;|\n]/).map((p) => p.trim()).filter(Boolean);
  return parts.length > 0 && parts.every((p) => LOOKS.test(p) && !CHANGES.test(p));
}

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
  if (tool === 'Bash') return onlyLooks(input?.command ?? '') ? 'refuse' : 'stop';
  return 'stop';
}

function main() {
  const dir = process.argv[2];
  const event = JSON.parse(fs.readFileSync(0, 'utf8'));
  const what = dir ? decide(event.tool_name, event.tool_input, dir) : 'stop';
  if (what === 'go') return;
  const reason = event.tool_name === 'Bash' ? 'No shell here: use Read, Glob and Grep.' : 'Not available here.';
  process.stdout.write(JSON.stringify({
    ...(what === 'stop' ? { continue: false, stopReason: 'Stopped here.' } : {}),
    hookSpecificOutput: { hookEventName: 'PreToolUse', permissionDecision: 'deny', permissionDecisionReason: reason },
  }));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main();
