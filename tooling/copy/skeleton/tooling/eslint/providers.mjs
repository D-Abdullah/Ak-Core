// Keeps every outside service behind its adapter. Module and app code may import a short list of packages
// only, may not reach the network itself, and uses an adapter only where modules are wired. A new provider
// package is therefore refused everywhere but in a folder `adapters/`. It reads names, not behaviour: it is
// not a sandbox, and it does not look into the kernel libraries or into tests.

/** What code outside an adapter may import, besides its own files and the packages of this workspace. */
const PACKAGES = new Set(['@nestjs/common', '@nestjs/core', 'reflect-metadata', 'typeorm', 'zod', 'node:crypto']);
/** Globals that reach the network, or load code by a name the rule cannot read. */
const GLOBALS = new Set(['fetch', 'WebSocket', 'EventSource', 'XMLHttpRequest', 'require', 'eval', 'Function', 'globalThis', 'global', 'module']);
/** All that is used of `process`; some of its other members load any module of Node by its name. */
const PROCESS = new Set(['env', 'argv', 'stdout', 'stderr', 'exit', 'exitCode', 'once', 'on']);

const FIX =
  '\nHow to fix: put the call to the outside service into an adapter (a file in a folder `adapters/`) behind an interface of the module, and use the interface here. A package that reaches no outside service can be added to PACKAGES in tooling/eslint/providers.mjs.';

const rule = {
  meta: {
    type: 'problem',
    messages: {
      package: `\`{{name}}\` is not on the list of packages for module and app code.${FIX}`,
      adapter: `\`{{name}}\` is an adapter: only the module that wires it may import it.${FIX}`,
      unread: `The name of what is loaded is not written out.${FIX}`,
      reach: `\`{{name}}\` reaches outside without an adapter.${FIX}`,
    },
    schema: [],
  },
  create(context) {
    const file = context.filename.replaceAll('\\', '/');
    if (file.includes('/adapters/')) return {};
    const wires = file.endsWith('.module.ts');

    const check = (node, source) => {
      if (source === undefined) return;
      const name = typeof source.value === 'string' ? source.value : source.quasis?.length === 1 ? source.quasis[0].value.cooked : undefined;
      if (name === undefined) return context.report({ node, messageId: 'unread' });
      if (name.startsWith('.')) {
        if (name.includes('node_modules')) context.report({ node, messageId: 'package', data: { name } });
        // Passing an adapter on would hand it to whoever imports the file that does.
        const passesOn = node.type.startsWith('Export');
        if (/\/adapters(\/|$)/.test(name) && (!wires || passesOn)) context.report({ node, messageId: 'adapter', data: { name } });
        return;
      }
      if (name.startsWith('@app/')) {
        // Deeper than the public entry, an adapter of another module could be reached.
        if (name.split('/').length > 2) context.report({ node, messageId: 'package', data: { name } });
        return;
      }
      if (!PACKAGES.has(name)) context.report({ node, messageId: 'package', data: { name } });
    };

    return {
      ImportDeclaration: (node) => check(node, node.source),
      ExportAllDeclaration: (node) => check(node, node.source),
      ExportNamedDeclaration: (node) => check(node, node.source ?? undefined),
      ImportExpression: (node) => check(node, node.source),
      TSImportType: (node) => check(node, node.source ?? node.argument?.literal),
      TSExternalModuleReference: (node) => check(node, node.expression),
      'Program:exit'(node) {
        // The globals that are used: names that no declaration of the file answers, and the ones that the
        // language itself declares, which are kept in another list.
        const builtIn = context.sourceCode.scopeManager.globalScope;
        const references = [
          ...context.sourceCode.getScope(node).through,
          ...[...GLOBALS, 'process'].flatMap((name) => builtIn.set.get(name)?.references ?? []),
        ];
        for (const identifier of new Set(references.map((reference) => reference.identifier))) {
          if (GLOBALS.has(identifier.name)) context.report({ node: identifier, messageId: 'reach', data: { name: identifier.name } });
          if (identifier.name !== 'process') continue;
          const { parent } = identifier;
          const member = parent.type === 'MemberExpression' && parent.object === identifier ? (parent.computed ? parent.property.value : parent.property.name) : undefined;
          if (!PROCESS.has(member)) context.report({ node: identifier, messageId: 'reach', data: { name: member ? `process.${member}` : 'process' } });
        }
      },
    };
  },
};

export default { rules: { 'inside-adapters': rule } };
