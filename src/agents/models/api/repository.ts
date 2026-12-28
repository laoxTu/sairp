import { AuthenticationContext } from '@nestjs/authentication';
import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { and, asc, eq, isNull, SQL } from 'drizzle-orm';
import { LRUCache } from 'lru-cache';

import type { DrizzleDb } from '@/generals/api/db.js';
import { Drizzle } from '@/generals/api/db.js';
import { hasher } from '@/generals/api/utils.js';
import { SimpleChecker } from '@/identities/api/simple-checker.js';
import * as dbt from '@g/api/dbt.js';
import {
  Model,
  ModelCache,
  ModelCreate,
  ModelListView,
  ModelUpdate,
} from '@g/api/models.js';
import { Entity, PagedRequest, PagedResult } from '@g/dtos.js';

@Injectable()
export class ModelRepository {
  readonly hasher;
  readonly modelsCache = new LRUCache<string, Promise<Model | undefined>>({
    max: 1000,
  });
  constructor(
    @Inject(Drizzle)
    private readonly db: DrizzleDb,
    private readonly auth: AuthenticationContext,
    private readonly checker: SimpleChecker,
  ) {
    const modelKeys = process.env.MODEL_KEYS;
    const modelSalt = process.env.MODEL_SALT;
    if (!modelKeys || !modelSalt) {
      throw new NotFoundException('MODEL_KEYS or MODEL_SALT is not defined.');
    }

    this.hasher = hasher.create(hasher.generateKey(modelKeys, modelSalt));
  }

  /**
   * 缓存优先对象
   */
  cached(id: string): Promise<ModelCache | undefined> {
    let model = this.modelsCache.get(id);
    if (!model) {
      model = (async () => {
        try {
          return await this.get(id);
        } catch (error) {
          this.modelsCache.delete(id);
          throw error;
        }
      })();
      this.modelsCache.set(id, model);
    }
    return model;
  }

  async list(
    pager: PagedRequest,
    condition?: SQL<unknown>,
  ): Promise<PagedResult<ModelListView>> {
    condition = and(
      condition,
      eq(dbt.model.createdBy, this.auth.user?.id ?? ''),
      isNull(dbt.model.deletedAt),
    );
    const { id, name, provider, createdAt, createdBy, updatedAt, updatedBy } =
      dbt.model;
    const [total, items] = await Promise.all([
      this.db.$count(dbt.model, condition),
      this.db
        .select({
          id,
          name,
          provider,
          createdAt,
          createdBy,
          updatedAt,
          updatedBy,
        })
        .from(dbt.model)
        .where(condition)
        .limit(pager.count)
        .offset(pager.skip)
        .orderBy(asc(dbt.model.name)),
    ]);
    return {
      items,
      total,
    };
  }

  async get(id: string, withDetails: boolean = true) {
    return await this.db.query.model.findFirst({
      where: { id, deletedAt: { isNull: true } },
      columns: withDetails
        ? undefined
        : {
            config: false,
            option: false,
            secret: false,
          },
    });
  }

  async create(input: ModelCreate): Promise<Model> {
    const [model] = await this.db
      .insert(dbt.model)
      .values({ ...input, createdBy: this.auth.user?.id })
      .returning();
    return model;
  }

  async update(id: string, input: ModelUpdate): Promise<Entity> {
    if (input.secret) {
      input.secret = this.hasher.encrypt(input.secret);
    }
    const [identity] = await this.db
      .update(dbt.model)
      .set({ ...input, updatedBy: this.auth.user?.id })
      .where(
        and(
          eq(dbt.model.id, id),
          this.checker.isUserOrAdminSql((id) => eq(dbt.model.createdBy, id)),
        ),
      )
      .returning({ id: dbt.model.id });
    this.modelsCache.delete(id);
    return identity;
  }

  async delete(id: string): Promise<Entity> {
    const [identity] = await this.db
      .update(dbt.model)
      .set({
        deletedAt: new Date(),
        deletedBy: this.auth.user?.id,
      })
      .where(
        and(
          eq(dbt.model.id, id),
          this.checker.isUserOrAdminSql((id) => eq(dbt.model.createdBy, id)),
        ),
      )
      .returning({ id: dbt.model.id });
    this.modelsCache.delete(id);
    return identity;
  }
}
