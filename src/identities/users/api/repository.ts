import { Inject, Injectable } from '@nestjs/common';
import { and, asc, eq, SQL } from 'drizzle-orm';
import { LRUCache } from 'lru-cache';

import type { DrizzleDb } from '@/generals/api/db.js';
import { Drizzle } from '@/generals/api/db.js';
import { cRole, Role } from '@/identities/roles/api/models.js';
import * as dbt from '@g/api/dbt.js';
import type { Entity, PagedRequest, PagedResult } from '@g/dtos.js';

import { normalizeEmail } from './constants.js';
import { cUser, User, UserCreate, UserToken, UserUpdate } from './models.js';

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

  /**
   * 带有用户和权限的对象
   * 用于给角色管理使用
   */
  async get(
    id: string,
    withDetails: boolean = true,
  ): Promise<User | undefined> {
    const user = await this.db.query.user.findFirst({
      where: { id },
      with: withDetails
        ? {
            roles: { columns: cRole },
          }
        : undefined,
    });
    return user;
  }

  async create(input: UserCreate) {
    const [user] = await this.db
      .insert(dbt.user)
      .values({ ...input, email: normalizeEmail(input.email) })
      .returning();
    return user ?? null;
  }

  async update(id: string, input: UserUpdate): Promise<Entity> {
    const [identity] = await this.db
      .update(dbt.user)
      .set(input)
      .where(eq(dbt.user.id, id))
      .returning({ id: dbt.user.id });
    this.usersCache.delete(id);
    return identity;
  }

  async delete(id: string) {
    const result = await this.db
      .delete(dbt.user)
      .where(eq(dbt.user.id, id))
      .returning({ id: dbt.user.id });
    this.usersCache.delete(id);
    return result;
  }

  token = {
    find: async (id: string): Promise<UserToken | null> => {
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
    },
    setHash: async (id: string, hash: string) => {
      await this.db.update(dbt.user).set({ hash }).where(eq(dbt.user.id, id));
    },
    /** For password sign-in only. */
    credentials: async (email: string) => {
      const select = await this.db.query.user.findFirst({
        where: { email: normalizeEmail(email) },
      });
      if (select) {
        const { hash, stamp, ...user } = select;
        return { user, hash, stamp };
      }
      return null;
    },
  };

  roles = {
    replace: async (user: UserToken, list: string[]) => {
      await this.db.transaction(async (tx) => {
        await tx.delete(dbt.userRole).where(eq(dbt.userRole.uid, user.id));
        if (list.length)
          await tx
            .insert(dbt.userRole)
            .values(list.map((rid) => ({ uid: user.id, rid })));
      });
      this.usersCache.delete(user.id);
    },
    set: async (user: UserToken, role: Role, grant: boolean) => {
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
      this.usersCache.delete(user.id);
    },
  };

  email = {
    find: async (email: string) => {
      return (
        (await this.db.query.user.findFirst({
          where: { email: normalizeEmail(email) },
          columns: cUser,
        })) ?? null
      );
    },
    set: async (id: string, email: string) => {
      const [user] = await this.db
        .update(dbt.user)
        .set({ email: normalizeEmail(email), verified: false })
        .where(eq(dbt.user.id, id))
        .returning({ id: dbt.user.id, email: dbt.user.email });
      this.usersCache.delete(user.id);
      return user ?? null;
    },
    /** Only if `email` is still the user's address: a link sent to an old one verifies nothing. */
    verify: async (id: string, email: string): Promise<boolean> => {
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
    },
  };
}
