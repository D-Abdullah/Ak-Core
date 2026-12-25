// Reads how full the context of a Claude Code session is, from the end of its transcript.
// It does not decide what to say and it writes nothing.
//
// What is relied on:
// - Each reply of the model carries `message.usage`; the context is input + cache creation + cache read tokens, the
//   same sum the status line documents (https://code.claude.com/docs/en/statusline).
// - A compaction leaves a `system` line with subtype `compact_boundary`. The transcript format is not documented, so
//   this is an observation; the SessionStart hook with source `compact` covers the case where it changes.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

/** How much of the end of a transcript is read. Transcripts grow past 100 MB and the hook runs after every tool. */
export const TAIL_BYTES = 8 * 1024 * 1024;
/** Counted against when no window is configured: an early handover costs little, a late one is lost. */
export const DEFAULT_WINDOW = 200_000;

const tail = (file, bytes) => {
  const fd = fs.openSync(file, 'r');
  try {
    const { size } = fs.fstatSync(fd);
    const buffer = Buffer.alloc(Math.min(size, bytes));
    const read = fs.readSync(fd, buffer, 0, buffer.length, size - buffer.length);
    const lines = buffer.toString('utf8', 0, read).split('\n');
    if (size > buffer.length) lines.shift(); // starts in the middle of a line
    return lines;
  } finally {
    fs.closeSync(fd);
  }
};

/**
 * `tokens` of the last reply of the main conversation (null when there is none since the last compaction), its
 * `model`, and `compactedAt`, the time of the last compaction in milliseconds (0 when none is in the tail).
 */
export const readTranscript = (file, bytes = TAIL_BYTES) => {
  const found = { tokens: null, model: null, compactedAt: 0 };
  const lines = tail(file, bytes);
  let searchUsage = true;
  for (let i = lines.length - 1; i >= 0; i--) {
    const line = lines[i];
    const boundary = line.includes('compact_boundary') || line.includes('isCompactSummary');
    if (!boundary && !(searchUsage && line.includes('"usage"'))) continue;
    let entry;
    try { entry = JSON.parse(line); } catch { continue; } // half-written last line
    if (!entry || entry.isSidechain) continue;
    if (entry.type === 'system' && entry.subtype === 'compact_boundary') {
      found.compactedAt = Date.parse(entry.timestamp) || 1;
      break; // anything older describes a context that no longer exists
    }
    // The summary line follows the boundary; the boundary carries the time of the compaction.
    if (entry.isCompactSummary === true) {
      found.compactedAt ||= Date.parse(entry.timestamp) || 1;
      searchUsage = false;
      continue;
    }
    const usage = searchUsage && entry.type === 'assistant' && entry.message?.usage;
    if (!usage || entry.message.model === '<synthetic>') continue;
    const tokens = (usage.input_tokens || 0) + (usage.cache_creation_input_tokens || 0) + (usage.cache_read_input_tokens || 0);
    if (!tokens) continue;
    Object.assign(found, { tokens, model: entry.message.model ?? null });
    searchUsage = false;
  }
  return found;
};

// Claude Code accepts 200000, 200k or 1M and treats less than 100000 as too small.
const size = (value) => {
  const m = /^(\d+(?:\.\d+)?)([kKmM]?)$/.exec(String(value ?? '').trim());
  const n = m ? Number(m[1]) * ({ k: 1e3, m: 1e6 }[m[2].toLowerCase()] ?? 1) : 0;
  return n >= 100_000 ? n : null;
};

/**
 * The auto-compact window in tokens: the given value, else the environment variable, else `autoCompactWindow` of the
 * settings files (https://code.claude.com/docs/en/model-config#set-the-auto-compact-window), else the default.
 * The `--autocompact` launch flag and managed settings cannot be seen from here.
 */
export const contextWindow = ({ given, model, project, environment = process.env } = {}) => {
  const direct = size(given) ?? size(environment.CLAUDE_CODE_AUTO_COMPACT_WINDOW);
  if (direct) return direct;
  const user = environment.CLAUDE_CONFIG_DIR || path.join(environment.HOME || os.homedir(), '.claude');
  const files = [
    ...(project ? [path.join(project, '.claude/settings.local.json'), path.join(project, '.claude/settings.json')] : []),
    path.join(user, 'settings.json'),
  ];
  const name = String(model ?? '').replace(/(-\d{8})?(\[1m\])?$/, '');
  for (const file of files) {
    try {
      const settings = JSON.parse(fs.readFileSync(file, 'utf8'));
      const value = settings.modelSettings?.[name]?.autoCompactWindow ?? settings.autoCompactWindow;
      if (value === 'auto') break;
      if (size(value)) return size(value);
    } catch { /* a missing or broken settings file says nothing */ }
  }
  return DEFAULT_WINDOW;
};
