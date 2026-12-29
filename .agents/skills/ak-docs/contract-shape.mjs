#!/usr/bin/env node
// Prints the shape of every Zod schema that a contract package exports, as JSON Schema, so that a text about the API
// can be compared with what the programs check. **It runs the built package** (dist/index.js): use it only on a
// build that this project made itself just now.
// The input side is what a caller may send; with --output, what the schema hands on after its defaults and changes.
// Not shown, and left to a person: custom rules such as trim() and refine(); what coerce and preprocess change, where
// only the inner type shows; schemas inside an exported object or function, whose export is named as skipped.
// Usage (from the project root): node .claude/skills/ak-docs/contract-shape.mjs [--output] libs/contracts/<name>
// Exit codes: 0 = every schema printed in full; 2 = it could not run, the package exports no schema, or a type has
// no JSON Schema: each is named with its field, and nothing is printed.
import { createRequire } from 'node:module';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

async function main(argv) {
  const output = argv.includes('--output');
  const rest = argv.filter((a) => a !== '--output');
  if (rest.length !== 1 || rest[0].startsWith('--')) return fail('name one contract package, such as libs/contracts/ping');
  const built = path.resolve(rest[0], 'dist/index.js');
  let exported;
  let z;
  try {
    exported = await import(pathToFileURL(built));
    ({ z } = await import(pathToFileURL(createRequire(built).resolve('zod'))));
  } catch (e) {
    return fail(e.message.split('\n')[0]);
  }
  const isSchema = (v) => v !== null && (typeof v === 'object' || typeof v === 'function') && '_zod' in v;
  const schemas = Object.entries(exported).filter(([, v]) => isSchema(v));
  for (const [name, v] of Object.entries(exported)) {
    if (!isSchema(v) && v !== null && (typeof v === 'object' || typeof v === 'function')) {
      console.error(`contract-shape: skipped export ${name} (not a schema; a schema inside it is not shown)`);
    }
  }
  if (!schemas.length) return fail(`${rest[0]} exports no schema`);
  const shapes = {};
  const missing = [];
  for (const [name, schema] of schemas) {
    const unrepresentable = ({ path: at, message }) => {
      missing.push(`${[name, ...(at ?? [])].join('.')}: ${message}`);
      return 'any';
    };
    try {
      shapes[name] = z.toJSONSchema(schema, { io: output ? 'output' : 'input', unrepresentable });
    } catch (e) {
      missing.push(`${name}: ${e.message.split('\n')[0]}`);
    }
  }
  if (missing.length) return fail(`not all can be shown; read these in the source:\n${missing.join('\n')}`);
  console.log(JSON.stringify(shapes, null, 2));
  return 0;
}

function fail(message) {
  console.error(`contract-shape: ${message}`);
  return 2;
}

process.exitCode = await main(process.argv.slice(2));
