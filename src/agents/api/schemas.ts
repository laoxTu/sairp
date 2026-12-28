import { isNull, sql } from 'drizzle-orm';
import {
  foreignKey,
  index,
  integer,
  jsonb,
  pgTable,
  primaryKey,
  text,
  uniqueIndex,
  uuid,
} from 'drizzle-orm/pg-core';

import { sCreate, sDelete, sUpdate } from '@/identities/api/constants.js';
import { sEntry } from '@/spaces/api/constants.js';

export const model = pgTable(
  'model',
  {
    id: uuid()
      .primaryKey()
      .default(sql`uuidv7()`),
    name: text().notNull(),
    provider: text(),
    secret: text(),
    config: jsonb().notNull().default({}),
    ...sCreate,
    ...sUpdate,
    ...sDelete,
  },
  (t) => [
    // 用户索引
    index('idx_model_create_by').on(t.createdBy),
  ],
);

// 编辑中的预设，不保留历史信息
export const preset = pgTable(
  'preset',
  {
    // 主键
    id: uuid()
      .primaryKey()
      .default(sql`uuidv7()`),
    // 逻辑主键，编码，用于确认预设的唯一性
    code: text().notNull(),
    // 标签，用于筛选
    tags: text().array().notNull().default([]),
    // 描述信息
    desc: jsonb().notNull(),
    ...sCreate,
    ...sUpdate,
    ...sDelete,
  },
  (t) => [
    // 去除delete的唯一索引
    uniqueIndex('idx_preset').on(t.code).where(isNull(t.deletedAt)),
    // 用户索引
    index('idx_preset_create_by').on(t.createdBy),
  ],
);

// 编辑中的预设项
export const presetItem = pgTable(
  'preset_item',
  {
    pid: uuid().notNull(),
    ...sEntry,
  },
  (t) => [
    primaryKey({ name: 'pk_preset_item', columns: [t.pid, t.path] }),
    foreignKey({
      name: 'fk_preset_item',
      columns: [t.pid],
      foreignColumns: [preset.id],
    }).onDelete('cascade'),
  ],
);

// 编辑中的预设，不保留历史信息
export const publish = pgTable(
  'publish',
  {
    // 主键
    id: uuid()
      .primaryKey()
      .default(sql`uuidv7()`),
    // 编码，用于确认预设的唯一性
    pid: uuid().notNull(),
    // 版本，每发布一次是一个版本
    ver: integer().notNull().default(0),
    ...sCreate,
    ...sDelete,
  },
  (t) => [
    // 逻辑主键
    uniqueIndex('idx_publish').on(t.pid, t.ver),
  ],
);

// 编辑中的预设项
export const publishItem = pgTable(
  'publish_item',
  {
    pid: uuid().notNull(),
    ...sEntry,
  },
  (t) => [
    primaryKey({ name: 'pk_publish_item', columns: [t.pid, t.path] }),
    foreignKey({
      name: 'fk_publish_item',
      columns: [t.pid],
      foreignColumns: [publish.id],
    }).onDelete('cascade'),
  ],
);

// 依赖项
export const presetRef = pgTable(
  'preset_ref',
  {
    // source
    sid: uuid().notNull(),
    // target
    tid: uuid().notNull(),
  },
  (t) => [
    primaryKey({
      name: 'pk_preset_ref',
      columns: [t.sid, t.tid],
    }),

    foreignKey({
      name: 'fk_preset_ref_source',
      columns: [t.sid],
      foreignColumns: [preset.id],
    }).onDelete('cascade'),

    foreignKey({
      name: 'fk_preset_ref_target',
      columns: [t.tid],
      foreignColumns: [publish.id],
    }).onDelete('restrict'),
  ],
);

// 依赖项
export const publishRef = pgTable(
  'publish_ref',
  {
    // source
    sid: uuid().notNull(),
    // target
    tid: uuid().notNull(),
  },
  (t) => [
    primaryKey({
      name: 'pk_publish_ref',
      columns: [t.sid, t.tid],
    }),

    foreignKey({
      name: 'fk_publish_ref_source',
      columns: [t.sid],
      foreignColumns: [publish.id],
    }).onDelete('cascade'),

    foreignKey({
      name: 'fk_publish_ref_target',
      columns: [t.tid],
      foreignColumns: [publish.id],
    }).onDelete('restrict'),
  ],
);
