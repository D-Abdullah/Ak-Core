// What each part of this block changes in the home folder. Data only: nothing here reads or writes a file.
//
// Kinds of change:
//   file      the whole file. It is written only when the target holds one of the `older` texts, or, unless
//             `onlyIfThere` is set, when there is no target yet. `sha` is the text that was tested: when the file of
//             the repository is no longer that text, nothing is written.
//   lines     exact lines that are swapped. Each old line must stand in the file exactly once.
//   settings  entries that are added to `hooks` of the settings file. Nothing else in that file is touched.

const SETTINGS = '.claude/settings.json';
const HOOKS = '.claude/hooks/ak-session';
// Without node on the PATH of Claude Code, the hook ends in silence instead of failing after every tool call.
const hook = (script, matcher) => ({
  ...(matcher ? { matcher } : {}),
  hooks: [{ type: 'command', command: `command -v node >/dev/null 2>&1 || exit 0; node "$HOME/${HOOKS}/${script}"`, timeout: 10 }],
});

// Messages of Claude Code that mean "a person is needed": https://code.claude.com/docs/en/hooks#notification
const NEEDS_OWNER = ['permission_prompt', 'idle_prompt', 'elicitation_dialog', 'elicitation_url_dialog',
  'agent_needs_input', 'quota_auto_resume_stale', 'quota_auto_resume_disabled'];

export const PARTS = {
  'reply-style': {
    note: 'Restart Claude Code. The style is used when "ak-report" is chosen under /config, Output style.',
    changes: [{
      kind: 'file',
      to: '.claude/output-styles/ak-report.md',
      from: 'tooling/claude/global/output-styles/ak-report.md',
      sha: '481467bda0854a88a8188d85d6e6588062400345ef97af1eb6ed8329187de301',
      older: ['9d440297a23ec16a4f190c636915eb2e294d96d00ab68938dbf57c89a883ffce'],
    }],
  },
  language: {
    note: 'New sessions of Claude Code and Codex read the new lines.',
    changes: [{
      kind: 'lines',
      to: '.claude/CLAUDE.md',
      swap: [[
        "- Chat in the user's language. Everything written to files, code, comments, commits, PRs and prompts is English.",
        '- Always answer in English, also when the user writes in another language. Everything written to files, code, comments, commits, PRs and prompts is English.',
      ]],
    }, {
      kind: 'lines',
      to: '.codex/AGENTS.md',
      swap: [[
        '- When the user talks to you in Arabic, reply in Egyptian Arabic; keep technical terms and code in English.',
        '- Always answer in English, also when the user writes in another language.',
      ]],
    }],
  },
  'working-rules': {
    note: 'New sessions of Claude Code read the rules.',
    changes: [{
      kind: 'file',
      to: '.claude/rules/working-rules.md',
      from: 'ai/waves/global-settings/files/working-rules.md',
      sha: 'c3827f38bcaf20d25b9b73c77e2210f97f787c78475c709e294385194f2fd94b',
      older: [],
    }],
  },
  'agent-models': {
    note: 'New sessions of Claude Code read the rules.',
    changes: [{
      kind: 'file',
      to: '.claude/rules/agent-models.md',
      from: 'ai/waves/global-settings/files/agent-models.md',
      sha: '78fa546adb92f3df24f1081f7dc29d5303b45ab7efbba55467811a432aa24c5d',
      older: [],
    }],
  },
  'updated-copies': {
    note: 'New sessions use the updated files.',
    changes: [{
      kind: 'file',
      onlyIfThere: true,
      to: '.claude/agents/independent-reviewer.md',
      from: 'tooling/claude/global/agents/independent-reviewer.md',
      sha: 'a6817e2c652589e5dabac36d7317853ca399ecfb4221cd42c3b0bb3fc7089b5c',
      older: ['deaa22812cf227d0a54eb174db0a7f193f4f700ec1e89c8134626aa831ee7b61'],
    }, {
      kind: 'file',
      onlyIfThere: true,
      to: '.claude/skills/daily-report/scripts/lib/ledger.mjs',
      from: 'tooling/claude/global/skills/daily-report/scripts/lib/ledger.mjs',
      sha: '750745f271a3c4d2a455976295a7a923bd0418c09263aa8b2dc4abb9b441ff06',
      older: ['527ed75c6093c8cc52a96cedfc27115e0936a6a9a8631f8512fcb3cef3b38a67'],
    }, {
      kind: 'file',
      onlyIfThere: true,
      to: '.claude/skills/daily-report/scripts/lib/lock.mjs',
      from: 'tooling/claude/global/skills/daily-report/scripts/lib/lock.mjs',
      sha: 'f9aff45ca5c8b08d19c231afecb3f295e4a7f72806d771ec963076a5956ff627',
      older: ['bf40ccbeb3b85e3b6ed285710f2f94ed3e9ec9f12236110ed12fb3da87c90258'],
    }],
  },
  'context-meter': {
    note: 'Running sessions pick the hook up by themselves.',
    changes: [{
      kind: 'file',
      to: `${HOOKS}/context.mjs`,
      from: 'tooling/session/context.mjs',
      sha: '918ccfe0ba454bc2b1eb18a983ee6f5b923f970837cff3b3a804c52c2c2da57e',
      older: [],
    }, {
      kind: 'file',
      to: `${HOOKS}/context-meter.mjs`,
      from: 'ai/waves/global-settings/files/context-meter.mjs',
      sha: '336612bdc3e8f382c3822337580e523ce830202f7072b599621e31dc2748adba',
      older: [],
    }, {
      kind: 'settings',
      to: SETTINGS,
      add: {
        SessionStart: hook('context-meter.mjs', 'compact'),
        UserPromptSubmit: hook('context-meter.mjs'),
        PostToolUse: hook('context-meter.mjs'),
      },
    }],
  },
  'owner-notice': {
    note: 'Running sessions pick the hook up by themselves. It needs notify-send (Linux).',
    changes: [{
      kind: 'file',
      to: `${HOOKS}/owner-notice.mjs`,
      from: 'ai/waves/global-settings/files/owner-notice.mjs',
      sha: '0e4ceba82fd5a26d5655e85fc7a3919edaa75bd4563d3fa83db2c70294f111b3',
      older: [],
    }, {
      kind: 'settings',
      to: SETTINGS,
      add: { Notification: hook('owner-notice.mjs', NEEDS_OWNER.join('|')) },
    }],
  },
};
