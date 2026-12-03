import { Inject, Injectable } from '@nestjs/common';
import { asc, eq, SQL } from 'drizzle-orm';

import type { DrizzleDb } from '@/generals/api/db.js';
import { Drizzle } from '@/generals/api/db.js';
import * as dbt from '@g/api/dbt.js';
import { Preset, PresetCreate, PresetUpdate } from '@g/api/models.js';
import { Entity, PagedRequest, PagedResult } from '@g/dtos.js';

@Injectable()
export class PresetsRepository {
  constructor(
    @Inject(Drizzle)
    private readonly db: DrizzleDb,
  ) {}

  async list(
    pager: PagedRequest,
    condition?: SQL<unknown>,
  ): Promise<PagedResult<Preset>> {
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
    const preset = await this.db.query.preset.findFirst({
      where: { id },
      with: withDetails
        ? {
            items: true,
            refs: true,
          }
        : undefined,
    });
    return preset;
  }

  async create(input: PresetCreate) {
    const [preset] = await this.db.insert(dbt.preset).values(input).returning();
    return preset;
  }

  async update(id: string, input: PresetUpdate): Promise<Entity> {
    const [identity] = await this.db
      .update(dbt.preset)
      .set(input)
      .where(eq(dbt.preset.id, id))
      .returning({ id: dbt.preset.id });
    return identity;
  }

  async delete(id: string) {
    return await this.db
      .delete(dbt.preset)
      .where(eq(dbt.preset.id, id))
      .returning({ id: dbt.preset.id });
  }
}
