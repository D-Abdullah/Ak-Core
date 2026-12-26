#!/usr/bin/env node
// A desktop notice with a sound when Claude Code waits for a person: a hook for the event `Notification`
// (https://code.claude.com/docs/en/hooks#notification). It shows the name of the project folder and one fixed sentence,
// never the message of the session, since a notice can be read on a locked or shared screen.
// It needs notify-send for the notice and canberra-gtk-play for the sound (Linux). When one of them is missing, that
// half stays away. It never blocks a session, and on any problem it exits 0 and says nothing.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const TEXTS = {
  permission_prompt: 'A permission is needed before work goes on.',
  idle_prompt: 'The reply is ready. It waits for your next message.',
  elicitation_dialog: 'A tool asks you a question.',
  elicitation_url_dialog: 'A tool asks you to open a page.',
  agent_needs_input: 'An agent needs your answer.',
  quota_auto_resume_stale: 'Work did not go on by itself after the usage limit.',
  quota_auto_resume_disabled: 'Work does not go on by itself after the usage limit.',
};

try {
  const input = JSON.parse(fs.readFileSync(0, 'utf8'));
  if (Object.hasOwn(TEXTS, input.notification_type)) {
    const project = path.basename(String(input.cwd ?? '')) || 'Claude Code';
    const options = { stdio: 'ignore', timeout: 4000 };
    spawnSync('notify-send', ['--app-name=Claude Code', '--', `Claude Code: ${project}`, TEXTS[input.notification_type]], options);
    spawnSync('canberra-gtk-play', ['--id=message-new-instant'], options);
  }
} catch { /* a notice that fails must not disturb the session */ }
