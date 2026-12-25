// What the plan still leaves open: requirements without a feature, features and roles without a task, pages
// on mock data, and second plan files. It reads only. The check refuses some of these and the start page
// names them. It sees mock data only where a file imports it, not data typed into the page itself.
import { idRe, listFiles, loadTable, under, withoutFences } from '../docs/lib.mjs';
import { PLAN, listOf, read, section } from './model.mjs';

/** The requirement IDs that the requirement documents define, as ID to the file that defines it. */
export function requirements(plan) {
  const rules = loadTable().trace;
  // The same shapes as the trace command reads: a table row, a heading or a list item that starts with the ID.
  const defines = new RegExp(`^\\s*(?:\\|\\s*|#{1,6}\\s+|[-*+]\\s+|\\d+\\.\\s+)[*\`_]*(${rules.pattern})[*\`_]*(?=\\s*(\\||:|\\s|$|\\.\\s|\\)))`);
  const out = new Map();
  for (const rel of listFiles(plan.root)) {
    if (!under(rel, rules.requirements) || !/\.md$/i.test(rel)) continue;
    for (const line of withoutFences(read(plan.root, rel).split('\n'))) {
      const id = line.match(defines)?.[1];
      if (!id) continue;
      const prefix = id.match(/^[A-Za-z]+/)[0];
      if (prefix !== rules.acceptance && !rules.notRequirements.includes(prefix) && !out.has(id)) out.set(id, rel);
    }
  }
  return out;
}

/** Requirements that no feature lists on its `requirements:` line. Empty while there is no plan yet. */
export function uncovered(plan) {
  if (!plan.features.length && !plan.tasks.length) return [];
  const covered = plan.features.flatMap((f) => listOf(f.head.requirements));
  return [...requirements(plan)].filter(([id]) => !covered.some((c) => idRe(id).test(c)));
}

/** Features that have no task. A feature of a later round may wait while that round has no task file at all. */
export function bareFeatures(plan) {
  return plan.features.filter((f) => {
    const later = f.head.round && plan.rounds.some((r) => r.id === f.head.round) && !plan.tasks.some((t) => t.round === f.head.round);
    return !later && !plan.tasks.some((t) => t.head.feature === f.id);
  });
}

/** Roles that the project uses and that a round with tasks has not planned. */
export function quietRoles(plan) {
  const roles = listOf(plan.master?.match(/^roles:\s*(.*)$/m)?.[1]);
  return plan.rounds.flatMap((r) => {
    const tasks = plan.tasks.filter((t) => t.round === r.id);
    return tasks.length ? roles.filter((role) => !tasks.some((t) => t.head.role === role)).map((role) => ({ round: r.id, role })) : [];
  });
}

const SOURCE = /^apps\/.+\.([cm]?[jt]sx?|vue|svelte)$/;
const NOT_A_PAGE = /(^|\/)(__mocks__|mocks?|tests?|e2e)\/|\.(test|spec|e2e|stories|mock)\.[^/]+$/;
const IMPORT = /(?:\bfrom|\bimport|\bimport\(|\brequire\()\s*['"]([^'"]+)['"]/g;
const MOCK = /(^|[/._-]|__)mocks?($|[/._-]|[A-Z])/;

/** Files of the apps that import mock data. */
export function mockPages(plan) {
  return listFiles(plan.root).filter((rel) => SOURCE.test(rel) && !NOT_A_PAGE.test(rel)).filter((rel) => read(plan.root, rel).split('\n')
    .some((line) => !/^\s*(\/\/|\*|\/\*)/.test(line) && [...line.matchAll(IMPORT)].some((m) => MOCK.test(m[1]))));
}

/**
 * Whether the plan calls the work on a file finished. Mock data is right while a feature is being built, so
 * it is refused only when every feature (or, without one, every task) that lists the file is done, or the
 * whole plan is.
 */
export function calledDone(plan, file) {
  const allDone = (tasks) => tasks.length > 0 && tasks.every((t) => t.status === 'done');
  const owners = plan.tasks.filter((t) => (section(t.text, 'Files') ?? []).some((line) =>
    [...line.matchAll(/`([^`]+)`/g)].some(([, f]) => file === f || file.startsWith(`${f.replace(/\/$/, '')}/`))));
  const features = [...new Set(owners.map((t) => t.head.feature).filter(Boolean))];
  if (features.length) return features.every((id) => allDone(plan.tasks.filter((t) => t.head.feature === id))) || allDone(plan.tasks);
  return allDone(owners) || allDone(plan.tasks);
}

// Names that hold a plan, a list of tasks or a progress report, wherever they lie.
const PLAN_NAMES = /(^|\/)(plan|master-plan|todo|progress|open-questions|risks|roadmap|backlog|tasks)\.(md|txt|json|ya?ml)$/i;
// Personal working plans, private papers, standards and agent settings are not the plan of the project.
const NOT_OURS = [`${PLAN}/`, '.scratch/', 'private/', 'docs/standards/', 'docs/00-ak-core/', 'docs/01-client/received/', '.claude/', '.agents/', '.codex/', '.github/'];

/** Files outside the plan folder that would be a second plan. */
export const secondPlans = (plan) => listFiles(plan.root).filter((rel) => PLAN_NAMES.test(rel) && !under(rel, NOT_OURS));
