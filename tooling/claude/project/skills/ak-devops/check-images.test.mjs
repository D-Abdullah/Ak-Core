// check-images.mjs against small projects with one fault each. Needs Docker Compose; it starts nothing.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const script = join(dirname(fileURLToPath(import.meta.url)), 'check-images.mjs');
const digest = `sha256:${'a'.repeat(64)}`;
const pinned = `example/db:1.2.3@${digest}`;
const dockerfile = `FROM ${pinned} AS build\nFROM build AS server\nFROM --platform=linux/amd64 ${pinned}\n`;
const health = '    healthcheck:\n      test: ["CMD", "true"]\n';
const compose = ({ image = pinned, check = health } = {}) => `services:
  db:
    image: ${image}
${check}  migrate:
    image: ${pinned}
  api:
    image: ${pinned}
${health}    depends_on:
      migrate:
        condition: service_completed_successfully
`;

function run(files) {
  const dir = mkdtempSync(join(tmpdir(), 'check-images-'));
  for (const [name, text] of Object.entries(files)) {
    mkdirSync(dirname(join(dir, name)), { recursive: true });
    writeFileSync(join(dir, name), text);
  }
  const result = spawnSync(process.execPath, [script, dir], { encoding: 'utf8' });
  rmSync(dir, { recursive: true });
  return result;
}
const project = (options, more = {}) => ({ 'compose.yaml': compose(options), 'infra/docker/Dockerfile': dockerfile, ...more });

test('a pinned project passes; stages and jobs that end are not findings', () => {
  const { status, stdout } = run(project());
  assert.equal(status, 0, stdout);
});

for (const [name, image] of [['no digest', 'example/db:1.2.3'], ['latest', `example/db:latest@${digest}`], ['no tag', `example/db@${digest}`], ['a port but no tag', `localhost:5000/db@${digest}`]]) {
  test(`an image with ${name} is found`, () => {
    const { status, stdout } = run(project({ image }));
    assert.equal(status, 1);
    assert.match(stdout, /compose\.yaml:3: not pinned/);
  });
}

test('one tag with two digests is found', () => {
  const { status, stdout } = run(project({}, { 'infra/docker/other.Dockerfile': `FROM example/db:1.2.3@sha256:${'b'.repeat(64)}\n` }));
  assert.equal(status, 1);
  assert.match(stdout, /another digest/);
});

test('a service without a health check is found', () => {
  const { status, stdout } = run(project({ check: '' }));
  assert.equal(status, 1);
  assert.match(stdout, /service db has no health check/);
});

test('nothing to check, or a stack that cannot be read, is a failure', () => {
  assert.equal(run({ 'compose.yaml': 'services: [\n' }).status, 2);
  assert.equal(run({}).status, 2);
});
