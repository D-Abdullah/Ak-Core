/**
 * What every HTTP request goes through: trace ID and tenant in, validation, errors out as Problem Details,
 * and one log line. It also mounts the public log address of clients (client-logs.ts). It does not sign users
 * in and it checks no permission.
 */
import { Catch, HttpException, StandardSchemaValidationPipe, Injectable } from '@nestjs/common';
import type { ArgumentsHost, ExceptionFilter, INestApplication, LoggerService } from '@nestjs/common';
import express from 'express';
import type { Request, RequestHandler, Response } from 'express';
import {
  CLIENT_LOG_PATH,
  ERROR_TITLES,
  SINGLE_TENANT_ID,
  TRACE_HEADER,
  newTraceId,
  readTraceparent,
  toTraceparent,
} from '@app/contracts-platform';
import type { ErrorCode, Problem, TenantId } from '@app/contracts-platform';
import { clientLogs } from './client-logs.js';
import { peekContext, runInContext } from './context.js';
import { log } from './log.js';
import { Refused } from './refused.js';

/** Largest request body that is read. */
const BODY_LIMIT = '16kb';

/**
 * Says which tenant a request is for. Sign-in will answer from the verified session. It must never answer
 * from a value that the caller can choose, such as a header or a body field.
 */
export abstract class TenantResolver {
  abstract resolve(request: Request): TenantId;
}

/** Single-tenant mode: every request is for the one tenant. */
@Injectable()
export class SingleTenantResolver extends TenantResolver {
  resolve(): TenantId {
    return SINGLE_TENANT_ID;
  }
}

/** Sets up an app that was created with `bodyParser: false`. The apps and the tests use the same setup. */
export function configureHttp(app: INestApplication): void {
  const tenants = app.get(TenantResolver);
  // Before the rest: it reads and limits its own body, and a request of it writes no line of its own.
  app.use(CLIENT_LOG_PATH, clientLogs((request) => tenants.resolve(request)));
  app.use(requestContext(tenants));
  app.useGlobalPipes(new StandardSchemaValidationPipe({ transform: true }));
  app.useGlobalFilters(new ProblemFilter());
  app.setGlobalPrefix('api/v1', { exclude: ['health/live', 'health/ready'] });
  app.enableShutdownHooks();
}

function requestContext(tenants: TenantResolver): RequestHandler {
  const readBody = express.json({ limit: BODY_LIMIT });
  return (request, response, next) => {
    // A health check is for no tenant, and must answer when nobody is signed in. It is not logged either:
    // it runs every few seconds and would bury everything else.
    if (request.path.startsWith('/health/')) return next();

    const context = {
      // A malformed header is replaced, not refused: tracing never makes a request fail.
      traceId: readTraceparent(request.headers[TRACE_HEADER]) ?? newTraceId(),
      tenantId: tenants.resolve(request),
    };
    response.setHeader(TRACE_HEADER, toTraceparent(context.traceId));

    const started = performance.now();
    response.on('finish', () =>
      runInContext(context, () =>
        log.info(
          { method: request.method, path: request.path, status: response.statusCode, ms: Math.round(performance.now() - started) },
          'request.done',
        ),
      ),
    );

    // The body is read before the context opens: the stream callbacks of the parser would lose the context.
    readBody(request, response, (error?: unknown) => runInContext(context, () => next(error)));
  };
}

/** Turns every error into Problem Details with the trace ID, and logs it. Internal details stay in the log. */
@Catch()
export class ProblemFilter implements ExceptionFilter {
  catch(error: unknown, host: ArgumentsHost): void {
    const response = host.switchToHttp().getResponse<Response>();
    const status = statusOf(error);
    const code = error instanceof Refused ? error.code : codeOf(status);
    const traceId = peekContext()?.traceId ?? newTraceId();

    const level = status >= 500 ? 'error' : 'warn';
    log[level]({ code, status, ...(status >= 500 && { error }) }, 'request.failed');

    const problem: Problem = { type: 'about:blank', title: ERROR_TITLES[code], status, code, traceId };
    response.status(status).type('application/problem+json').send(JSON.stringify(problem));
  }
}

function statusOf(error: unknown): number {
  if (error instanceof HttpException) return error.getStatus();
  // Errors of the body parser carry their own client status (bad JSON, too large).
  const status = (error as { status?: unknown } | null)?.status;
  if (typeof status === 'number' && status >= 400 && status < 500) return status;
  return isDatabaseDown(error) ? 503 : 500;
}

function codeOf(status: number): ErrorCode {
  if (status === 404) return 'NOT_FOUND';
  if (status === 413) return 'REQUEST_TOO_LARGE';
  if (status === 503) return 'SERVICE_UNAVAILABLE';
  return status < 500 ? 'REQUEST_INVALID' : 'INTERNAL_ERROR';
}

function isDatabaseDown(error: unknown): boolean {
  const { code, message } = (error ?? {}) as { code?: unknown; message?: unknown };
  if (['ECONNREFUSED', 'ECONNRESET', 'ENOTFOUND', 'EAI_AGAIN', 'ETIMEDOUT', '57P01', '57P03'].includes(String(code))) return true;
  return typeof message === 'string' && /connection (terminated|timeout)|timeout exceeded when trying to connect/i.test(message);
}

/** Makes the messages of the framework itself come out in the same JSON shape. */
export class FrameworkLog implements LoggerService {
  log(message: unknown, source?: string): void {
    log.debug({ source, detail: String(message) }, 'framework.info');
  }
  warn(message: unknown, source?: string): void {
    log.warn({ code: 'FRAMEWORK_WARNING', source, detail: String(message) }, 'framework.warn');
  }
  error(message: unknown, stack?: string, source?: string): void {
    log.error({ code: 'FRAMEWORK_ERROR', source, detail: stack ? `${String(message)}\n${stack}` : String(message) }, 'framework.error');
  }
}
