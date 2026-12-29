/**
 * The promises of the job runner that an outage or a crash would test, in seconds instead of minutes, against
 * real PostgreSQL and Valkey. scripts/app/outage-test.sh repeats them with a real database and worker.
 */
import { randomUUIDv7 } from 'node:crypto';
import { connect, createServer } from 'node:net';
import type { Socket } from 'node:net';
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { Queue, Worker } from 'bullmq';
import { z } from 'zod';
import { newTraceId, SINGLE_TENANT_ID } from '@app/contracts-platform';
import type { DataSource } from 'typeorm';
import { runInContext } from './context.js';
import { JobRegistry, JobRunner } from './jobs.js';
import type { JobSettings } from './jobs.js';
import { addToOutbox, OutboxEvent, outboxDatabase } from './outbox.js';
import { emptyTestDatabase, openTestApplication } from './testing.js';

const valkeyUrl = process.env['VALKEY_URL']!;
const valkey = { host: new URL(valkeyUrl).hostname, port: Number(new URL(valkeyUrl).port || 6379) };
/** The owner of the tables: it looks at the events of every tenant. */
let dataSource: DataSource;
/** The user of the application, as whom the runner and the relay work. */
let app: DataSource;
const running: JobRunner[] = [];

beforeAll(async () => {
  dataSource = await emptyTestDatabase(process.env['TEST_DATABASE_URL']!, outboxDatabase);
  app = await openTestApplication(process.env['TEST_DATABASE_URL']!, outboxDatabase);
});

// Also after a failed test: a runner that stays would take the events of the next one.
afterEach(async () => {
  for (const runner of running.splice(0)) await runner.onApplicationShutdown();
  await dataSource.getRepository(OutboxEvent).clear();
});

afterAll(async () => {
  await app?.destroy();
  await dataSource?.destroy();
});

/** A runner with keys of its own and one handler for the topic `test`. */
function start(handler: { run?: (payload: unknown) => Promise<void>; giveUp?: () => Promise<void> }, settings: Partial<JobSettings> = {}) {
  const prefix = `test-${randomUUIDv7()}`;
  const registry = new JobRegistry();
  registry.register({
    topic: 'test',
    schema: z.unknown(),
    run: handler.run ?? (async () => {}),
    giveUp: handler.giveUp ?? (async () => {}),
  });
  const all = { valkeyUrl, queuePrefix: prefix, concurrency: 1, outboxPollMs: 50, sweepMs: 100, ...settings };
  const runner = new JobRunner(all, registry, app);
  runner.onApplicationBootstrap();
  running.push(runner);
  return { runner, prefix: all.queuePrefix };
}

const emit = () =>
  runInContext({ tenantId: SINGLE_TENANT_ID, traceId: newTraceId() }, () => addToOutbox(app.manager, 'test', {}));

async function until(ask: () => boolean | Promise<boolean>, ms = 10_000): Promise<void> {
  const deadline = Date.now() + ms;
  while (!(await ask())) {
    if (Date.now() > deadline) throw new Error('Timed out');
    await new Promise((resolve) => setTimeout(resolve, 50));
  }
}

const published = async () => (await dataSource.getRepository(OutboxEvent).find()).every((event) => event.publishedAt !== null);

describe('a job', () => {
  it('is tried for minutes, so that an outage does not use up its attempts', async () => {
    let runs = 0;
    const { prefix } = start({ run: async () => void (runs += 1) });
    await emit();
    await until(() => runs === 1);
    const queue = new Queue('events', { prefix, connection: valkey });
    const [job] = await queue.getCompleted();
    const { attempts = 1, backoff } = job!.opts;
    const { delay = 0, jitter = 0 } = backoff as { delay?: number; jitter?: number };
    // All waits together, each as short as chance allows.
    expect(delay * (2 ** (attempts - 1) - 1) * (1 - jitter)).toBeGreaterThan(5 * 60_000);
    await queue.close();
  });

  // The test server asks for no password, so it takes any: the encoded one only has to get through the check.
  const secured = `redis://default:s%2Fcret@${valkey.host}:${valkey.port}`;

  it.each(['/2', '/jobs/..', '/2/..', '/%2E', '//', '?db=2', '#2'])('does not start with %s in the address, which it would ignore', (end) => {
    let message = 'it started';
    try {
      start({}, { valkeyUrl: `${secured}${end}` });
    } catch (error) {
      message = (error as Error).message;
    }
    expect(message).toMatch(/database number/);
    expect(message).not.toContain('cret');
  });

  it.each(['', '/'])('runs with an encoded password and "%s" behind the port', async (end) => {
    let runs = 0;
    start({ run: async () => void (runs += 1) }, { valkeyUrl: `${secured}${end}` });
    await emit();
    await until(() => runs === 1);
  });

  it('runs once, also when its event is published twice', async () => {
    let runs = 0;
    start({ run: async () => void (runs += 1) });
    await emit();
    await until(() => runs === 1);
    await dataSource.query('UPDATE outbox_events SET published_at = NULL');
    await until(published);
    await new Promise((resolve) => setTimeout(resolve, 500));
    expect(runs).toBe(1);
  });

  it('runs once when the publishing of a batch breaks off behind it', async () => {
    const runs: string[] = [];
    const { runner } = start({ run: async (payload) => void runs.push((payload as { name: string }).name) });
    const queue = runner['queue']!;
    const add = queue.add.bind(queue);
    const sent: string[] = [];
    vi.spyOn(queue, 'add').mockImplementation((topic, data, options) => {
      sent.push((data as { payload: { name: string } }).payload.name);
      return sent.length === 2 ? Promise.reject(new Error('planted')) : add(topic, data, options);
    });
    // In one transaction, so that the relay finds both at once. They have the same time then: either may be first.
    await runInContext({ tenantId: SINGLE_TENANT_ID, traceId: newTraceId() }, () =>
      app.transaction(async (manager) => {
        for (const name of ['first', 'second']) await addToOutbox(manager, 'test', { name });
      }),
    );
    await until(() => runs.length >= 2);
    await until(published);
    await new Promise((resolve) => setTimeout(resolve, 500));
    // The whole batch goes out again; the queue drops the first event, whose ID it has already.
    expect([sent.slice(0, 2).sort(), sent.slice(2).sort()]).toEqual([['first', 'second'], ['first', 'second']]);
    expect(runs.sort()).toEqual(['first', 'second']);
  });

  it('is given up later when the module could not be told at once', async () => {
    let asked = 0;
    let told = false;
    start(
      {
        run: () => Promise.reject(new Error('planted')),
        giveUp: async () => {
          asked += 1;
          if (asked < 3) throw new Error('the database is away');
          told = true;
        },
      },
      { retry: { attempts: 2, delayMs: 50, jitter: 0 } },
    );
    await emit();
    await until(() => told);
  });

  it('that failed without this worker hearing of it is given up at the next start', async () => {
    const prefix = `test-${randomUUIDv7()}`;
    const queue = new Queue('events', { prefix, connection: valkey });
    // Stands for a worker that died with the job: the job ends up failed and no handler ran.
    const other = new Worker('events', () => Promise.reject(new Error('gone')), { prefix, connection: valkey });
    await queue.add('test', { tenantId: SINGLE_TENANT_ID, traceId: newTraceId(), payload: {} });
    await until(async () => (await queue.getFailedCount()) === 1);
    await other.close();

    let told = false;
    start({ giveUp: async () => void (told = true) }, { queuePrefix: prefix });
    await until(() => told);
    await queue.close();
  });

  it('is not published into a silent queue while a database transaction waits', async ({ onTestFinished }) => {
    // Passes the connection on to Valkey. Pausing it is a server that is frozen: nothing is lost, nothing moves.
    const sockets: Socket[] = [];
    const proxy = createServer((client) => {
      const server = connect(valkey);
      sockets.push(client, server);
      client.on('data', (data) => server.write(data));
      server.on('data', (data) => client.write(data));
      client.on('error', () => {});
      server.on('error', () => {});
    });
    await new Promise<void>((resolve) => proxy.listen(0, '127.0.0.1', resolve));
    onTestFinished(() => {
      for (const socket of sockets) socket.destroy();
      proxy.close();
    });
    const { port } = proxy.address() as { port: number };
    const { runner } = start({}, { valkeyUrl: `redis://127.0.0.1:${port}` });
    await runner.ping();

    for (const socket of sockets) socket.pause();
    await emit();
    await new Promise((resolve) => setTimeout(resolve, 9000));
    const waiting: unknown[] = await dataSource.query(
      "SELECT 1 FROM pg_stat_activity WHERE datname = current_database() AND state = 'idle in transaction' AND now() - state_change > interval '7 seconds'",
    );
    // Thaw before anything else, so that the runner can be shut down also when the check fails.
    for (const socket of sockets) socket.resume();
    expect(waiting).toEqual([]);
    await until(published, 20_000);
  });
});
