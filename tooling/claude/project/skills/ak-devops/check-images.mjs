#!/usr/bin/env node
// Checks the images of a project, from its root: every image has a tag and a digest, one tag has one digest
// everywhere, and every service of the local stack that stays up has a health check.
// Usage: node .claude/skills/ak-devops/check-images.mjs [project folder]. Needs Docker Compose.
// Exit codes: 0 = nothing found; 1 = findings; 2 = it could not check, which is a failure too.
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const root = process.argv[2] ?? '.';
const FILES = /^(Dockerfile(\..+)?|.+\.Dockerfile|(.+\.)?compose(\..+)?\.ya?ml|docker-compose(\..+)?\.ya?ml)$/;
const walk = (dir) => (existsSync(join(root, dir)) ? readdirSync(join(root, dir), { withFileTypes: true }) : [])
  .flatMap((e) => (e.isDirectory() ? walk(join(dir, e.name)) : FILES.test(e.name) ? [join(dir, e.name)] : []));
const files = [...walk('infra'), ...walk('tooling/debug-kit'), ...(existsSync(join(root, 'compose.yaml')) ? ['compose.yaml'] : [])];
const found = [];
const digests = new Map();
let images = 0;

for (const file of files) {
  const stages = new Set(['scratch']);
  readFileSync(join(root, file), 'utf8').split('\n').forEach((line, i) => {
    const from = line.match(/^\s*FROM\s+(?:--platform=\S+\s+)?(\S+)(?:\s+AS\s+(\S+))?/i);
    const image = from?.[1] ?? line.match(/^\s*image:\s*['"]?([^'"\s#]+)/)?.[1];
    if (from?.[2]) stages.add(from[2]);
    if (!image || (from && stages.has(image))) return;
    images += 1;
    const [name, digest] = image.split('@');
    const tag = name.slice(name.lastIndexOf('/') + 1).split(':')[1];
    if (!/^sha256:[0-9a-f]{64}$/.test(digest ?? '') || !tag || tag === 'latest') {
      found.push(`${file}:${i + 1}: not pinned by tag and digest: ${image}`);
    } else if (digests.has(name) && digests.get(name).digest !== digest) {
      found.push(`${file}:${i + 1}: ${name} has another digest than in ${digests.get(name).at}`);
    } else digests.set(name, { digest, at: `${file}:${i + 1}` });
  });
}

let services;
try {
  services = JSON.parse(execFileSync('docker', ['compose', 'config', '--format', 'json'], {
    cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'],
  })).services;
} catch (e) {
  console.error(`could not read the stack with docker compose config: ${String(e.stderr || e.message).trim()}`);
  process.exit(2);
}
// A service that others wait for until it has ended (the migration) needs no health check.
const oneShot = new Set(Object.values(services).flatMap((s) => Object.entries(s.depends_on ?? {})
  .filter(([, d]) => d.condition === 'service_completed_successfully').map(([name]) => name)));
for (const [name, service] of Object.entries(services)) {
  if (!oneShot.has(name) && (!service.healthcheck?.test || service.healthcheck.disable)) {
    found.push(`compose.yaml: service ${name} has no health check`);
  }
}

if (!images) {
  console.error('could not check: no image found. Run from the root of the project.');
  process.exit(2);
}
for (const line of found) console.log(line);
console.log(`${files.length} files, ${images} images, ${Object.keys(services).length} services: ${found.length} findings`);
process.exitCode = found.length ? 1 : 0;
