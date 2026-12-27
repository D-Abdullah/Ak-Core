// A warning or an error in a log names a code of the catalogue, so that whoever reads it can look up what it
// means and what to do first. This refuses a log.warn, log.error or log.fatal without a `code`, and a code
// written as text that the catalogue does not list, in a log line or a report of the page. A code held in a
// variable is left to the type check.
import { CATALOGUE } from '../../libs/contracts/platform/src/catalogue.ts';

const NEEDS_CODE = new Set(['warn', 'error', 'fatal']);
const HOW =
  '\nHow to fix: use a code of libs/contracts/platform/src/catalogue.ts, or add the new code there with its meaning, likely cause and first step.';

const rule = {
  meta: {
    type: 'problem',
    messages: {
      missing: `This warning or error line names no code.${HOW}`,
      unknown: `\`{{code}}\` is not in the error catalogue.${HOW}`,
    },
    schema: [],
  },
  create(context) {
    const checkCode = (object) => {
      for (const property of object.properties) {
        if (property.type !== 'Property' || (property.key.name ?? property.key.value) !== 'code') continue;
        const value = property.value;
        const values = value.type === 'ConditionalExpression' ? [value.consequent, value.alternate] : [value];
        for (const one of values) {
          if (one.type === 'Literal' && !Object.hasOwn(CATALOGUE, one.value)) {
            context.report({ node: one, messageId: 'unknown', data: { code: String(one.value) } });
          }
        }
      }
    };
    return {
      CallExpression(node) {
        const { callee } = node;
        const member = callee.type === 'MemberExpression';
        const logs = member && callee.object.type === 'Identifier' && callee.object.name === 'log';
        // `report(...)` is how the page records something.
        const reports = (member ? callee.property.name : callee.name) === 'report';
        if (!logs && !reports) return;
        const [fields] = node.arguments;
        if (fields?.type === 'ObjectExpression') checkCode(fields);
        // A level chosen at run time (log[level]) can be a warning, so it needs a code as well.
        if (!logs || !(callee.computed || NEEDS_CODE.has(callee.property.name))) return;
        // A spread may bring the code with it; what it holds is not known here.
        const named =
          fields?.type === 'ObjectExpression' &&
          fields.properties.some((p) => p.type === 'SpreadElement' || (p.key.name ?? p.key.value) === 'code');
        if (!named) context.report({ node, messageId: 'missing' });
      },
    };
  },
};

export default { rules: { 'known-code': rule } };
