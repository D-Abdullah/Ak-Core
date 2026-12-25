#!/usr/bin/env node
// The context meter: a Claude Code hook that tells the session when to hand over. It never blocks or stops anything,
// and on any problem (no transcript, broken input, state not writable) it says nothing and exits 0.
//
// As a hook it reads the event as JSON on standard input:
//   PostToolUse, UserPromptSubmit  from 70%: no new large task. From 80%, or after an earlier compaction: hand over.
//   SessionStart (source compact)  hand over at once.
// Each text is given once, and again only after the next compaction. Subagents are never told.
// What was already said is kept in .scratch/session/ of the project.
//
// By hand:
//   node context-hook.mjs --handover                 the handover text
//   node context-hook.mjs --status <transcript>      tokens, window and percent, numbers only
// Option: --window <tokens>, when the window is set in a way the hook cannot see.
import fs from 'node:fs';
import path from 'node:path';
import { contextWindow, readTranscript } from './context.mjs';

const NOTICE_AT = 70;
const HANDOVER_AT = 80;

// Worded as facts: hook text that reads like a command can be taken for an injection
// (https://code.claude.com/docs/en/hooks#add-context-for-claude).
const notice = (level) => `Context meter: ${level}. The project rule from ${NOTICE_AT}% is that no new large task `
  + 'starts: running work is finished and joined, and the state file is updated.';
const handover = (reason) => `Context meter: ${reason}. The project rule at this point is that the next reply gives `
  + `the handover in one message, without being asked, and that work then goes on; this is not a reason to stop.
The state file (ai/HANDOFF.md, or the one AGENTS.md names) is brought up to date first. The message has, in this order:
1. The NEEDS YOU block: what is needed from the user, or "nothing".
2. Two lines: what is finished, and what comes next.
3. The prompt for a new conversation in one code block, ready to paste. It is short, points to the state file and the
   plan and repeats neither, names the mode to choose (auto or plan) and the first step.
If the user does not answer, work continues; the conversation compacts by itself. The message is not repeated until
after the next compaction.`;

const args = process.argv.slice(2);
const option = (name) => (args.includes(name) ? args[args.indexOf(name) + 1] : undefined);

const measure = (transcript, project) => {
  const read = readTranscript(transcript);
  const window = contextWindow({ given: option('--window'), model: read.model, project });
  return { ...read, window, percent: read.tokens === null ? null : Math.floor((read.tokens * 100) / window) };
};

// Returns the text for this event, or nothing.
const react = (input) => {
  const event = input.hook_event_name;
  const compacted = event === 'SessionStart' && input.source === 'compact';
  if (input.agent_id || (!compacted && event !== 'PostToolUse' && event !== 'UserPromptSubmit')) return null;
  const project = process.env.CLAUDE_PROJECT_DIR || input.cwd;
  const id = String(input.session_id ?? '').replace(/[^A-Za-z0-9_-]/g, '');
  if (!project || !id) return null;

  const folder = path.join(project, '.scratch/session');
  const file = path.join(folder, `${id}.json`);
  let state = {};
  try { state = JSON.parse(fs.readFileSync(file, 'utf8')); } catch { /* first time */ }

  let now = { percent: null, compactedAt: 0 };
  try { now = measure(input.transcript_path, project); } catch { if (!compacted) return null; }

  // Told before and no compaction since: nothing new to say.
  const due = (toldAt) => !toldAt || now.compactedAt > toldAt;
  const level = `the context is at ${now.percent}% of the ${now.window} token window`;
  let kind = null;
  let text = null;
  if (compacted) {
    [kind, text] = ['handover', handover('the conversation was just compacted')];
  } else if ((now.percent >= HANDOVER_AT || now.compactedAt) && due(state.handover)) {
    [kind, text] = ['handover', handover(now.percent >= HANDOVER_AT ? level : 'this conversation was compacted earlier')];
  } else if (now.percent >= NOTICE_AT && now.percent < HANDOVER_AT && due(state.notice)) {
    [kind, text] = ['notice', notice(level)];
  }
  if (!kind) return null;

  // Written before speaking: if it cannot be remembered, it would be said after every tool call.
  fs.mkdirSync(folder, { recursive: true });
  // Parallel tool calls run this hook side by side; only the one that creates the claim speaks.
  if (!compacted) fs.writeFileSync(path.join(folder, `${id}.${kind}.${state[kind] ?? 0}`), '', { flag: 'wx' });
  fs.writeFileSync(file, JSON.stringify({ ...state, [kind]: Date.now() }));
  return text;
};

try {
  if (args.includes('--handover')) {
    console.log(handover('a handover was asked for'));
  } else if (args.includes('--status')) {
    const { tokens, window, percent, compactedAt, model } = measure(option('--status'), process.env.CLAUDE_PROJECT_DIR);
    console.log(JSON.stringify({ tokens, window, percent, compactedAt, model }));
  } else {
    const input = JSON.parse(fs.readFileSync(0, 'utf8'));
    const text = react(input);
    if (text) console.log(JSON.stringify({ hookSpecificOutput: { hookEventName: input.hook_event_name, additionalContext: text } }));
  }
} catch { /* a meter that fails must not disturb the session */ }
