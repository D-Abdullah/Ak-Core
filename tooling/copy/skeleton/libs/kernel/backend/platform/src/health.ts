/**
 * Health of a process. `live` says that the process runs; `ready` also checks what it depends on.
 * It does not alert anybody.
 */
import { Controller, Get, Injectable, Res } from '@nestjs/common';
import { createServer } from 'node:http';
import type { Server } from 'node:http';
import type { Response } from 'express';

const CHECK_TIMEOUT_MS = 2000;

/** Each entry fails when its dependency cannot be reached. */
export type Checks = Record<string, () => Promise<unknown>>;

/** Answer of the health address. */
export interface Health {
  status: 'ok' | 'down';
  checks: Record<string, 'ok' | 'down'>;
}

/** Runs all checks side by side. A check that does not answer in time counts as down. */
export async function checkHealth(checks: Checks): Promise<Health> {
  const results = await Promise.all(
    Object.entries(checks).map(async ([name, check]) => {
      const deadline = new Promise<never>((_, reject) => setTimeout(() => reject(new Error('timeout')), CHECK_TIMEOUT_MS).unref());
      const state = await Promise.race([check(), deadline]).then(
        () => 'ok' as const,
        () => 'down' as const,
      );
      return [name, state] as const;
    }),
  );
  return {
    status: results.every(([, state]) => state === 'ok') ? 'ok' : 'down',
    checks: Object.fromEntries(results),
  };
}

/** What `ready` checks in the API. */
@Injectable()
export class HealthChecks {
  constructor(readonly checks: Checks) {}
}

/** The addresses `health/live` and `health/ready`. */
@Controller('health')
export class HealthController {
  constructor(private readonly health: HealthChecks) {}

  @Get('live')
  live() {
    return { status: 'ok' };
  }

  @Get('ready')
  async ready(@Res({ passthrough: true }) response: Response) {
    const health = await checkHealth(this.health.checks);
    if (health.status !== 'ok') response.status(503);
    return health;
  }
}

/** The same two addresses for a process without an HTTP app, such as the worker. */
export function serveHealth(port: number, checks: Checks): Server {
  return createServer((request, response) => {
    const answer = (code: number, body: object) =>
      response.writeHead(code, { 'content-type': 'application/json' }).end(JSON.stringify(body));
    if (request.url === '/health/live') answer(200, { status: 'ok' });
    else if (request.url === '/health/ready') void checkHealth(checks).then((health) => answer(health.status === 'ok' ? 200 : 503, health));
    else answer(404, { status: 'down' });
  }).listen(port);
}
