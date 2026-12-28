#!/usr/bin/env node
// Checks the images of a project, from its root: every image has a tag and a digest, one tag has one digest
// everywhere, and every service of the local stack that stays up has a health check. The images of the stacks are
// read from what Docker Compose resolves (every profile, the debug view too), so that no way of writing YAML hides
// one; the Dockerfiles are read line by line.
// Usage: node .claude/skills/ak-devops/check-images.mjs [project folder]. Needs Docker Compose; it starts nothing.
// Exit codes: 0 = nothing found; 1 = findings; 2 = it could not check, which is a failure too.
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const root = process.argv[2] ?? '.';
const DOCKERFILE = /^(Dockerfile(\..+)?|.+\.Dockerfile)$/;
const COMPOSE = /^((.+\.)?compose(\..+)?\.ya?ml|docker-compose(\..+)?\.ya?ml)$/;
const walk = (dir) => (existsSync(join(root, dir)) ? readdirSync(join(root, dir), { withFileTypes: true }) : [])
  .flatMap((e) => (e.isDirectory() ? walk(join(dir, e.name)) : DOCKERFILE.test(e.name) || COMPOSE.test(e.name) ? [join(dir, e.name)] : []));
const files = [...walk('infra'), ...walk('tooling/debug-kit'), ...(existsSync(join(root, 'compose.yaml')) ? ['compose.yaml'] : [])];
const text = new Map(files.map((file) => [file, readFileSync(join(root, file), 'utf8').split('\n')]));
const found = [];
const seen = new Set();
const digests = new Map();

/** Judges one image once, wherever it stands. */
function judge(image, at) {
  if (seen.has(image)) return;
  seen.add(image);
  const [name, digest] = image.split('@');
  const tag = name.slice(name.lastIndexOf('/') + 1).split(':')[1];
  if (!/^sha256:[0-9a-f]{64}$/.test(digest ?? '') || !tag || tag === 'latest') found.push(`${at}: not pinned by tag and digest: ${image}`);
  else if (digests.has(name) && digests.get(name).digest !== digest) found.push(`${at}: ${name} has another digest than in ${digests.get(name).at}`);
  else digests.set(name, { digest, at });
}

for (const file of files.filter((f) => !COMPOSE.test(f.split('/').pop()))) {
  const stages = new Set(['scratch']);
  text.get(file).forEach((line, i) => {
    const from = line.match(/^\s*FROM\s+(?:--platform=\S+\s+)?(\S+)(?:\s+AS\s+(\S+))?/i);
    if (!from) return;
    if (!stages.has(from[1])) judge(from[1], `${file}:${i + 1}`);
    if (from[2]) stages.add(from[2]);
  });
}

function resolve(file) {
  try {
    return JSON.parse(execFileSync('docker', ['compose', '-f', file, '--profile', '*', 'config', '--format', 'json'], {
      cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'],
    })).services ?? {};
  } catch (e) {
    console.error(`could not read ${file} with docker compose config: ${String(e.stderr || e.message).trim()}`);
    process.exit(2);
  }
}

/** The line that writes this image out, or the service that gets it through an alias or a variable. */
function where(image, file, service) {
  for (const [name, lines] of text) {
    const i = lines.findIndex((line) => line.includes(image) && /image["']?\s*:/.test(line));
    if (i >= 0) return `${name}:${i + 1}`;
  }
  return `${file}: service ${service}`;
}

const stacks = new Map(files.filter((f) => COMPOSE.test(f.split('/').pop())).map((file) => [file, resolve(file)]));
for (const [file, services] of stacks) {
  for (const [name, service] of Object.entries(services)) {
    // What a service builds comes from a Dockerfile; its image name is only what the result is called.
    if (service.image && !service.build) judge(service.image, where(service.image, file, name));
  }
}

const main = stacks.get('compose.yaml') ?? {};
// A service that others wait for until it has ended (the migration) needs no health check.
const oneShot = new Set(Object.values(main).flatMap((s) => Object.entries(s.depends_on ?? {})
  .filter(([, d]) => d.condition === 'service_completed_successfully').map(([name]) => name)));
/** No health check, or one that is switched off in any of the forms of Compose. */
const off = (check) => !check || check.disable === true || !check.test || check.test.length === 0 || [check.test].flat()[0] === 'NONE';
for (const [name, service] of Object.entries(main)) {
  if (!service.profiles?.length && !oneShot.has(name) && off(service.healthcheck)) found.push(`compose.yaml: service ${name} has no health check`);
}

if (!stacks.has('compose.yaml') || !seen.size) {
  console.error('could not check: no compose.yaml or no image found. Run from the root of the project.');
  process.exit(2);
}
for (const line of found) console.log(line);
console.log(`${files.length} files, ${seen.size} images, ${Object.keys(main).length} services: ${found.length} findings`);
process.exitCode = found.length ? 1 : 0;
