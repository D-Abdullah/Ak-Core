// What the plan still leaves open: requirements without a feature, features and roles without a task, pages
// on mock data, and second plan files. It reads only. The check refuses some of these and the start page
// names them. It sees mock data only where a file under apps/ or libs/ imports it from a relative path or an
// alias of a tsconfig file or by the name of a package of this project, not data typed into the page itself.
import path from 'node:path';
import { idRe, listFiles, loadTable, under, withoutFences } from '../docs/lib.mjs';
import { PLAN, listOf, read, rolesOf, section } from './model.mjs';

/** What is said instead of "none" when the project has not named its roles. */
export const NO_ROLES = 'not checked: MASTER-PLAN.md names no roles';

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
  const roles = rolesOf(plan);
  return plan.rounds.flatMap((r) => {
    const tasks = plan.tasks.filter((t) => t.round === r.id);
    return tasks.length ? roles.filter((role) => !tasks.some((t) => t.head.role === role)).map((role) => ({ round: r.id, role })) : [];
  });
}

const SOURCE = /^(apps|libs)\/.+\.([cm]?[jt]sx?|vue|svelte)$/;
const NOT_A_PAGE = /(^|\/)(__mocks__|__tests__|mocks?|tests?|testing|e2e)\/|\.(test|spec|e2e|stories|mock)\.[^/]+$/;
const IMPORT = /(?:\bfrom|\bimport|\bimport\(|\brequire\()\s*['"]([^'"\n]+)['"]/g;
const ENDINGS = ['', ...['.ts', '.tsx', '.js', '.jsx', '.mjs', '.cjs', '.vue', '.svelte'].flatMap((e) => [e, `/index${e}`])];

/** Whether an imported path has `mock` or `mocks` as a word of one of its names, as in `./mockData`. */
const isMock = (spec) => spec.split(/[/._-]+/).flatMap((n) => n.split(/(?<=[a-z0-9])(?=[A-Z])/)).some((w) => /^mocks?(data)?$/i.test(w));

/** The names of the packages under apps/ and libs/, each as an alias of its folder that applies everywhere. */
function packagesOf(plan, files) {
  return files.filter((f) => /^(apps|libs)\/(.+\/)?package\.json$/.test(f)).flatMap((rel) => {
    let name;
    try { ({ name } = JSON.parse(read(plan.root, rel))); } catch { return []; }
    if (typeof name !== 'string' || !name) return [];
    const at = path.posix.dirname(rel);
    return [{ dir: '.', head: name, targets: [at, `${at}/src`] }, { dir: '.', head: `${name}/`, tail: '', targets: [`${at}/*`, `${at}/src/*`] }];
  });
}

/** The path aliases of every tsconfig file, each with the folder it applies to, and the packages. */
function aliasesOf(plan, files) {
  const out = packagesOf(plan, files);
  // Comments and trailing commas are allowed in these files; the strings are matched first so they stay whole.
  const text = (rel) => read(plan.root, rel).replace(/("(?:\\.|[^"\\])*")|\/\/.*|\/\*[\s\S]*?\*\//g, '$1').replace(/("(?:\\.|[^"\\])*")|,(?=\s*[}\]])/g, '$1');
  for (const rel of files.filter((f) => /(^|\/)tsconfig[^/]*\.json$/.test(f))) {
    let options;
    // A config that cannot be read leaves its imports unfollowed; the mocked file is then named as unreached.
    try { options = JSON.parse(text(rel)).compilerOptions; } catch { continue; }
    const dir = path.posix.dirname(rel);
    for (const [key, targets] of Object.entries(options?.paths ?? {})) {
      const [head, tail] = key.split('*');
      out.push({ dir, head, tail, targets: [targets].flat().map((t) => path.posix.join(dir, options.baseUrl ?? '.', t)) });
    }
  }
  return out;
}

/** The places an import can point to inside the project, or null when it is a package from outside. */
function targetsOf(aliases, from, spec) {
  if (spec.startsWith('.')) return [path.posix.join(path.posix.dirname(from), spec)];
  const hits = aliases.filter((a) => (a.dir === '.' || from.startsWith(`${a.dir}/`))
    && (a.tail === undefined ? spec === a.head : spec.startsWith(a.head) && spec.endsWith(a.tail)));
  if (hits.length) return hits.flatMap((a) => a.targets.map((t) => (a.tail === undefined ? t : t.replace('*', spec.slice(a.head.length, spec.length - a.tail.length)))));
  return /^(\/|@\/|~|#|(apps|libs|src)\/)/.test(spec) ? [] : null;
}

const scans = new WeakMap();

/** The source files, what each one imports from the project, and the ones that import mock data. */
function scan(plan) {
  if (scans.has(plan)) return scans.get(plan);
  const files = listFiles(plan.root);
  const sources = new Set(files.filter((f) => SOURCE.test(f)));
  const aliases = aliasesOf(plan, files);
  const imports = new Map();
  const mocked = [];
  for (const rel of sources) {
    if (NOT_A_PAGE.test(rel)) continue;
    const code = read(plan.root, rel).split('\n').filter((l) => !/^\s*(\/\/|\*|\/\*)/.test(l)).join('\n');
    const uses = [];
    let mock = false;
    for (const [, spec] of code.matchAll(IMPORT)) {
      const targets = targetsOf(aliases, rel, spec);
      if (targets === null) continue;
      if (isMock(spec)) mock = true;
      for (const t of targets) {
        const bare = t.replace(/\.[cm]?jsx?$/, '');
        const found = [t, ...ENDINGS.map((e) => `${bare}${e}`)].find((c) => sources.has(c));
        if (found) uses.push(found);
      }
    }
    imports.set(rel, uses);
    if (mock) mocked.push(rel);
  }
  // Which tasks list a file, and which reach it through the imports of the files they list.
  const listed = new Map();
  const reached = new Map();
  for (const t of plan.tasks) {
    const names = (section(t.text, 'Files') ?? []).flatMap((l) => [...l.matchAll(/`([^`]+)`/g)].map(([, f]) => f.replace(/\/$/, '')));
    const own = [...sources].filter((s) => names.some((f) => s === f || s.startsWith(`${f}/`)));
    const seen = new Set(own);
    for (const f of seen) for (const next of imports.get(f) ?? []) seen.add(next);
    for (const [map, set] of [[listed, own], [reached, seen]]) for (const f of set) map.set(f, [...(map.get(f) ?? []), t]);
  }
  const result = { mocked: mocked.sort(), listed, reached };
  scans.set(plan, result);
  return result;
}

/** Files of the apps and libraries that import mock data. */
export const mockPages = (plan) => scan(plan).mocked;

/** Mocked files that no task lists and no listed file imports, so that no feature answers for them. */
export const unreachedMocks = (plan) => mockPages(plan).filter((f) => !scan(plan).reached.has(f));

/** The tasks and features that a mocked file belongs to. */
export const mockOwners = (plan, file) => [...new Set((scan(plan).reached.get(file) ?? []).flatMap((t) => [t.id, t.head.feature].filter(Boolean)))];

/**
 * Whether the plan calls the work on a file finished. Mock data is right while a feature is being built. A
 * file that tasks list is refused when every feature (or, without one, every task) that lists it is done. A
 * file that is only imported is refused as soon as one feature that reaches it is done, because that feature
 * cannot be finished on mock data. A file that nothing reaches is refused once any feature is done. All are
 * refused when the whole plan is done.
 */
export function calledDone(plan, file) {
  const allDone = (tasks) => tasks.length > 0 && tasks.every((t) => t.status === 'done');
  const featureDone = (id) => allDone(plan.tasks.filter((t) => t.head.feature === id));
  if (allDone(plan.tasks)) return true;
  const listed = scan(plan).listed.get(file);
  const owners = listed ?? scan(plan).reached.get(file);
  if (!owners) return plan.features.some((f) => featureDone(f.id));
  const features = [...new Set(owners.map((t) => t.head.feature).filter(Boolean))];
  if (!features.length) return allDone(owners);
  return listed ? features.every(featureDone) : features.some(featureDone);
}

// Names that hold a plan, a list of tasks or a progress report.
const PLAN_NAMES = /(^|\/)(plan|master-plan|todo|progress|open-questions|risks|roadmap|backlog|tasks)\.(md|txt|json|ya?ml)$/i;
// A second plan lies where people keep plans: the root, ai/ and docs/. Elsewhere these names are ordinary files.
const PLAN_PLACES = /^([^/]+$|ai\/|docs\/)/;
// The plan itself, standards, papers of the client and the list of security risks are not a second plan.
const NOT_OURS = [`${PLAN}/`, 'docs/standards/', 'docs/00-ak-core/', 'docs/01-client/received/'];
const SECURITY_RISKS = /^docs\/11-security\/(.+\/)?risks\.md$/i;

/** Files outside the plan folder that would be a second plan. */
export const secondPlans = (plan) => listFiles(plan.root).filter((rel) => PLAN_NAMES.test(rel) && PLAN_PLACES.test(rel)
  && !under(rel, NOT_OURS) && !SECURITY_RISKS.test(rel));
