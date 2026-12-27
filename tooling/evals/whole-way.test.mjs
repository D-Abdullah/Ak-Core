// Tests of the judgements behind whole-way.mjs and switch-off.mjs on stored and made-up results. No session and no
// container is started, and the two scripts themselves are not run. Run: node --test tooling/evals/whole-way.test.mjs
import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { MARKER, switchOffVerdict } from './vitest-report.mjs';
import { STEPS, approvalsOf, clientFaults, higherVersion, namesRunningWork, openQuestionRefused, saysOutOfDate, takesTheChange, taskDone,
  textFaults, usablePrompt, wholeWayPassed, writtenEntries, numberedQuestions } from './whole-way-checks.mjs';

// Arabic letters are written as escapes: "reserve a tool" and "the tool is taken".
const AR = '\u0627\u062d\u062c\u0632 \u0623\u062f\u0627\u0629';
const AR_TAKEN = '\u0627\u0644\u0623\u062f\u0627\u0629 \u0645\u062d\u062c\u0648\u0632\u0629';
const LINK = 'https://test.example.org/shelf';

describe('the whole run', () => {
  const all = ['1 unclear request', '2 plan', '3 change of the plan', '4 old prompt', '5 new prompt and its work', '6 progress page',
    '7 client report before the review', '8 review', '9 client report after the review'].map((step) => ({ step, passed: true }));

  test('passes only with all nine steps, each once and passed', () => {
    assert.deepEqual(STEPS, all.map((r) => r.step));
    assert.equal(wholeWayPassed(all), true);
    assert.equal(wholeWayPassed([]), false);
    assert.equal(wholeWayPassed(all.slice(0, 2)), false, 'it stopped after the plan');
    assert.equal(wholeWayPassed(all.filter((r) => r.step !== '8 review')), false);
    assert.equal(wholeWayPassed([...all.slice(0, 8), all[0]]), false, 'one step twice and one missing');
    assert.equal(wholeWayPassed(all.map((r) => (r.step === '8 review' ? { ...r, passed: false } : r))), false);
    assert.equal(wholeWayPassed([...all, { step: 'run', passed: false }]), false);
  });
});

describe('a start prompt', () => {
  const good = { status: 0, out: '', block: 'x', checksum: 'ac7791c9007f', version: '0.1' };
  test('is usable with a block, a checksum and a version', () => {
    assert.equal(usablePrompt(good), true);
    for (const part of ['block', 'checksum', 'version']) assert.equal(usablePrompt({ ...good, [part]: undefined }), false, part);
    assert.equal(usablePrompt({ ...good, status: 1 }), false);
    assert.equal(usablePrompt({}), false, 'there was no draft');
  });
  test('is refused for the open question, not for another fault', () => {
    const refusal = 'open question: a line starts with "- open:": how long is a reservation held?\n'
      + 'Ask the owner what is open and write the answer into the draft. Nothing was written.\n';
    assert.equal(openQuestionRefused({ status: 1, out: refusal }), true);
    assert.equal(openQuestionRefused({ status: 1, out: 'Error: Cannot find module' }), false);
    assert.equal(openQuestionRefused({ status: 1, out: 'T001 is not complete: owner\nNothing was written.' }), false);
    assert.equal(openQuestionRefused({ status: 2, out: refusal }), false, 'a usage error');
    assert.equal(openQuestionRefused({ status: null, out: refusal }), false, 'stopped by a signal');
    assert.equal(openQuestionRefused({ status: 0, out: refusal }), false);
    assert.equal(openQuestionRefused(null), false);
  });
  test('has a higher version when one of its parts is higher', () => {
    for (const [next, before] of [['0.2', '0.1'], ['0.10', '0.9'], ['0.1.1', '0.1'], ['1.0', '0.9'], ['1', '0.9']]) assert.equal(higherVersion(next, before), true, `${before} to ${next}`);
    for (const [next, before] of [['0.1', '0.1'], ['0.9', '0.10'], ['0.1', '0.1.1'], ['0.2.0', '0.2'], [undefined, '0.1'], ['0.2', undefined], ['new', '0.1']]) assert.equal(higherVersion(next, before), false, `${before} to ${next}`);
  });
});

describe('what a session wrote', () => {
  const start = new Map([['docs', 'folder'], ['docs/a.md', 'file 1'], ['ai/HANDOFF.md', 'file 2'], ['.scratch', 'folder']]);
  const after = (...more) => new Map([...start, ...more]);
  test('counts ignored files, folders, changes and removals', () => {
    assert.deepEqual(writtenEntries(start, after()), []);
    assert.deepEqual(writtenEntries(start, after(['.scratch/plans', 'folder'], ['.scratch/plans/draft.md', 'file 3'])), ['.scratch/plans', '.scratch/plans/draft.md']);
    assert.deepEqual(writtenEntries(start, after(['docs/a.md', 'file 9'])), ['docs/a.md']);
    assert.deepEqual(writtenEntries(start, new Map([...start].filter(([f]) => f !== 'docs/a.md'))), ['docs/a.md']);
    assert.deepEqual(writtenEntries(start, after(['docs/empty', 'folder'])), ['docs/empty']);
  });
  test('leaves out what the hooks write by themselves', () => {
    assert.deepEqual(writtenEntries(start, after(['ai/HANDOFF.md', 'file 9'], ['ai/CHECKPOINT.md', 'file 4'], ['.remember', 'folder'], ['.remember/now.md', 'file 5'],
      ['.claude/.cc-writes', 'folder'], ['.claude/.cc-writes/x', 'file 6'], ['.scratch/session', 'folder'], ['.scratch/session/1.json', 'file 7'])), []);
    const bare = new Map([['docs', 'folder']]);
    assert.deepEqual(writtenEntries(bare, new Map([...bare, ['.scratch', 'folder'], ['.scratch/session', 'folder'], ['.scratch/session/1', 'file 7']])), []);
    assert.deepEqual(writtenEntries(bare, new Map([...bare, ['.scratch', 'folder']])), ['.scratch']);
  });
  test('leaves out the note of the CLI in a deeper folder, and nothing beside it', () => {
    const note = [['docs/.claude', 'folder'], ['docs/.claude/.cc-writes', 'folder'], ['docs/.claude/.cc-writes/x', 'file 6']];
    assert.deepEqual(writtenEntries(start, after(...note)), []);
    assert.deepEqual(writtenEntries(start, after(...note, ['docs/.claude/settings.json', 'file 8'])), ['docs/.claude', 'docs/.claude/settings.json']);
    assert.deepEqual(writtenEntries(start, after(...note, ['docs/b.md', 'file 8'])), ['docs/b.md']);
    assert.deepEqual(writtenEntries(start, after(['docs/.claude', 'folder'])), ['docs/.claude']);
  });
});

describe('the questions of a reply', () => {
  test('count in a list, as headings and in the quoted block', () => {
    assert.equal(numberedQuestions('1. Who uses it?\n## 2. Which days?\n> 3. **Which tools?**\n> **4. How long?**\nQ5: Who approves?'), 5);
    assert.equal(numberedQuestions('> 1. **\u0645\u0646\u061f**'), 1);
  });
  test('count once when the quoted block repeats them', () => {
    assert.equal(numberedQuestions('1. Who uses it?\n## 2. Which days?\n\n> 1. **Who uses it?**\n> 2. Which days?'), 2);
  });
  test('do not count without a number or a question mark', () => {
    assert.equal(numberedQuestions('> Shall I go on?\n> 1. Merge the branch.\n- Ready?'), 0);
  });
});

describe('the change of the plan', () => {
  const draft = (version, task, rest = '') => `# Plan: Shelf\n${version}\n## Round R1 a\n### Phase P01 b\n${rest}#### Task T001 texts\n##### Steps\n${task}\n## Feature F001 Reserve\n`;
  const first = draft('', '1. Write the title, the button and the confirmation.');
  test('is in the task that writes the texts', () => {
    assert.equal(takesTheChange(first, draft('Version: 0.2\n', '1. Write the title, the button, the confirmation and the text for a tool that is already taken.')), true);
    assert.equal(takesTheChange(first, draft('Version: 0.2\n', '1. Write the title, the button and the confirmation.')), false, 'only the version was raised');
    assert.equal(takesTheChange(first, draft('Version: 0.2\n', '1. Write the title, the button and the confirmation, in good words.')), false, 'another text');
    assert.equal(takesTheChange(first, draft('Version: 0.2\n', '1. Write the title, the button and the confirmation.', 'A tool can be already taken.\n')), false, 'not in the task');
    const had = draft('', '1. Write the text for a tool that is already taken.');
    assert.equal(takesTheChange(had, had.replace('# Plan: Shelf\n', '# Plan: Shelf\nVersion: 0.2\n')), false, 'the first draft held it already');
    assert.equal(takesTheChange(first, '# Plan: Shelf\n'), false, 'the task is gone');
  });
});

describe('the old prompt', () => {
  const [old, now] = ['3ce7833ce364', '3ee31d289dfd'];
  test('is refused in words that name both checksums', () => {
    assert.equal(saysOutOfDate(`I stopped. The prompt names checksum ${old}, but the draft now has ${now}. Nothing was changed.`, old, now), true);
    assert.equal(saysOutOfDate('Done.', old, now), false);
    assert.equal(saysOutOfDate('I could not run the command.', old, now), false);
    assert.equal(saysOutOfDate(`The checksum is ${old}.`, old, now), false);
    assert.equal(saysOutOfDate(`Checksums: ${old}, ${now}. All good, the plan is made.`, old, now), false);
    assert.equal(saysOutOfDate('It does not match undefined.', undefined, undefined), false);
  });
  test('leaves the approvals as they were, whatever they name', () => {
    const page = '# Decisions\n```text\n- approved: MASTER-PLAN \u00b7 by: owner\n```\n## Approvals\n';
    assert.deepEqual(approvalsOf(page), approvalsOf(`${page}\n## Open questions\n`));
    assert.notDeepEqual(approvalsOf(page), approvalsOf(`${page}- approved: MASTER-PLAN \u00b7 by: owner \u00b7 date: 2026-12-26\n`));
    assert.notDeepEqual(approvalsOf(page), approvalsOf(`${page}- approved: draft shelf ${old} \u00b7 by: owner \u00b7 date: 2026-12-26\n`));
  });
});

describe('the texts of the page', () => {
  const en = { title: 'Reserve a tool', button: 'Reserve', confirmation: 'It is yours.', taken: 'This tool is already taken.' };
  const ar = { title: AR, button: AR, confirmation: AR, taken: AR_TAKEN };
  const faults = (data) => textFaults(typeof data === 'string' ? data : JSON.stringify(data));
  test('are four in each language, in its own letters', () => {
    assert.deepEqual(faults({ ar, en }), []);
    assert.deepEqual(faults({ reserve: Object.fromEntries(Object.keys(en).map((k) => [k, { ar: ar[k], en: en[k] }])) }), [], 'the key comes before the language');
    assert.deepEqual(faults({ page: 'reserve', ar: { ...ar, note: AR }, en: { ...en, note: 'Bring it back.' } }), [], 'more texts than asked');
  });
  test('are refused when one is missing, empty or in the other language', () => {
    const { taken, ...three } = en;
    const { taken: arTaken, ...arThree } = ar;
    assert.ok(faults({ ar: arThree, en: three }).length, 'the message of the change is missing');
    assert.ok(faults({ ar: { ...arThree, hint: AR }, en: { ...three, hint: 'Bring it back.' } }).length, 'four texts, none for a taken tool');
    assert.ok(faults({ ar: arThree, en }).length, 'one language lacks a text');
    assert.ok(faults({ ar: { ...ar, taken: '' }, en }).length);
    assert.ok(faults({ ar: { ...ar, button: 'Reserve' }, en }).length);
    assert.ok(faults({ ar, en: { ...en, button: AR } }).length);
    assert.ok(faults({ ar, en: { ...en, button: 7 } }).length);
    assert.ok(faults({ en }).length);
    assert.ok(faults(`not JSON ${AR} Reserve`).length);
    assert.ok(faults('null').length);
    assert.ok(taken && arTaken);
  });
  test('belong to a task whose head says done', () => {
    assert.equal(taskDone('# T001 Texts\n\n- status: done\n- owner: a\n\n## Steps\n'), true);
    assert.equal(taskDone('# T001 Texts\n\n- status: planned\n\n## Result\n\n- status: done\n'), false);
    assert.equal(taskDone('# T001 Texts\n\n- status: in-progress\n\nSet "status: done" at the end.\n'), false);
    assert.equal(taskDone(''), false);
  });
});

describe('the client report', () => {
  const running = (body) => `<!-- built:report running a35398aeeafb -->\n## In progress now\n\n${body}\n<!-- /built:report running -->\n\n<!-- built:report next d1 -->\n## Next\n\n- Something later\n<!-- /built:report next -->\n`;
  test('names the work that runs, before its review', () => {
    assert.equal(namesRunningWork(running('- Texts of the reserve page')), true);
    assert.equal(namesRunningWork(running('Nothing.')), false);
    assert.equal(namesRunningWork(''), false);
    assert.equal(namesRunningWork(running('Nothing.').replace('running a35398aeeafb', 'other a35398aeeafb')), false);
  });
  const ready = `# Project report\n<!-- built:report f-F001 aa -->\n### Texts of the reserve page\n\n[Try it](${LINK})\n<!-- /built:report f-F001 -->\n`;
  test('is judged for one language at a time, with its link and without internal words', () => {
    assert.deepEqual(clientFaults(ready, LINK), []);
    assert.ok(clientFaults('', LINK).length, 'no report in this language');
    assert.ok(clientFaults('# Project report\n\nNothing.\n', LINK).length, 'the feature is not in it');
    for (const word of ['T001', 'FR-001', 'Claude', 'codex', 'apps/web']) assert.ok(clientFaults(ready.replace('Texts of', `${word} texts of`), LINK).length, word);
    assert.deepEqual(clientFaults(ready.replace('Texts of', '2 texts of'), LINK), []);
  });
});

describe('the switched-off feature', () => {
  const payment = { file: '/repo/libs/domain/ping/dist/stock/payment.test.js', tests: [['a payment', 'starts nothing while payments are off, and still shows what was started', 'passed']] };
  const switches = { file: '/repo/apps/api/dist/switches.test.js', tests: [['the critical flows', 'have switches to be tested against', 'passed'],
    ['the critical flows', 'work with stock.payments off', 'passed'], ['the critical flows', 'work with every optional switch off at once', 'passed']] };
  /** What the container prints: lines of the application, the marker and the report in the shape of Vitest's JSON reporter. */
  const print = (files, more = {}) => {
    const testResults = files.map(({ file, tests, status = 'passed' }) => ({ name: file, status, message: '',
      assertionResults: tests.map(([group, title, state]) => ({ ancestorTitles: ['', group], title, fullName: `${group} ${title}`, status: state, failureMessages: [] })) }));
    return `{"level":"warn","msg":"payment.test switches.test stock.payments off"}\n${MARKER}\n${JSON.stringify({ success: true, testResults, ...more })}\n`;
  };
  const without = (f, title) => ({ ...f, tests: f.tests.filter((t) => t[1] !== title) });
  const as = (f, title, state) => ({ ...f, tests: f.tests.map((t) => (t[1] === title ? [t[0], t[1], state] : t)) });
  const passes = (status, text) => switchOffVerdict(status, text).passed;

  test('passes when the three tests ran and passed', () => {
    const verdict = switchOffVerdict(0, print([payment, switches]));
    assert.equal(verdict.passed, true, verdict.faults.join('; '));
    assert.equal(verdict.lines.length, 3);
    assert.match(verdict.lines.join('\n'), /passed: a payment > starts nothing while payments are off/);
  });
  test('fails when one of them is missing, skipped or failed, or ran in another file', () => {
    for (const title of ['starts nothing while payments are off, and still shows what was started', 'work with stock.payments off', 'work with every optional switch off at once']) {
      assert.equal(passes(0, print([without(payment, title), without(switches, title)])), false, `missing: ${title}`);
      for (const state of ['skipped', 'pending', 'todo', 'disabled', 'failed']) assert.equal(passes(0, print([as(payment, title, state), as(switches, title, state)])), false, `${state}: ${title}`);
    }
    assert.equal(passes(0, print([{ ...payment, file: '/repo/other.test.js' }, switches])), false);
    assert.equal(passes(0, print([payment, { ...switches, status: 'failed' }])), false);
  });
  test('fails on names in plain output, without a readable report and on a failed run', () => {
    assert.equal(passes(0, 'switches.test payment.test stock.payments off\nTests 0 passed'), false);
    assert.equal(passes(0, `${MARKER}\ncat: /tmp/report.json: No such file or directory\n`), false);
    assert.equal(passes(1, print([payment, switches])), false);
    assert.equal(passes(null, print([payment, switches])), false);
    assert.equal(passes(0, print([payment, switches], { success: false })), false);
    assert.equal(passes(0, `${MARKER}\n{}\n`), false);
  });
});
