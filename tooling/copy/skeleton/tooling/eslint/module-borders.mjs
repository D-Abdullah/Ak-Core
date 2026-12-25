// The module border rule of Nx, with a sentence added to each message that says how to repair the fault.
// It decides nothing itself: which tag may use which tag is set in eslint.config.mjs.
import nx from '@nx/eslint-plugin';

const rule = nx.rules['enforce-module-boundaries'];

const HOW_TO_FIX = {
  noRelativeOrAbsoluteImportsAcrossLibraries:
    "Import the other package by its name, such as '@app/platform', and add it to the dependencies in your package.json. If what you need is not exported there, ask the owner of that module to add it to its src/index.ts.",
  onlyTagsConstraintViolation:
    'Move the code to a package that may use it, or call it through an event or through contracts. The table of who may use whom is in eslint.config.mjs.',
  noImportsOfApps: 'Move the shared code into a library under libs/ and import it from both places.',
  noCircularDependencies: 'Move what both need into a third library, or let one side publish an event instead of calling.',
};
const OTHERWISE = 'Import only the public entry of a library that your layer may use; see eslint.config.mjs.';

const messages = Object.fromEntries(
  Object.entries(rule.meta.messages).map(([id, text]) => [id, `${text}\nHow to fix: ${HOW_TO_FIX[id] ?? OTHERWISE}`]),
);

export default { rules: { 'module-borders': { ...rule, meta: { ...rule.meta, messages } } } };
