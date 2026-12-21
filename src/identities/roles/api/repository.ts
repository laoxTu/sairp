import { AuthenticationContext } from '@nestjs/authentication';
import { Inject, Injectable } from '@nestjs/common';
import { and, asc, eq, isNull, SQL } from 'drizzle-orm';

import type { DrizzleDb } from '@/generals/api/db.js';
import { Drizzle } from '@/generals/api/db.js';
import { Entity, PagedRequest, PagedResult } from '@/generals/dtos.js';
import * as dbt from '@g/api/dbt.js';
import { cUser } from '@g/api/models.js';

import { cGrant, Grant, Role, RoleCreate, RoleUpdate } from './models.js';

@Injectable()
export class RoleRepository {
  private readonly grantsCache = new Map<
    string,
    Promise<ReadonlyMap<string, boolean>>
  >();
  constructor(
    @Inject(Drizzle)
    private readonly db: DrizzleDb,
    private readonly auth: AuthenticationContext,
  ) {}

  async list(
    pager: PagedRequest,
    condition?: SQL<unknown>,
  ): Promise<PagedResult<Role>> {
    condition = and(condition, isNull(dbt.role.deletedAt));
    const [total, items] = await Promise.all([
      this.db.$count(dbt.role, condition),
      this.db
        .select()
        .from(dbt.role)
        .where(condition)
        .limit(pager.count)
        .offset(pager.skip)
        .orderBy(asc(dbt.role.name), asc(dbt.role.code)),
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
  ): Promise<Role | undefined> {
    return await this.db.query.role.findFirst({
      where: { id, deletedAt: { isNull: true } },
      with: withDetails
        ? {
            users: { columns: cUser },
            grants: { columns: cGrant },
          }
        : undefined,
    });
  }

  async create(input: RoleCreate) {
    const [role] = await this.db
      .insert(dbt.role)
      .values({ ...input, createdBy: this.auth.requireUser().id })
      .returning();
    return role;
  }

  async update(id: string, input: RoleUpdate): Promise<Entity> {
    const [identity] = await this.db
      .update(dbt.role)
      .set({ ...input, updatedBy: this.auth.requireUser().id })
      .where(eq(dbt.role.id, id))
      .returning({ id: dbt.role.id });
    return identity;
  }

  async delete(id: string) {
    return await this.db
      .update(dbt.role)
      .set({
        deletedAt: new Date(),
        deletedBy: this.auth.requireUser().id,
      })
      .where(eq(dbt.role.id, id))
      .returning({ id: dbt.role.id });
  }

  grant = {
    set: async (role: Role, grant: Grant) => {
      if (grant.active === undefined) {
        await this.db
          .delete(dbt.grant)
          .where(
            and(eq(dbt.grant.rid, role.id), eq(dbt.grant.code, grant.code)),
          );
      } else {
        await this.db
          .insert(dbt.grant)
          .values({
            rid: role.id,
            code: grant.code,
            active: grant.active,
          })
          .onConflictDoUpdate({
            target: [dbt.grant.rid, dbt.grant.code],
            set: { active: grant.active },
          });
      }
      this.grantsCache.delete(role.code);
    },
    replace: async (role: Role, list: Grant[]) => {
      await this.db.transaction(async (tx) => {
        await tx.delete(dbt.grant).where(eq(dbt.grant.rid, role.id));
        if (list.length)
          await tx
            .insert(dbt.grant)
            .values(list.map((u) => ({ ...u, rid: role.id })));
      });
      this.grantsCache.delete(role.code);
    },
    /**
     * 获取缓存的角色权限
     */
    list: (code: string): Promise<ReadonlyMap<string, boolean>> => {
      let grants = this.grantsCache.get(code);
      if (!grants) {
        grants = (async () => {
          try {
            const role = await this.db.query.role.findFirst({
              where: { code },
              columns: { id: true },
              with: {
                grants: { columns: cGrant },
              },
            });
            return new Map<string, boolean>(
              role?.grants.map((u) => [u.code, u.active]),
            );
          } catch (error) {
            this.grantsCache.delete(code);
            throw error;
          }
        })();
        this.grantsCache.set(code, grants);
      }
      return grants;
    },
  };
}
