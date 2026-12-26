// Judges the test run of switch-off.mjs from the JSON report of Vitest. It runs nothing: names in the plain output prove
// nothing, because a test that was skipped or never found leaves them there too.

/** The line that switch-off.mjs prints before the report, so that lines of the application are not read as part of it. */
export const MARKER = '--- ak test report ---';

/** The tests that must have run and passed: the file, its group and its title. */
const REQUIRED = [
  ['stock/payment.test.js', 'a payment', 'starts nothing while payments are off, and still shows what was started'],
  ['apps/api/dist/switches.test.js', 'the critical flows', 'work with stock.payments off'],
  ['apps/api/dist/switches.test.js', 'the critical flows', 'work with every optional switch off at once'],
];

/** The report in the output of the container, or null when there is none that can be read. */
function reportIn(output) {
  const lines = output.split('\n').map((line) => line.trim());
  const at = lines.lastIndexOf(MARKER);
  try {
    const report = at === -1 ? null : JSON.parse(lines[at + 1]);
    return Array.isArray(report?.testResults) ? report : null;
  } catch {
    return null;
  }
}

/** Judges a run: `passed`, one line for each required test, and the faults. */
export function switchOffVerdict(status, output) {
  const report = reportIn(output);
  if (!report) return { passed: false, lines: [], faults: ['the output holds no test report'] };
  const faults = [];
  if (status !== 0 || report.success !== true) faults.push(`the test run failed (exit ${status})`);
  for (const file of report.testResults) {
    if (file.status !== 'passed') faults.push(`${file.name} ${file.status}: ${String(file.message ?? '').split('\n')[0]}`);
    for (const one of file.assertionResults ?? []) {
      if (one.status === 'failed') faults.push(`failed: ${one.title}: ${String(one.failureMessages?.[0] ?? '').split('\n')[0]}`);
    }
  }
  const lines = REQUIRED.map(([name, group, title]) => {
    const test = report.testResults.filter((file) => String(file.name).endsWith(`/${name}`)).flatMap((file) => file.assertionResults ?? [])
      .find((one) => one.title === title && one.ancestorTitles?.includes(group));
    const state = test?.status ?? 'not found';
    if (state !== 'passed') faults.push(`${state}: ${group} > ${title}`);
    return `${state}: ${group} > ${title}`;
  });
  return { passed: faults.length === 0, lines, faults };
}
