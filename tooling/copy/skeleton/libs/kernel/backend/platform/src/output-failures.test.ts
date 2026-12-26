/**
 * An output that breaks while work runs: the reader of a pipe goes away, or the disk is full. Node reports that
 * later, as an event on the stream, and ends a process that does not listen. Each case runs the real logger in a
 * process of its own, because what is tested is whether that process lives.
 */
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { closeSync, existsSync, mkdtempSync, openSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, describe, it } from 'vitest';

const folder = mkdtempSync(join(tmpdir(), 'output-'));
afterAll(() => rmSync(folder, { recursive: true, force: true }));

const module = (name: string) => JSON.stringify(new URL(`./${name}.js`, import.meta.url).href);

/**
 * A piece of work that logs before and after its output breaks, and writes its marker only when it has finished.
 * The error target fails on purpose, so that the error output is written too.
 */
const WORK = `
  const { writeFileSync } = await import('node:fs');
  const { log } = await import(${module('log')});
  const { useErrorTarget } = await import(${module('error-reports')});
  const { timed } = await import(${module('spans')});
  const pause = () => new Promise((resolve) => setTimeout(resolve, 100));
  log.info({}, 'work.started');
  await new Promise((resolve) => process.stdin.once('data', resolve));
  process.stdin.destroy();
  await timed('provider.call', 'payment', async () => pause());
  useErrorTarget(() => { throw new Error('the tool is down'); });
  log.error({ code: 'INTERNAL_ERROR' }, 'work.failing');
  await pause();
  log.info({}, 'work.going_on');
  await pause();
  writeFileSync(process.argv[1], 'done');
`;

/** Runs the work, breaks what is named before it goes on, and returns its exit code and whether it finished. */
async function run(name: string, closed: ('stdout' | 'stderr')[], full: ('stdout' | 'stderr')[] = []) {
  const marker = join(folder, name);
  const device = full.length ? openSync('/dev/full', 'w') : undefined;
  const child = spawn(process.execPath, ['--input-type=module', '--eval', WORK, marker], {
    stdio: ['pipe', full.includes('stdout') ? device! : 'pipe', full.includes('stderr') ? device! : 'pipe'],
  });
  const ended = once(child, 'exit');
  if (device !== undefined) closeSync(device);
  for (const stream of [child.stdout, child.stderr]) stream?.resume();
  for (const name of closed) {
    const stream = child[name]!;
    stream.destroy();
    if (!stream.closed) await once(stream, 'close');
  }
  child.stdin!.end('go on');
  const [code] = (await ended) as [number | null];
  return { code, finished: existsSync(marker) && readFileSync(marker, 'utf8') === 'done' };
}

const lived = { code: 0, finished: true };

describe('the work goes on and the process ends well', () => {
  it('when the reader of the standard output goes away', async () => {
    assert.deepEqual(await run('out', ['stdout']), lived);
  });
  it('when the reader of the error output goes away', async () => {
    assert.deepEqual(await run('err', ['stderr']), lived);
  });
  it('when both go away', async () => {
    assert.deepEqual(await run('both', ['stdout', 'stderr']), lived);
  });
  it.skipIf(!existsSync('/dev/full'))('when the disk under the standard output is full', async () => {
    assert.deepEqual(await run('full', [], ['stdout']), lived);
  });
  it.skipIf(!existsSync('/dev/full'))('when the disk under both is full', async () => {
    assert.deepEqual(await run('full-both', [], ['stdout', 'stderr']), lived);
  });
});

it('listens once to each output, however often the module is loaded', async () => {
  const code = `
    const before = [process.stdout.listenerCount('error'), process.stderr.listenerCount('error')];
    for (let i = 0; i < 20; i++) await import(${module('log')} + '?copy=' + i);
    const added = [process.stdout.listenerCount('error') - before[0], process.stderr.listenerCount('error') - before[1]];
    process.stderr.write(JSON.stringify(added));
  `;
  const child = spawn(process.execPath, ['--input-type=module', '--eval', code], { stdio: ['ignore', 'pipe', 'pipe'] });
  let said = '';
  child.stderr.on('data', (chunk) => (said += String(chunk)));
  await once(child, 'close');
  // Anything else there would be a warning of Node about too many listeners.
  assert.equal(said, '[1,1]');
});
