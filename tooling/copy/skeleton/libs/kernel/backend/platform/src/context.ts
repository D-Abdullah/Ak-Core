/**
 * Who the current work is for and which trace it belongs to. A request or a job opens a context once;
 * everything it calls reads it from here. It does not decide who the tenant is.
 */
import { AsyncLocalStorage } from 'node:async_hooks';
import type { TenantId } from '@app/contracts-platform';

export interface WorkContext {
  traceId: string;
  tenantId: TenantId;
}

const storage = new AsyncLocalStorage<WorkContext>();

/** Runs the work and everything it starts inside the context. */
export function runInContext<Result>(context: WorkContext, work: () => Result): Result {
  return storage.run(context, work);
}

/** The context, or nothing outside a request or job (for example while a process starts). */
export function peekContext(): WorkContext | undefined {
  return storage.getStore();
}

/** The context. Throws outside one, so that tenant data is never touched without a tenant. */
export function currentContext(): WorkContext {
  const context = storage.getStore();
  if (!context) throw new Error('No work context: open one with runInContext before touching tenant data.');
  return context;
}
