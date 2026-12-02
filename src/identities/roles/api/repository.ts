import { Inject, Injectable } from '@nestjs/common';
import { and, asc, eq, SQL } from 'drizzle-orm';

import type { DrizzleDb } from '@/generals/database/api/index.js';
import { Drizzle } from '@/generals/database/api/index.js';
import { Entity, PagedRequest, PagedResult } from '@/generals/index.js';
import * as dbt from '@/generated/api/dbt.js';
import { cUser } from '@/identities/users/api/index.js';

import { cGrant, Grant, Role, RoleCreate, RoleUpdate } from './models.js';

@Injectable()
export class RolesRepository {
  private readonly grantsCache = new Map<
    string,
    Promise<ReadonlyMap<string, boolean>>
  >();
  constructor(
    @Inject(Drizzle)
    private readonly db: DrizzleDb,
  ) {}

  async list(
    pager: PagedRequest,
    condition?: SQL<unknown>,
  ): Promise<PagedResult<Role>> {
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
    const role = await this.db.query.role.findFirst({
      where: { id },
      with: withDetails
        ? {
            users: { columns: cUser },
            grants: { columns: cGrant },
          }
        : undefined,
    });
    return role;
  }

  async create(input: RoleCreate) {
    const [role] = await this.db.insert(dbt.role).values(input).returning();
    return role;
  }

  async update(id: string, input: RoleUpdate): Promise<Entity> {
    const [identity] = await this.db
      .update(dbt.role)
      .set(input)
      .where(eq(dbt.role.id, id))
      .returning({ id: dbt.role.id });
    return identity;
  }

  async delete(id: string) {
    return await this.db
      .delete(dbt.role)
      .where(eq(dbt.role.id, id))
      .returning({ id: dbt.role.id });
  }

  async existsByCode(code: string) {
    return (await this.db.$count(dbt.role, eq(dbt.role.code, code))) > 0;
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
