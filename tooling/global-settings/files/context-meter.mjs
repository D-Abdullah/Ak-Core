#!/usr/bin/env node
// The context meter for every project: a Claude Code hook that tells a session when its context fills up. It never
// blocks or stops anything, sends nothing anywhere, and on any problem it says nothing and exits 0.
//
// It reads the event as JSON on standard input:
//   PostToolUse, UserPromptSubmit  from 70%: no new large task. From 80%, or after an earlier compaction: hand over.
//   SessionStart (source compact)  hand over at once.
// Each text is given once, and again only after the next compaction. Subagents are never told, and a project that has a
// meter of its own (context-hook.mjs in its settings) is left to that one.
// What was already said is kept in small files in ~/.local/state/ak-context-meter/, never in the project.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { readTranscript } from './context.mjs';

const NOTICE_AT = 70;
const HANDOVER_AT = 80;
const env = process.env;
const home = env.HOME || os.homedir();

// Worded as facts: hook text that reads like a command can be taken for an injection
// (https://code.claude.com/docs/en/hooks#add-context-for-claude).
const notice = (level) => `Context meter: ${level}. The user's rule from ${NOTICE_AT}% is that no new large task starts: `
  + 'running work is finished, and the state or handoff file of the project, if there is one, is updated.';
const handover = (reason) => `Context meter: ${reason}. The user's rule at this point is that the next reply gives the `
  + `handover in one message, without being asked, and that work then goes on; this is not a reason to stop.
The state or handoff file of the project, if there is one, is brought up to date first. The message has, in this order:
1. What is needed from the user, or "nothing".
2. Two lines: what is finished, and what comes next.
3. The prompt for a new conversation in one code block, ready to paste: short, pointing to the files that hold the state
   and the plan, with the first step.
The message is not repeated until after the next compaction.`;

// 200000, 200k or 1M; less than 100000 is not a size that Claude Code accepts.
const size = (value) => {
  const m = /^(\d+(?:\.\d+)?)([km]?)$/i.exec(String(value ?? '').trim());
  const n = m ? Number(m[1]) * ({ k: 1e3, m: 1e6 }[m[2].toLowerCase()] ?? 1) : 0;
  return n >= 100_000 ? n : null;
};
const readText = (file) => { try { return fs.readFileSync(file, 'utf8'); } catch { return ''; } };
const readJson = (file) => { try { return JSON.parse(readText(file)) ?? {}; } catch { return {}; } };

// Where Claude Code compacts, from https://code.claude.com/docs/en/model-config#context-window-and-auto-compaction:
// the variable, then the settings, then 400000 for models with a window of 1M and 200000 for the others. A size that
// was given with --autocompact or by managed settings cannot be seen from here.
const windowOf = (model, settings) => {
  const name = String(model ?? '').replace(/(-\d{8})?(\[1m\])?$/, '');
  const [, family, major, minor = 0] = /(fable|opus|sonnet|haiku)-(\d+)(?:-(\d{1,2}))?$/.exec(name) ?? [];
  const first = { fable: 0, opus: 4.7, sonnet: 5, haiku: 5.5 }[family] ?? Infinity;
  const large = Number(`${major}.${minor}`) >= first && !env.CLAUDE_CODE_DISABLE_1M_CONTEXT;
  let chosen = size(env.CLAUDE_CODE_AUTO_COMPACT_WINDOW);
  for (const one of chosen ? [] : settings) {
    const value = one.modelSettings?.[name]?.autoCompactWindow ?? one.autoCompactWindow;
    if (value === undefined) continue;
    chosen = size(value);
    break;
  }
  return Math.min(chosen ?? (large ? 400_000 : 200_000), large || !family ? 1_000_000 : 200_000);
};

// Returns the text for this event, or nothing.
const react = (input) => {
  const event = input.hook_event_name;
  const compacted = event === 'SessionStart' && input.source === 'compact';
  if (input.agent_id || (!compacted && event !== 'PostToolUse' && event !== 'UserPromptSubmit')) return null;
  const project = env.CLAUDE_PROJECT_DIR || input.cwd;
  const id = String(input.session_id ?? '').replace(/[^A-Za-z0-9_-]/g, '');
  if (!project || !id) return null;
  const files = ['settings.local.json', 'settings.json'].map((name) => path.join(project, '.claude', name));
  if (files.some((file) => readText(file).includes('context-hook.mjs'))) return null;
  files.push(path.join(env.CLAUDE_CONFIG_DIR || path.join(home, '.claude'), 'settings.json'));

  const folder = path.join(home, '.local/state/ak-context-meter');
  const file = path.join(folder, `${id}.json`);
  const state = readJson(file);
  let now = { tokens: null, compactedAt: 0 };
  try { now = readTranscript(input.transcript_path); } catch { if (!compacted) return null; }
  const window = windowOf(now.model, files.map(readJson));
  const percent = now.tokens === null ? 0 : Math.floor((now.tokens * 100) / window);

  // Told before and no compaction since: nothing new to say.
  const due = (toldAt) => !toldAt || now.compactedAt > toldAt;
  const level = `the context is at ${percent}% of the ${window} token window`;
  let kind = null;
  let text = null;
  if (compacted) {
    [kind, text] = ['handover', handover('the conversation was just compacted')];
  } else if ((percent >= HANDOVER_AT || now.compactedAt) && due(state.handover)) {
    [kind, text] = ['handover', handover(percent >= HANDOVER_AT ? level : 'this conversation was compacted earlier')];
  } else if (percent >= NOTICE_AT && percent < HANDOVER_AT && due(state.notice)) {
    [kind, text] = ['notice', notice(level)];
  }
  if (!kind) return null;

  // Written before speaking: if it cannot be remembered, it would be said after every tool call.
  fs.mkdirSync(folder, { recursive: true, mode: 0o700 });
  // Parallel tool calls run this hook side by side; only the one that creates the claim speaks.
  if (!compacted) fs.writeFileSync(path.join(folder, `${id}.${kind}.${state[kind] ?? 0}`), '', { flag: 'wx' });
  fs.writeFileSync(file, JSON.stringify({ ...state, [kind]: Date.now() }));
  return text;
};

try {
  const input = JSON.parse(fs.readFileSync(0, 'utf8'));
  const text = react(input);
  if (text) console.log(JSON.stringify({ hookSpecificOutput: { hookEventName: input.hook_event_name, additionalContext: text } }));
} catch { /* a meter that fails must not disturb the session */ }
