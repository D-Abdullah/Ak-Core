// Tests of this block. Run: node --test ai/waves/global-settings/global-settings.test.mjs
// Every test works in a home folder of its own below the temporary folder; the real home is never read or written.
// The older copies come from the history of this repository, so a clone without history cannot run them, and says so.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { REPO, sha256 } from './lib.mjs';
import { PARTS } from './parts.mjs';

const here = import.meta.dirname;
const ALL = Object.keys(PARTS);
const SETTINGS = '.claude/settings.json';
const SECRET = 'value-that-must-never-be-printed';

const temp = (t) => {
  const dir = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'global-settings-')));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  return dir;
};
const write = (home, name, bytes, mode = 0o644) => {
  fs.mkdirSync(path.dirname(path.join(home, name)), { recursive: true });
  fs.writeFileSync(path.join(home, name), bytes, { mode });
  fs.chmodSync(path.join(home, name), mode);
};
const text = (home, name) => fs.readFileSync(path.join(home, name), 'utf8');
const json = (home, name = SETTINGS) => JSON.parse(text(home, name));
const history = (commit, file) => {
  const r = spawnSync('git', ['show', `${commit}:${file}`], { cwd: REPO });
  assert.equal(r.status, 0, `the history of ${file} is needed: ${r.stderr}`);
  return r.stdout;
};

// Every path with its kind, mode and bytes; links are not followed.
const picture = (home) => Object.fromEntries(fs.readdirSync(home, { recursive: true }).sort().map((name) => {
  const stat = fs.lstatSync(path.join(home, name));
  const mode = (stat.mode & 0o777).toString(8);
  if (stat.isSymbolicLink()) return [name, `link ${fs.readlinkSync(path.join(home, name))}`];
  return [name, stat.isDirectory() ? `folder ${mode}` : `file ${mode} ${sha256(fs.readFileSync(path.join(home, name)))}`];
}));

const start = (before, script, home, part, ...more) => {
  const r = spawnSync(process.execPath, [...before, path.join(here, script), '--part', part, '--home', home, ...more], { encoding: 'utf8' });
  assert.ok(!`${r.stdout}${r.stderr}`.includes(SECRET), 'a value of the settings file was printed');
  return r;
};
const run = (...args) => start([], ...args);
// Runs a script with a few lines of code in front, which can replace functions of `fs`.
const runWith = (code, ...args) => start(['--import', `data:text/javascript,${encodeURIComponent(`import fs from 'node:fs';\n${code}`)}`], ...args);
const done = (script, home, part) => {
  const r = run(script, home, part, '--yes');
  assert.equal(r.status, 0, r.stderr);
  return r.stdout;
};
const refused = (home, part, reason, script = 'apply.mjs') => {
  const before = picture(home);
  for (const more of [[], ['--yes']]) {
    const r = run(script, home, part, ...more);
    assert.equal(r.status, 1, r.stdout);
    assert.match(r.stderr, reason);
    assert.deepEqual(picture(home), before, 'a refusal changes nothing');
  }
};

const GLOBAL = 'tooling/claude/global';
const LEDGER = '.claude/skills/daily-report/scripts/lib/ledger.mjs';
// Four spaces, no newline at the end, an escaped letter and an odd order: a rewrite cannot give these bytes by chance.
const OWN_SETTINGS = `{
    "zeta": "\\u0061",
    "env": { "SOME_KEY": "${SECRET}" },
    "permissions": {"deny": ["Read(~/x)"], "allow": []},
    "hooks": {
        "PostToolUse": [{"matcher": "Bash", "hooks": [{"type": "command", "command": "echo mine", "timeout": 10}]}]
    },
    "model": "opus"
}`;
// The home that this block was written for: the older copies, the old language lines and settings of the owner.
const olderHome = (t) => {
  const home = temp(t);
  write(home, '.claude/output-styles/ak-report.md', history('e73400d', `${GLOBAL}/output-styles/ak-report.md`));
  write(home, '.claude/agents/independent-reviewer.md', history('e73400d', `${GLOBAL}/agents/independent-reviewer.md`));
  write(home, LEDGER, history('33ff695', `${GLOBAL}/skills/daily-report/scripts/lib/ledger.mjs`));
  write(home, LEDGER.replace('ledger', 'lock'), history('732ff56', `${GLOBAL}/skills/daily-report/scripts/lib/lock.mjs`));
  write(home, '.claude/CLAUDE.md', history('51a210d', `${GLOBAL}/CLAUDE.global.md`));
  write(home, '.codex/AGENTS.md', history('51a210d', 'tooling/codex/AGENTS.global.md'), 0o600);
  write(home, SETTINGS, OWN_SETTINGS, 0o600);
  return home;
};

test('without --yes nothing is changed, in both directions', (t) => {
  const home = olderHome(t);
  const before = picture(home);
  for (const part of ALL) {
    const r = run('apply.mjs', home, part);
    assert.equal(r.status, 0, r.stderr);
    assert.match(r.stdout, /Add --yes/);
  }
  assert.deepEqual(picture(home), before);
  done('apply.mjs', home, 'owner-notice');
  const applied = picture(home);
  assert.match(run('undo.mjs', home, 'owner-notice').stdout, /Add --yes/);
  assert.deepEqual(picture(home), applied);
});

// The whole block, from start to undo, with the parts undone in three different orders.
const orders = { same: ALL, reverse: ALL.toReversed(), mixed: [...ALL.slice(3), ...ALL.slice(0, 3)] };
for (const [name, order] of Object.entries(orders)) {
  test(`the whole block on a home with older copies, undone in ${name} order, leaves no difference`, (t) => {
    const home = olderHome(t);
    const before = picture(home);
    for (const part of ALL) assert.match(done('apply.mjs', home, part), /Done\./);
    for (const { kind, to, sha, swap, add } of ALL.flatMap((part) => PARTS[part].changes)) {
      if (kind === 'file') assert.equal(sha256(fs.readFileSync(path.join(home, to))), sha);
      if (kind === 'lines') for (const [from, into] of swap) assert.ok(!text(home, to).includes(from) && text(home, to).includes(into));
      if (kind === 'settings') for (const [event, entry] of Object.entries(add)) assert.deepEqual(json(home).hooks[event].at(-1), entry);
    }
    const applied = picture(home);
    for (const [file, was] of Object.entries(before)) assert.equal(applied[file].split(' ')[1], was.split(' ')[1], `the mode of ${file}`);
    for (const part of ALL) assert.match(done('apply.mjs', home, part), /Nothing to do/);
    assert.deepEqual(picture(home), applied, 'a second run changes nothing');
    for (const part of order) assert.match(done('undo.mjs', home, part), /undone/);
    assert.deepEqual(picture(home), before);
    for (const part of order) assert.match(done('undo.mjs', home, part), /Nothing to do/);
    assert.deepEqual(picture(home), before);
  });

  test(`the whole block on an empty home, undone in ${name} order, leaves it empty`, (t) => {
    const home = temp(t);
    for (const part of ALL) done('apply.mjs', home, part);
    assert.deepEqual(Object.keys(json(home)), ['hooks']);
    assert.equal(fs.statSync(path.join(home, SETTINGS)).mode & 0o777, 0o600);
    assert.ok(!fs.existsSync(path.join(home, LEDGER)), 'an update does not install');
    assert.ok(!fs.existsSync(path.join(home, '.claude/CLAUDE.md')));
    for (const part of order) done('undo.mjs', home, part);
    assert.deepEqual(picture(home), {});
  });
}

test('each part works alone', (t) => {
  for (const part of ALL) {
    const home = olderHome(t);
    const before = picture(home);
    done('apply.mjs', home, part);
    assert.notDeepEqual(picture(home), before);
    done('undo.mjs', home, part);
    assert.deepEqual(picture(home), before, part);
  }
});

test('the settings of the owner survive, and the kept copy is for the owner only', (t) => {
  const home = olderHome(t);
  done('apply.mjs', home, 'context-meter');
  const { hooks, ...rest } = json(home);
  const { hooks: own, ...before } = JSON.parse(OWN_SETTINGS);
  assert.deepEqual(rest, before);
  assert.deepEqual(hooks.PostToolUse[0], own.PostToolUse[0]);
  const store = path.join(home, '.config/ak-global-settings');
  assert.equal(fs.statSync(store).mode & 0o777, 0o700);
  assert.deepEqual(fs.readFileSync(path.join(store, 'backups', sha256(OWN_SETTINGS)), 'utf8'), OWN_SETTINGS);
  for (const name of fs.readdirSync(path.join(store, 'backups'))) assert.equal(fs.statSync(path.join(store, 'backups', name)).mode & 0o777, 0o600);
});

test('undo keeps what the owner changed later in the settings and in the language files', (t) => {
  const home = olderHome(t);
  done('apply.mjs', home, 'owner-notice');
  done('apply.mjs', home, 'context-meter');
  done('apply.mjs', home, 'language');
  const settings = json(home);
  settings.theme = 'dark';
  settings.hooks.Notification.push({ hooks: [{ type: 'command', command: 'echo later' }] });
  fs.writeFileSync(path.join(home, SETTINGS), JSON.stringify(settings));
  fs.appendFileSync(path.join(home, '.claude/CLAUDE.md'), 'A later line.\n');
  for (const part of ['owner-notice', 'context-meter', 'language']) done('undo.mjs', home, part);
  const expected = JSON.parse(OWN_SETTINGS);
  expected.hooks.Notification = [{ hooks: [{ type: 'command', command: 'echo later' }] }];
  assert.deepEqual(json(home), { ...expected, theme: 'dark' });
  assert.equal(text(home, '.claude/CLAUDE.md'), `${history('51a210d', `${GLOBAL}/CLAUDE.global.md`)}A later line.\n`);
});

test('a file with edits of the owner is refused, before and after', (t) => {
  const home = olderHome(t);
  fs.appendFileSync(path.join(home, LEDGER), '// mine\n');
  refused(home, 'updated-copies', /not a version that this block knows/);
  done('apply.mjs', home, 'working-rules');
  fs.appendFileSync(path.join(home, '.claude/rules/working-rules.md'), 'mine\n');
  refused(home, 'working-rules', /was edited since/, 'undo.mjs');
  refused(home, 'working-rules', /not a version that this block knows/);
});

test('a language file without the expected line is refused, also when only the second one is wrong', (t) => {
  const home = olderHome(t);
  write(home, '.codex/AGENTS.md', 'Something else.\n');
  refused(home, 'language', /\.codex\/AGENTS\.md does not hold the expected line exactly once/);
  const [[from]] = PARTS.language.changes[1].swap;
  write(home, '.codex/AGENTS.md', `${from}\n${from}\n`);
  refused(home, 'language', /exactly once/);
});

test('a broken or odd settings file is refused, and its text is not shown', (t) => {
  for (const bad of [`{"env": {"K": "${SECRET}"},}`, `"${SECRET}"`, '[]', 'null', '', '{"hooks": []}', '{"hooks": {"Stop": {}}}',
    `{"a": 12345678901234567890, "b": "${SECRET}"}`, '{"a": 1.0}', `{"env": {"K": "${SECRET}", "\\u004b": "x"}}`,
    Buffer.from([0x7b, 0xff, 0x7d]), '\uFEFF{}']) {
    const home = temp(t);
    write(home, SETTINGS, bad, 0o600);
    const reason = /not valid JSON|expected form|not UTF-8|has a number|same key twice/;
    refused(home, 'owner-notice', reason);
    refused(home, 'context-meter', reason);
  }
});

test('an edited entry of this block is refused in both directions', (t) => {
  const home = olderHome(t);
  done('apply.mjs', home, 'owner-notice');
  write(home, SETTINGS, text(home, SETTINGS).replace('permission_prompt|', ''), 0o600);
  refused(home, 'owner-notice', /was edited/);
  refused(home, 'owner-notice', /was edited/, 'undo.mjs');
});

test('a link is refused as the file, as a folder above it, as the record and as a hard link', (t) => {
  const outside = temp(t);
  write(outside, 'settings.json', OWN_SETTINGS);
  const linked = (name, target, kind = 'symlinkSync') => {
    const home = temp(t);
    fs.mkdirSync(path.dirname(path.join(home, name)), { recursive: true });
    fs[kind](target, path.join(home, name));
    return home;
  };
  const before = picture(outside);
  refused(linked(SETTINGS, path.join(outside, 'settings.json')), 'owner-notice', /is a link/);
  refused(linked(SETTINGS, path.join(outside, 'missing')), 'owner-notice', /is a link/);
  refused(linked('.claude', outside), 'owner-notice', /is a link/);
  refused(linked('.config/ak-global-settings', outside), 'working-rules', /is a link/);
  refused(linked(SETTINGS, path.join(outside, 'settings.json'), 'linkSync'), 'owner-notice', /hard link/);
  assert.deepEqual(picture(outside), before);

  const home = olderHome(t);
  done('apply.mjs', home, 'working-rules');
  const file = path.join(home, '.claude/rules/working-rules.md');
  fs.renameSync(file, path.join(home, 'moved.md'));
  fs.symlinkSync('../../moved.md', file);
  refused(home, 'working-rules', /is a link/, 'undo.mjs');
});

test('a run that was cut off can be finished and can be undone', (t) => {
  const cut = () => {
    const home = olderHome(t);
    const before = picture(home);
    done('apply.mjs', home, 'updated-copies');
    // The state right before the last write: the record is there, the last file is still the old one.
    write(home, LEDGER.replace('ledger', 'lock'), history('732ff56', `${GLOBAL}/skills/daily-report/scripts/lib/lock.mjs`));
    return { home, before };
  };
  const finished = cut();
  done('apply.mjs', finished.home, 'updated-copies');
  done('undo.mjs', finished.home, 'updated-copies');
  assert.deepEqual(picture(finished.home), finished.before);
  const undone = cut();
  done('undo.mjs', undone.home, 'updated-copies');
  assert.deepEqual(picture(undone.home), undone.before);
});

test('a lock of another run, a damaged record and a damaged backup are refused', (t) => {
  const home = olderHome(t);
  fs.writeFileSync(path.join(home, '.ak-global-settings.lock'), '');
  const r = run('apply.mjs', home, 'reply-style', '--yes');
  assert.equal(r.status, 1);
  assert.match(r.stderr, /Another run is active/);
  fs.rmSync(path.join(home, '.ak-global-settings.lock'));
  done('apply.mjs', home, 'reply-style');
  const store = '.config/ak-global-settings';
  const [kept] = fs.readdirSync(path.join(home, store, 'backups'));
  write(home, `${store}/backups/${kept}`, 'x', 0o600);
  refused(home, 'reply-style', /missing or damaged/, 'undo.mjs');
  for (const bad of ['{', '{}', 'null', '[]', '{"folders": [], "parts": []}', '{"folders": [], "parts": {"reply-style": null}}']) {
    write(home, `${store}/state.json`, bad, 0o600);
    refused(home, 'reply-style', /is damaged/, 'undo.mjs');
  }
  fs.rmSync(path.join(home, store, 'state.json'));
  refused(home, 'reply-style', /state\.json is missing, but old files are kept/, 'undo.mjs');
  refused(home, 'owner-notice', /state\.json is missing, but old files are kept/);
});

test('undo brings back a file that is missing by now, with its bytes and mode', (t) => {
  for (const [part, file] of [['owner-notice', SETTINGS], ['reply-style', '.claude/output-styles/ak-report.md'], ['language', '.codex/AGENTS.md']]) {
    for (const gone of [file, path.dirname(file)]) {
      const home = olderHome(t);
      const before = picture(home);
      done('apply.mjs', home, part);
      if (gone !== file) for (const name of Object.keys(before)) if (name.startsWith(`${gone}/`) && name !== file) delete before[name];
      fs.rmSync(path.join(home, gone), { recursive: true });
      const missing = picture(home);
      assert.match(run('undo.mjs', home, part).stdout, /is missing; bring back the exact old bytes/);
      assert.deepEqual(picture(home), missing);
      assert.match(done('undo.mjs', home, part), /is missing; bring back the exact old bytes/);
      const after = picture(home);
      assert.equal(after[file], before[file]);
      assert.ok(!Object.keys(after).some((name) => name.includes('ak-global-settings')));
    }
  }
});

test('undo works when the backups folder is gone and nothing in it is needed', (t) => {
  const home = temp(t);
  done('apply.mjs', home, 'working-rules');
  fs.rmdirSync(path.join(home, '.config/ak-global-settings/backups'));
  done('undo.mjs', home, 'working-rules');
  assert.deepEqual(picture(home), {});
});

test('entries that the owner already had, and an empty "hooks", survive undo', (t) => {
  const home = temp(t);
  const { SessionStart, PostToolUse } = PARTS['context-meter'].changes.at(-1).add;
  write(home, SETTINGS, JSON.stringify({ hooks: { SessionStart: [SessionStart], PostToolUse: [PostToolUse] } }));
  done('apply.mjs', home, 'context-meter');
  write(home, SETTINGS, JSON.stringify({ ...json(home), theme: 'dark' }));
  done('undo.mjs', home, 'context-meter');
  assert.deepEqual(json(home), { hooks: { SessionStart: [SessionStart], PostToolUse: [PostToolUse] }, theme: 'dark' });
  write(home, SETTINGS, '{"hooks":null, "a":1}');
  const empty = picture(home);
  for (const order of Object.values(orders)) {
    for (const part of ALL) done('apply.mjs', home, part);
    for (const part of order) done('undo.mjs', home, part);
    assert.deepEqual(picture(home), empty);
  }
  done('apply.mjs', home, 'owner-notice');
  write(home, SETTINGS, JSON.stringify({ ...json(home), a: 2 }));
  done('undo.mjs', home, 'owner-notice');
  assert.deepEqual(json(home), { hooks: null, a: 2 });
});

test('an edited entry in the kept settings of a later part is named before anything is changed', (t) => {
  const home = olderHome(t);
  done('apply.mjs', home, 'owner-notice');
  const good = text(home, SETTINGS);
  write(home, SETTINGS, good.replace('permission_prompt|', ''), 0o600);
  done('apply.mjs', home, 'context-meter');
  write(home, SETTINGS, text(home, SETTINGS).replace('"matcher": "idle_prompt', '"matcher": "permission_prompt|idle_prompt'), 0o600);
  refused(home, 'owner-notice', /Undo "context-meter" first/, 'undo.mjs');
  done('undo.mjs', home, 'context-meter');
  done('undo.mjs', home, 'owner-notice');
  assert.equal(text(home, SETTINGS), OWN_SETTINGS);
});

test('a target that changes between the check and the write is not overwritten', (t) => {
  // The owner saves the file at the moment when the new text is ready beside it.
  const save = `const open = fs.openSync;
    fs.openSync = (file, ...more) => {
      const target = /^(.*settings\\.json)\\.[0-9a-f]+\\.tmp$/.exec(file)?.[1];
      if (target) fs.appendFileSync(target, '\\n');
      return open(file, ...more);
    };`;
  const home = olderHome(t);
  const first = runWith(save, 'apply.mjs', home, 'owner-notice', '--yes');
  assert.equal(first.status, 1);
  assert.match(first.stderr, /changed while this ran/);
  assert.equal(text(home, SETTINGS), `${OWN_SETTINGS}\n`);
  done('undo.mjs', home, 'owner-notice');
  assert.equal(text(home, SETTINGS), `${OWN_SETTINGS}\n`);
  done('apply.mjs', home, 'owner-notice');
  const applied = text(home, SETTINGS);
  const second = runWith(save, 'undo.mjs', home, 'owner-notice', '--yes');
  assert.equal(second.status, 1);
  assert.match(second.stderr, /changed while this ran/);
  assert.equal(text(home, SETTINGS), `${applied}\n`);
});

// Kills the process right before its change number `n` on the disk.
const killAt = (n) => `let left = ${n};
  for (const name of ['openSync', 'writeFileSync', 'renameSync', 'mkdirSync', 'rmSync', 'rmdirSync']) {
    const real = fs[name];
    fs[name] = (...args) => {
      if ((name !== 'openSync' || args[1] === 'wx') && --left === 0) process.kill(process.pid, 'SIGKILL');
      return real(...args);
    };
  }`;
for (const part of ['reply-style', 'context-meter']) {
  for (const script of ['apply.mjs', 'undo.mjs']) {
    test(`${script} of ${part}, killed before each of its changes: undo brings back every byte`, (t) => {
      const model = olderHome(t);
      const files = (home) => Object.fromEntries(Object.entries(picture(home)).filter(([name, what]) => what.startsWith('file') && !name.endsWith('.tmp')));
      const before = files(model);
      if (script === 'undo.mjs') done('apply.mjs', model, part);
      let n = 0;
      for (;;) {
        n += 1;
        const home = temp(t);
        fs.cpSync(model, home, { recursive: true });
        const r = runWith(killAt(n), script, home, part, '--yes');
        if (r.status === 0) break;
        assert.equal(r.signal, 'SIGKILL', r.stderr);
        if (part === 'context-meter' && text(home, SETTINGS).includes('context-meter.mjs')) {
          for (const name of ['context.mjs', 'context-meter.mjs']) assert.ok(fs.existsSync(path.join(home, '.claude/hooks/ak-session', name)), `the hook names ${name}, change ${n}`);
        }
        fs.rmSync(path.join(home, '.ak-global-settings.lock'), { force: true });
        done('undo.mjs', home, part);
        assert.deepEqual(files(home), before, `change ${n}`);
        assert.deepEqual(Object.keys(picture(home)).filter((name) => name.includes('ak-global-settings/backups/')), [], `change ${n}`);
      }
      assert.ok(n > 10, `only ${n} changes were seen`);
    });
  }
}

test('wrong arguments change nothing, and moved settings folders are not guessed', (t) => {
  const home = temp(t);
  const call = (args, environment = {}) => spawnSync(process.execPath, [path.join(here, 'apply.mjs'), ...args],
    { encoding: 'utf8', env: { PATH: process.env.PATH, HOME: home, ...environment } });
  for (const args of [[], ['--part'], ['--part', 'nothing'], ['--part', 'constructor'], ['--part', 'language', '--home'], ['--part', 'working-rules', '--yess'],
    ['--part', 'working-rules', '--home', path.join(home, 'none'), '--yes']]) assert.equal(call(args).status, 1, args.join(' '));
  assert.match(call(['--part', 'working-rules', '--yes'], { CLAUDE_CONFIG_DIR: home }).stderr, /CLAUDE_CONFIG_DIR is set/);
  assert.deepEqual(picture(home), {});
  assert.equal(call(['--part', 'working-rules', '--yes']).status, 0, 'without --home it is the home of the user');
  assert.ok(fs.existsSync(path.join(home, '.claude/rules/working-rules.md')));
});

// The two hooks, run through the exact command that the settings file gets.
const command = (home, event) => json(home).hooks[event].at(-1).hooks[0].command;
const fire = (home, event, input, environment = {}) => {
  const r = spawnSync('/bin/sh', ['-c', command(home, event)], {
    input: typeof input === 'string' ? input : JSON.stringify(input), encoding: 'utf8',
    env: { PATH: process.env.PATH, HOME: home, ...environment },
  });
  assert.equal(r.status, 0, r.stderr);
  assert.equal(r.stderr, '');
  return r.stdout;
};

test('the notice shows a fixed sentence and the project, for the messages that need a person', (t) => {
  const home = temp(t);
  done('apply.mjs', home, 'owner-notice');
  const tools = path.join(home, 'tools');
  const log = path.join(home, 'log');
  for (const name of ['notify-send', 'canberra-gtk-play']) {
    write(home, `tools/${name}`, `#!/bin/sh\nprintf '%s\\n' "${name}" "$@" >> "$LOG"\n`, 0o755);
  }
  // The sample input of https://code.claude.com/docs/en/hooks#notification-input, read on 2026-12-26.
  const sample = {
    session_id: 'abc123', transcript_path: '/Users/me/.claude/projects/x/00893aaf-19fa-41d2-8238-13269b9b3ca0.jsonl', cwd: '/work/--my shop',
    hook_event_name: 'Notification', message: 'Claude needs your permission', notification_type: 'permission_prompt',
  };
  const environment = { PATH: `${tools}:${process.env.PATH}`, LOG: log };
  assert.equal(fire(home, 'Notification', sample, environment), '');
  assert.deepEqual(text(home, 'log').trimEnd().split('\n'), ['notify-send', '--app-name=Claude Code', '--', 'Claude Code: --my shop',
    'A permission is needed before work goes on.', 'canberra-gtk-play', '--id=message-new-instant']);

  const { matcher } = json(home).hooks.Notification[0];
  assert.match(matcher, /^[a-z_|]+$/, 'only then is it a list of exact names');
  for (const type of matcher.split('|')) {
    fs.rmSync(log, { force: true });
    fire(home, 'Notification', { ...sample, notification_type: type }, environment);
    assert.match(text(home, 'log'), /notify-send/, type);
  }
  fs.rmSync(log);
  for (const input of [{ ...sample, notification_type: 'auth_success' }, { ...sample, notification_type: 'constructor' }, 'not json', 'null']) {
    assert.equal(fire(home, 'Notification', input, environment), '');
  }
  assert.ok(!fs.existsSync(log));
  const empty = path.join(home, 'bin');
  fs.mkdirSync(empty);
  fs.symlinkSync(process.execPath, path.join(empty, 'node'));
  assert.equal(fire(home, 'Notification', sample, { PATH: empty }), '', 'silent when the tools are missing');
  fs.rmSync(path.join(empty, 'node'));
  assert.equal(fire(home, 'Notification', sample, { PATH: empty }), '', 'silent without node');
});

const reply = (tokens, model = 'claude-opus-5-6') => JSON.stringify({
  type: 'assistant', isSidechain: false, message: { model, usage: { input_tokens: 2, cache_read_input_tokens: tokens - 2 } },
});
const meter = (t) => {
  const home = temp(t);
  done('apply.mjs', home, 'context-meter');
  const project = path.join(home, 'project');
  const file = path.join(home, 'transcript.jsonl');
  fs.mkdirSync(project);
  const add = (...lines) => fs.appendFileSync(file, `${lines.join('\n')}\n`);
  const input = { session_id: 's1', transcript_path: file, cwd: project };
  const send = (event = 'PostToolUse', more = {}, environment = {}) => {
    const out = fire(home, event, { ...input, hook_event_name: event, ...more }, { CLAUDE_PROJECT_DIR: project, ...environment });
    if (!out) return null;
    const { hookEventName, additionalContext } = JSON.parse(out).hookSpecificOutput;
    assert.equal(hookEventName, event);
    return additionalContext;
  };
  return { home, project, input, add, send };
};
const boundary = (at) => JSON.stringify({ type: 'system', subtype: 'compact_boundary', timestamp: new Date(at).toISOString() });

test('the meter speaks once at 70% and once at 80%, and writes nothing into the project', (t) => {
  const m = meter(t);
  m.add(reply(279_000));
  assert.equal(m.send(), null);
  m.add(reply(290_000));
  assert.match(m.send(), /72% of the 400000 token window.*no new large task/);
  assert.equal(m.send('UserPromptSubmit'), null);
  m.add(reply(330_000));
  assert.equal(m.send('PostToolUse', { agent_id: 'x' }), null, 'subagents are not told');
  assert.match(m.send('UserPromptSubmit'), /82%.*handover/);
  assert.equal(m.send(), null);
  assert.deepEqual(fs.readdirSync(m.project), []);
});

test('the meter speaks after a compaction, and again only after the next one', (t) => {
  const m = meter(t);
  m.add(boundary(Date.now() - 1000), reply(30_000));
  assert.match(m.send('SessionStart', { source: 'compact' }), /just compacted/);
  assert.equal(m.send(), null);
  assert.equal(m.send('SessionStart', { source: 'startup' }), null);
  m.add(boundary(Date.now() + 1000));
  assert.match(m.send(), /compacted earlier/);
});

test('the meter counts against the window that Claude Code uses', (t) => {
  const told = (tokens, model, settings, environment) => {
    const m = meter(t);
    if (settings) write(m.project, '.claude/settings.json', JSON.stringify(settings));
    m.add(reply(tokens, model));
    return Number(/of the (\d+) token/.exec(m.send('PostToolUse', {}, environment))?.[1]);
  };
  for (const model of ['claude-opus-4-7', 'claude-sonnet-5', 'claude-haiku-5-5-20260101', 'claude-fable-5-2']) assert.equal(told(390_000, model), 400_000, model);
  for (const model of ['claude-opus-4-6', 'claude-opus-4-20250514', 'claude-haiku-4-5-20251001', 'something']) assert.equal(told(190_000, model), 200_000, model);
  assert.equal(told(290_000, undefined, { autoCompactWindow: 300_000 }), 300_000);
  assert.equal(told(490_000, undefined, { autoCompactWindow: 300_000, modelSettings: { 'claude-opus-5-6': { autoCompactWindow: 500_000 } } }), 500_000);
  assert.equal(told(390_000, undefined, { autoCompactWindow: 'auto' }), 400_000);
  assert.equal(told(590_000, undefined, { autoCompactWindow: 300_000 }, { CLAUDE_CODE_AUTO_COMPACT_WINDOW: '600k' }), 600_000);
  assert.equal(told(190_000, undefined, { autoCompactWindow: 300_000 }, { CLAUDE_CODE_DISABLE_1M_CONTEXT: '1' }), 200_000);
});

test('the meter leaves a project with a meter of its own alone and stays silent on bad input', (t) => {
  const m = meter(t);
  assert.equal(m.send(), null, 'no transcript');
  m.add(reply(390_000));
  assert.equal(fire(m.home, 'PostToolUse', 'not json'), '');
  write(m.project, '.claude/settings.json', '{"hooks": {"PostToolUse": [{"hooks": [{"command": "node x/context-hook.mjs"}]}]}}');
  assert.equal(m.send(), null);
  fs.rmSync(path.join(m.project, '.claude'), { recursive: true });
  fs.writeFileSync(path.join(m.home, '.local'), 'a file where the folder should be');
  assert.equal(m.send(), null, 'what cannot be remembered is not said');
});

test('parallel tool calls give one handover', async (t) => {
  const m = meter(t);
  m.add(reply(390_000));
  const outputs = await Promise.all(Array.from({ length: 6 }, () => new Promise((resolve) => {
    const child = spawn('/bin/sh', ['-c', command(m.home, 'PostToolUse')], { env: { PATH: process.env.PATH, HOME: m.home } });
    let out = '';
    child.stdout.on('data', (data) => { out += data; });
    child.on('close', () => resolve(out));
    child.stdin.end(JSON.stringify({ ...m.input, hook_event_name: 'PostToolUse' }));
  })));
  assert.equal(outputs.filter(Boolean).length, 1);
});
