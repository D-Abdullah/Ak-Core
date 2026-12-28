// `node --test tooling/evals/` runs this folder as one file (Node does not search a folder for tests): load them all.
const fs = require('node:fs');

for (const name of fs.readdirSync(__dirname).filter((f) => f.endsWith('.test.mjs'))) import(`./${name}`);
