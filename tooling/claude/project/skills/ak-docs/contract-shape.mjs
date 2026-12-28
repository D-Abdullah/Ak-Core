#!/usr/bin/env node
// Prints the shape of every Zod schema that a contract package exports, as JSON Schema, so that a text about the API
// can be compared with what the programs really check. It reads the built files, so build first.
// Usage (from the project root): node .claude/skills/ak-docs/contract-shape.mjs libs/contracts/<name>
// Exit codes: 0 = printed; 2 = it could not run, or the package exports no schema.
import { createRequire } from 'node:module';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

async function main(argv) {
  if (argv.length !== 1) return fail('name one contract package, such as libs/contracts/ping');
  const built = path.resolve(argv[0], 'dist/index.js');
  let exported;
  let z;
  try {
    exported = await import(pathToFileURL(built));
    ({ z } = await import(pathToFileURL(createRequire(built).resolve('zod'))));
  } catch (e) {
    return fail(e.message.split('\n')[0]);
  }
  const schemas = Object.entries(exported).filter(([, v]) => v && typeof v === 'object' && '_zod' in v);
  if (!schemas.length) return fail(`${argv[0]} exports no schema`);
  const shapes = {};
  // What a caller may send is the input side; what one gets back is the same for these schemas.
  for (const [name, schema] of schemas) shapes[name] = z.toJSONSchema(schema, { io: 'input', unrepresentable: 'any' });
  console.log(JSON.stringify(shapes, null, 2));
  return 0;
}

function fail(message) {
  console.error(`contract-shape: ${message}`);
  return 2;
}

process.exitCode = await main(process.argv.slice(2));
