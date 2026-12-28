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

// Ways of writing a stack that a reading of lines gets wrong.
const stack = (services) => ({ 'compose.yaml': `services:\n${services}`, 'infra/docker/Dockerfile': dockerfile });
const waits = `  api:\n    image: ${pinned}\n${health}`;

test('an unpinned image in a flow mapping is found', () => {
  const { status, stdout } = run(stack(`  db: { image: "example/db:1.2.3", healthcheck: { test: ["CMD", "true"] } }\n${waits}`));
  assert.equal(status, 1, stdout);
  assert.match(stdout, /not pinned by tag and digest: example\/db:1\.2\.3$/m);
});

test('a pinned image through an alias, and a built image, are no finding', () => {
  const { status, stdout } = run(stack(`  db:\n    image: &db ${pinned}\n${health}  copy:\n    image: *db\n${health}  own:\n    build: ./infra/docker\n    image: own-name\n${health}`));
  assert.equal(status, 0, stdout);
});

for (const [name, check] of [
  ['test NONE', '    healthcheck:\n      test: ["NONE"]\n'],
  ['an empty test', '    healthcheck:\n      test: []\n'],
  ['disable: true', `${health}      disable: true\n`],
  ['disable alone', '    healthcheck:\n      disable: true\n'],
]) {
  test(`a health check with ${name} counts as missing`, () => {
    const { status, stdout } = run(stack(`  db:\n    image: ${pinned}\n${check}${waits}`));
    assert.equal(status, 1, stdout);
    assert.match(stdout, /service db has no health check/);
  });
}

test('an image of a profile and of the debug view is checked too', () => {
  const tool = `  tool:\n    profiles: ["tools"]\n    image: example/tool:1.0.0\n`;
  const view = 'services:\n  view:\n    image: example/view:2.0.0\n';
  const { status, stdout } = run({ ...stack(`${waits}${tool}`), 'tooling/debug-kit/stack.compose.yaml': view });
  assert.equal(status, 1, stdout);
  assert.match(stdout, /example\/tool:1\.0\.0/);
  assert.match(stdout, /tooling\/debug-kit\/stack\.compose\.yaml:3: not pinned/);
  assert.match(stdout, /2 findings/);
});

test('nothing to check, or a stack that cannot be read, is a failure', () => {
  assert.equal(run({ 'compose.yaml': 'services: [\n' }).status, 2);
  assert.equal(run({}).status, 2);
});
