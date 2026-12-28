/**
 * Members of a tenant and their sessions, and the one way from a session token to a person and a tenant. The
 * browser holds a random token; the database holds only its hash. It knows nothing about passwords.
 */
import { createHash, randomBytes, randomUUIDv7 } from 'node:crypto';
import { Injectable } from '@nestjs/common';
import type { Request } from 'express';
import { Column, DataSource, Entity, PrimaryColumn } from 'typeorm';
import type { EntityManager, MigrationInterface, QueryRunner } from 'typeorm';
import { SINGLE_TENANT_ID } from '@app/contracts-platform';
import type { TenantId } from '@app/contracts-platform';
import type { Role } from './access.js';
import { currentContext, runInContext } from './context.js';
import type { Actor, WorkContext } from './context.js';
import { inTenant, secondsFromNow, tenantRows } from './database.js';
import type { DatabaseParts } from './database.js';
import { TenantResolver } from './http.js';
import type { Caller } from './http.js';

/** Longest life of a session, used or not. */
const LIFE_SECONDS = 12 * 3600;

/** One person in one tenant. */
@Entity('members')
export class MemberRow {
  /** ID of the member. */
  @PrimaryColumn('uuid')
  id!: string;

  /** The tenant that the person works in. */
  @Column('uuid', { name: 'tenant_id' })
  tenantId!: TenantId;

  /** Name of a role in the code. */
  @Column('text')
  role!: string;

  /** False when the person was removed. It only hides the sessions; `changeMember` ends them. */
  @Column('boolean')
  active!: boolean;
}

/** One signed-in browser. */
@Entity('sessions')
export class SessionRow {
  /** ID of the session, safe to show and to log. */
  @PrimaryColumn('uuid')
  id!: string;

  /** The tenant of the member. */
  @Column('uuid', { name: 'tenant_id' })
  tenantId!: TenantId;

  /** Who signed in. */
  @Column('uuid', { name: 'member_id' })
  memberId!: string;

  /** SHA-256 of the token, never the token. */
  @Column('text', { name: 'token_hash' })
  tokenHash!: string;

  /** When it ends, by the clock of the database. */
  @Column('timestamptz', { name: 'expires_at' })
  expiresAt!: Date;

  /** When it was ended by hand. */
  @Column('timestamptz', { name: 'revoked_at', nullable: true })
  revokedAt!: Date | null;
}

class CreateSessions1798600000000 implements MigrationInterface {
  async up(runner: QueryRunner): Promise<void> {
    await runner.query(`
      CREATE TABLE members (
        id uuid PRIMARY KEY,
        tenant_id uuid NOT NULL,
        role text NOT NULL,
        active boolean NOT NULL DEFAULT true,
        UNIQUE (tenant_id, id)
      )`);
    await runner.query(`
      CREATE TABLE sessions (
        id uuid PRIMARY KEY,
        tenant_id uuid NOT NULL,
        member_id uuid NOT NULL,
        token_hash text NOT NULL UNIQUE CHECK (char_length(token_hash) = 64),
        expires_at timestamptz NOT NULL,
        revoked_at timestamptz,
        FOREIGN KEY (tenant_id, member_id) REFERENCES members (tenant_id, id)
      )`);
  }

  async down(runner: QueryRunner): Promise<void> {
    await runner.query('DROP TABLE sessions');
    await runner.query('DROP TABLE members');
  }
}

/** What sign-in brings to the database. */
export const sessionDatabase: DatabaseParts = {
  entities: [MemberRow, SessionRow],
  migrations: [CreateSessions1798600000000],
  rights: { members: ['SELECT'], sessions: ['SELECT', 'INSERT', 'UPDATE (revoked_at)'] },
  // Before the tenant is known, exactly the row whose hash the caller can name is seen, and only for reading.
  rowRules: [
    { table: 'sessions', name: 'session_opens', command: 'SELECT', using: "(token_hash = current_setting('app.session_hash'::text, true))" },
  ],
};

const hashOf = (token: string) => createHash('sha256').update(token).digest('hex');

/** Opens a session for a member of the current tenant and gives back the token, which is never stored. */
export async function openSession(manager: EntityManager, memberId: string): Promise<string> {
  const token = randomBytes(32).toString('base64url');
  await tenantRows(manager, SessionRow).insert({
    id: randomUUIDv7(),
    memberId,
    tokenHash: hashOf(token),
    expiresAt: secondsFromNow(LIFE_SECONDS),
    revokedAt: null,
  });
  return token;
}

/**
 * Ends every session of a member of the current tenant, here and on other devices. For a sign-out the member is
 * `currentActor().id`. An ended session never comes back.
 */
export async function endSessions(manager: EntityManager, memberId: string): Promise<void> {
  const { tenantId } = currentContext();
  await inTenant(manager, (running) =>
    running.query('UPDATE sessions SET revoked_at = now() WHERE tenant_id = $1 AND member_id = $2 AND revoked_at IS NULL', [tenantId, memberId]),
  );
}

/**
 * Gives a member of the current tenant another role, removes them or takes them back, and ends their sessions in
 * the same transaction: a cookie that was stolen before does not come back with the person. The limit: a session
 * whose opening is not yet committed survives; after a change of the role it works with the new role, after a
 * removal it stays closed (401). Says whether there is such a member. It checks no right: the address that calls it
 * does, and until there is one the application has no right to change `members`.
 */
export async function changeMember(manager: EntityManager, memberId: string, change: { role?: Role; active?: boolean }): Promise<boolean> {
  const { tenantId } = currentContext();
  return manager.transaction((transaction) =>
    inTenant(transaction, async (running) => {
      const [, changed] = await running.query<[unknown, number]>(
        'UPDATE members SET role = coalesce($3, role), active = coalesce($4, active) WHERE tenant_id = $1 AND id = $2',
        [tenantId, memberId, change.role ?? null, change.active ?? null],
      );
      await endSessions(running, memberId);
      return changed === 1;
    }),
  );
}

/** Who a token stands for, or nothing. The role is read each time, so that a change holds from the next request. */
export async function callerOf(dataSource: DataSource, token: string, traceId: string): Promise<(WorkContext & { actor: Actor }) | undefined> {
  const hash = hashOf(token);
  const [session] = await dataSource.transaction(async (manager) => {
    await manager.query("SELECT set_config('app.session_hash', $1, true)", [hash]);
    return manager.query<{ tenantId: TenantId; memberId: string }[]>(
      `SELECT tenant_id AS "tenantId", member_id AS "memberId" FROM sessions
       WHERE token_hash = $1 AND revoked_at IS NULL AND expires_at > now()`,
      [hash],
    );
  });
  if (!session) return undefined;
  const context = { traceId, tenantId: session.tenantId };
  const member = await runInContext(context, () => tenantRows(dataSource.manager, MemberRow).one({ id: session.memberId, active: true }));
  return member ? { ...context, actor: { id: member.id, role: member.role } } : undefined;
}

/** The browser keeps it only over HTTPS and at localhost, and no other host name can set it. */
export const SESSION_COOKIE = '__Host-session';

/** The caller of a request, from its session cookie. Without a session: a visitor of the one tenant. */
@Injectable()
export class SessionCallers extends TenantResolver {
  constructor(private readonly dataSource: DataSource) {
    super();
  }

  async resolve(request: Request, traceId: string): Promise<Caller> {
    const cookies = (request.headers.cookie ?? '').split(';').map((one) => one.trim());
    const token = cookies.find((one) => one.startsWith(`${SESSION_COOKIE}=`))?.slice(SESSION_COOKIE.length + 1);
    return (token && (await callerOf(this.dataSource, token, traceId))) || { tenantId: SINGLE_TENANT_ID };
  }
}

/** Who asks, for a rule inside a service. Throws when nobody is signed in. */
export function currentActor(): Actor {
  const { actor } = currentContext();
  if (!actor) throw new Error('No person in this work: it is a job, or the address is open to everybody');
  return actor;
}
