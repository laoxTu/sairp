import type {
  RefreshTokenRecord,
  RefreshTokenStore,
  SessionRecord,
  SessionStore,
} from '@nestjs/authentication';
import { AuthenticationStorage } from '@nestjs/authentication';
import { Inject, Injectable } from '@nestjs/common';
import { and, eq, isNull, lt, lte, sql } from 'drizzle-orm';

import type { DrizzleDb } from '@/generals/database/api/index.js';
import { Drizzle } from '@/generals/database/api/index.js';
import * as dbt from '@/generated/api/dbt.js';
import { toUser } from '@/identities/users/api/constants.js';

/**
 * Keeps dbt.session, refresh tokens, authenticators and pending links in
 * PostgreSQL, through Drizzle. Every method that decides whether something
 * works once is a single conditional statement, so the guarantees hold with
 * any number of API instances.
 */
@Injectable()
export class DrizzleAuthenticationStore
  implements SessionStore, RefreshTokenStore
{
  /** Pending links and logins kept per table: anyone can create them. */
  protected readonly maxPending: number = 100_000;

  constructor(
    @Inject(Drizzle)
    private readonly db: DrizzleDb,
    storage: AuthenticationStorage,
  ) {
    storage.registerSource({
      sessions: this,
      refreshTokens: this,
    });
  }

  // Sessions

  async getSession(id: string): Promise<SessionRecord | undefined> {
    // Joined fresh on every read. A session whose user is gone reads as unknown.
    const [row] = await this.db
      .select({
        session: dbt.session,
        user: dbt.user,
      })
      .from(dbt.session)
      .innerJoin(dbt.user, sql`${dbt.user.id}::text = ${dbt.session.userId}`)
      .where(eq(dbt.session.id, id));
    return (
      row && { ...withoutNulls(row.session), extra: { user: toUser(row.user) } }
    );
  }

  async createSession(record: SessionRecord): Promise<void> {
    await this.db.insert(dbt.session).values(record);
    await this.db
      .delete(dbt.session)
      .where(lte(dbt.session.expiresAt, record.createdAt));
  }

  async touchSession(id: string, lastActiveAt: Date): Promise<void> {
    // Conditional: a session deleted by a sign-out stays deleted.
    await this.db
      .update(dbt.session)
      .set({ lastActiveAt })
      .where(
        and(eq(dbt.session.id, id), lt(dbt.session.lastActiveAt, lastActiveAt)),
      );
  }

  // Whether this call deleted it: of two rotations of a session, or a rotation and a sign-out, one wins.
  async deleteSession(id: string): Promise<boolean> {
    const deleted = await this.db
      .delete(dbt.session)
      .where(eq(dbt.session.id, id))
      .returning({ id: dbt.session.id });
    return deleted.length > 0;
  }

  async listUserSessions(userId: string): Promise<SessionRecord[]> {
    const rows = await this.db
      .select()
      .from(dbt.session)
      .where(eq(dbt.session.userId, userId));
    return rows.map(withoutNulls);
  }

  async deleteUserSessions(userId: string): Promise<void> {
    await this.db.delete(dbt.session).where(eq(dbt.session.userId, userId));
  }

  // Refresh tokens

  async getRefreshToken(id: string): Promise<RefreshTokenRecord | undefined> {
    const [row] = await this.db
      .select()
      .from(dbt.refreshToken)
      .where(eq(dbt.refreshToken.id, id));
    if (!row) {
      return undefined;
    }
    const { revoked: _, ...token } = row;
    return withoutNulls(token);
  }

  async saveRefreshToken(record: RefreshTokenRecord): Promise<void> {
    await this.db.insert(dbt.refreshToken).values(record);
    await this.db
      .delete(dbt.refreshToken)
      .where(lte(dbt.refreshToken.familyExpiresAt, record.createdAt));
  }

  async markRefreshTokenUsed(id: string, at: Date): Promise<boolean> {
    // Conditional: of two refreshes with the same token, one updates the row.
    const updated = await this.db
      .update(dbt.refreshToken)
      .set({ usedAt: at })
      .where(and(eq(dbt.refreshToken.id, id), isNull(dbt.refreshToken.usedAt)))
      .returning({ id: dbt.refreshToken.id });
    return updated.length === 1;
  }

  async revokeRefreshTokenFamily(familyId: string): Promise<void> {
    await this.db
      .update(dbt.refreshToken)
      .set({ revoked: true })
      .where(eq(dbt.refreshToken.familyId, familyId));
  }

  async isRefreshTokenFamilyRevoked(familyId: string): Promise<boolean> {
    const revoked = await this.db
      .select({ id: dbt.refreshToken.id })
      .from(dbt.refreshToken)
      .where(
        and(
          eq(dbt.refreshToken.familyId, familyId),
          eq(dbt.refreshToken.revoked, true),
        ),
      )
      .limit(1);
    return revoked.length > 0;
  }

  async revokeUserRefreshTokens(userId: string): Promise<void> {
    await this.db
      .update(dbt.refreshToken)
      .set({ revoked: true })
      .where(eq(dbt.refreshToken.userId, userId));
  }
}

/** A row without its NULL columns: the package's records leave optional fields out. */
type WithoutNulls<T> = {
  [K in keyof T as null extends T[K] ? never : K]: T[K];
} & {
  [K in keyof T as null extends T[K] ? K : never]?: Exclude<T[K], null>;
};

function withoutNulls<T extends object>(row: T): WithoutNulls<T> {
  return Object.fromEntries(
    Object.entries(row).filter(([, value]) => value !== null),
  ) as WithoutNulls<T>;
}
