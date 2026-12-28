/**
 * Who may call which address. Every address says what it needs; one that says nothing is closed. It checks the
 * right of the role, not the single row: a service asks for its row with the person in the condition.
 */
import 'reflect-metadata';
import { Injectable } from '@nestjs/common';
import type { CanActivate, ExecutionContext } from '@nestjs/common';
import type { Request } from 'express';
import { peekContext } from './context.js';
import { Refused } from './refused.js';

/** Which role may do what. A name that is not here is in no role. */
const ROLES = {
  reader: ['ping.ping.read', 'stock.item.read'],
  editor: ['ping.ping.read', 'ping.ping.create', 'stock.item.read', 'stock.item.create', 'stock.hold.create', 'stock.payment.start'],
} satisfies Record<string, readonly string[]>;

/** The name of a role. The tests use it, so a role that is renamed or new does not compile until they know it. */
export type Role = keyof typeof ROLES;

const NEEDS = 'app:needs';
/** A symbol, so that no name of a permission can ever open an address to everybody. */
const EVERYBODY = Symbol('everybody');

/** Marks one method. A second mark would win over the first in silence, so the program does not start with it. */
function mark(needs: string | typeof EVERYBODY): MethodDecorator {
  return (target, name, descriptor) => {
    const method = descriptor.value as object;
    if (Reflect.hasMetadata(NEEDS, method)) throw new Error(`${target.constructor.name}.${String(name)} has two marks. Keep one: @Needs or @Public`);
    Reflect.defineMetadata(NEEDS, needs, method);
  };
}

/** The permission that an address needs, `<module>.<thing>.<action>`. */
export const Needs = (permission: string): MethodDecorator => mark(permission);
/** Opens one address to people who are not signed in. */
export const Public = (): MethodDecorator => mark(EVERYBODY);
/** Whether a method of a controller has its mark. */
export const isMarked = (method: object): boolean => Reflect.hasMetadata(NEEDS, method);

/** Whether a role has a permission. A role that nobody defined has none. */
export const roleMay = (role: string, permission: string): boolean => Object.hasOwn(ROLES, role) && (ROLES[role as Role] as readonly string[]).includes(permission);

/** Runs before every address of the API. */
@Injectable()
export class AccessGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    refuseOtherSites(context.switchToHttp().getRequest<Request>());
    // The mark of the method only: a mark on the class would also open a method that somebody adds later.
    const needs = Reflect.getMetadata(NEEDS, context.getHandler()) as string | typeof EVERYBODY | undefined;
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
