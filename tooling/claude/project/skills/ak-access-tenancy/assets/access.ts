/**
 * Who may call which address. Every address says what it needs; one that says nothing is closed. It checks the
 * right of the role, not the single row: a service asks for its row with the person in the condition.
 */
import { Injectable, SetMetadata } from '@nestjs/common';
import type { CanActivate, ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { Request } from 'express';
import { peekContext } from './context.js';
import { Refused } from './refused.js';

/** Which role may do what. A name that is not here is in no role. */
const ROLES: Record<string, readonly string[]> = {
  reader: ['ping.ping.read', 'stock.item.read'],
  editor: ['ping.ping.read', 'ping.ping.create', 'stock.item.read', 'stock.item.create', 'stock.hold.create', 'stock.payment.start'],
};

const NEEDS = 'app:needs';
const EVERYBODY = 'everybody';

/** The permission that an address needs, `<module>.<thing>.<action>`. */
export const Needs = (permission: string) => SetMetadata(NEEDS, permission);
/** Opens one address to people who are not signed in. */
export const Public = () => SetMetadata(NEEDS, EVERYBODY);

/** Whether a role has a permission. A role that nobody defined has none. */
export const roleMay = (role: string, permission: string): boolean => (Object.hasOwn(ROLES, role) ? ROLES[role]! : []).includes(permission);

/** Runs before every address of the API. */
@Injectable()
export class AccessGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    refuseOtherSites(context.switchToHttp().getRequest<Request>());
    // The mark of the method only: a mark on the class would also open a method that somebody adds later.
    const needs = this.reflector.get<string | undefined>(NEEDS, context.getHandler());
    if (needs === EVERYBODY) return true;
    const actor = peekContext()?.actor;
    if (!actor) throw new Refused('SIGN_IN_REQUIRED', 401);
    if (!needs || !roleMay(actor.role, needs)) throw new Refused('NOT_ALLOWED', 403);
    return true;
  }
}

/**
 * The browser sends the cookie along when another site makes it send a form. A request that changes something
 * must come from our own page. A program sends no cookie and none of these headers, and passes.
 */
function refuseOtherSites({ method, headers }: Request): void {
  if (['GET', 'HEAD', 'OPTIONS'].includes(method)) return;
  const site = headers['sec-fetch-site'];
  if (site === 'same-origin') return;
  const own = headers.origin !== undefined && URL.canParse(headers.origin) && new URL(headers.origin).host === headers.host;
  if (site === undefined && (own || (headers.origin === undefined && headers.cookie === undefined))) return;
  throw new Refused('NOT_ALLOWED', 403);
}
