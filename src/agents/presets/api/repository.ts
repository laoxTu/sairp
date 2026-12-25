import { AuthenticationContext } from '@nestjs/authentication';
import { Inject, Injectable } from '@nestjs/common';
import { and, asc, eq, isNull, sql, SQL } from 'drizzle-orm';

import type { DrizzleDb } from '@/generals/api/db.js';
import { Drizzle } from '@/generals/api/db.js';
import { SimpleChecker } from '@/identities/api/simple-checker.js';
import { EntryChanges } from '@/spaces/dto.js';
import * as dbt from '@g/api/dbt.js';
import {
  Preset,
  PresetCreate,
  PresetItem,
  PresetUpdate,
} from '@g/api/models.js';
import { Entity, PagedRequest, PagedResult } from '@g/dtos.js';

@Injectable()
export class PresetRepository {
  constructor(
    @Inject(Drizzle)
    private readonly db: DrizzleDb,
    private readonly auth: AuthenticationContext,
    private readonly checker: SimpleChecker,
  ) {}

  async list(
    pager: PagedRequest,
    condition?: SQL<unknown>,
  ): Promise<PagedResult<Preset>> {
    condition = and(condition, isNull(dbt.preset.deletedAt));
    const [total, items] = await Promise.all([
      this.db.$count(dbt.preset, condition),
      this.db
        .select()
        .from(dbt.preset)
        .where(condition)
        .limit(pager.count)
        .offset(pager.skip)
        .orderBy(asc(dbt.preset.code)),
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
  ): Promise<Preset | undefined> {
    return await this.db.query.preset.findFirst({
      where: { id, deletedAt: { isNull: true } },
      with: withDetails
        ? {
            items: true,
            refs: true,
          }
        : undefined,
    });
  }

  async create(input: PresetCreate): Promise<Preset> {
    const [preset] = await this.db
      .insert(dbt.preset)
      .values({ ...input, createdBy: this.auth.user?.id })
      .returning();
    return preset;
  }

  async update(id: string, input: PresetUpdate): Promise<Entity> {
    const [identity] = await this.db
      .update(dbt.preset)
      .set({ ...input, updatedBy: this.auth.user?.id })
      .where(
        and(
          eq(dbt.preset.id, id),
          this.checker.isUserOrAdminSql((id) => eq(dbt.preset.createdBy, id)),
        ),
      )
      .returning({ id: dbt.preset.id });
    return identity;
  }

  async delete(id: string): Promise<Entity> {
    const [identity] = await this.db
      .update(dbt.preset)
      .set({
        deletedAt: new Date(),
        deletedBy: this.auth.user?.id,
      })
      .where(
        and(
          eq(dbt.preset.id, id),
          this.checker.isUserOrAdminSql((id) => eq(dbt.preset.createdBy, id)),
        ),
      )
      .returning({ id: dbt.preset.id });
    return identity;
  }

  readonly items = {
    paths: async (id: string): Promise<[string, string][]> => {
      const result = await this.db.query.presetItem.findMany({
        where: { pid: id },
        columns: { path: true, type: true },
      });
      return result.map((u) => [u.path, u.type]);
    },
    get: async (id: string, path: string): Promise<PresetItem | undefined> => {
      return await this.db.query.presetItem.findFirst({
        where: { pid: id, path: path },
      });
    },
    list: async (id: string, type?: string): Promise<PresetItem[]> => {
      return await this.db.query.presetItem.findMany({
        where: { pid: id, type: type },
      });
    },
  };

  /**
   * 更新子项
   */
  async change(id: string, changes: EntryChanges) {
    if (!changes.length) return;

    const values = sql.join(
      changes.map(
        ({ path, content }) => sql`(
    ${path},
    ${content ? content.type : null},
    ${content ? JSON.stringify(content.desc) : null}::jsonb,
    ${content ? JSON.stringify(content.data) : null}::jsonb,
    ${content === null}::boolean
  )`,
      ),
      sql`, `,
    );
    await this.db.execute(sql`
    MERGE INTO ${dbt.presetItem} AS target
    USING (
      VALUES ${values}
    ) AS source(path, type, "desc", data, deleted)
    ON target.pid = ${id} AND target.path = source.path

    WHEN MATCHED AND source.deleted THEN
      DELETE

    WHEN MATCHED THEN
      UPDATE SET
        "desc" = source."desc",
        data = source.data

    WHEN NOT MATCHED AND NOT source.deleted THEN
      INSERT (pid, path, type, "desc", data)
      VALUES (${id}, source.path, source.type, source."desc", source.data)
  `);
  }
}
