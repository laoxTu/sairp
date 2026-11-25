import { Inject, Injectable } from '@nestjs/common';
import { and, asc, eq, SQL } from 'drizzle-orm';
import { LRUCache } from 'lru-cache';

import type { DrizzleDb } from '@/generals/database/api/index.js';
import { Drizzle } from '@/generals/database/api/index.js';
import { PagedRequest, PagedResult } from '@/generals/index.js';
import * as dbt from '@/generated/api/dbt.js';
import { Role } from '@/identities/roles/api/index.js';

import { normalizeEmail } from './constants.js';
import { cUser, User, UserCreate, UserToken } from './models.js';

@Injectable()
export class UsersRepository {
  private readonly usersCache = new LRUCache<string, Promise<UserToken | null>>(
    {
      max: 1000,
    },
  );
  constructor(
    @Inject(Drizzle)
    private readonly db: DrizzleDb,
  ) {}

  async create(input: UserCreate) {
    const [user] = await this.db
      .insert(dbt.user)
      .values({ ...input, email: normalizeEmail(input.email) })
      .returning();
    return user ?? null;
  }

  async grant(user: User, role: Role, grant: boolean) {
    if (grant) {
      await this.db
        .insert(dbt.userRole)
        .values({
          uid: user.id,
          rid: role.id,
        })
        .onConflictDoNothing();
    } else {
      await this.db
        .delete(dbt.userRole)
        .where(
          and(eq(dbt.userRole.uid, user.id), eq(dbt.userRole.rid, role.id)),
        );
    }
  }

  findById(id: string): Promise<UserToken | null> {
    let user = this.usersCache.get(id);
    if (!user) {
      user = (async () => {
        try {
          return (
            (await this.db.query.user.findFirst({
              where: { id },
              columns: cUser,
              with: {
                roles: {
                  columns: { code: true },
                },
              },
            })) ?? null
          );
        } catch (error) {
          this.usersCache.delete(id);
          throw error;
        }
      })();
      this.usersCache.set(id, user);
    }
    return user;
  }

  async findByEmail(email: string) {
    return (
      (await this.db.query.user.findFirst({
        where: { email: normalizeEmail(email) },
        columns: cUser,
      })) ?? null
    );
  }

  /** For password sign-in only. */
  async findCredentials(email: string) {
    const select = await this.db.query.user.findFirst({
      where: { email: normalizeEmail(email) },
    });
    if (select) {
      const { hash, stamp, ...user } = select;
      return { user, hash, stamp };
    }
    return null;
  }

  async updatePasswordHash(id: string, hash: string) {
    await this.db.update(dbt.user).set({ hash }).where(eq(dbt.user.id, id));
  }

  async updateEmail(id: string, email: string) {
    const [user] = await this.db
      .update(dbt.user)
      .set({ email: normalizeEmail(email), verified: false })
      .where(eq(dbt.user.id, id))
      .returning({ id: dbt.user.id, email: dbt.user.email });
    this.usersCache.delete(user.id);
    return user ?? null;
  }

  /** Only if `email` is still the user's address: a link sent to an old one verifies nothing. */
  async markEmailVerified(id: string, email: string): Promise<boolean> {
    const row = await this.db.query.user.findFirst({
      where: { email: normalizeEmail(email) },
      columns: { email: true },
    });
    if (!row || row.email !== normalizeEmail(email)) {
      return false;
    }
    await this.db
      .update(dbt.user)
      .set({ verified: true })
      .where(eq(dbt.user.id, id));
    this.usersCache.delete(id);
    return true;
  }

  async list(
    pager: PagedRequest,
    condition?: SQL<unknown>,
  ): Promise<PagedResult<User>> {
    const [total, items] = await Promise.all([
      this.db.$count(dbt.user, condition),
      this.db
        .select()
        .from(dbt.user)
        .where(condition)
        .limit(pager.count)
        .offset(pager.skip)
        .orderBy(asc(dbt.user.name), asc(dbt.user.email)),
    ]);
    return {
      items,
      total,
    };
  }
}
