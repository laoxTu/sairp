import { isNull, sql } from 'drizzle-orm';
import {
  boolean,
  foreignKey,
  index,
  jsonb,
  pgTable,
  primaryKey,
  text,
  uniqueIndex,
  uuid,
} from 'drizzle-orm/pg-core';

import { at } from '@/generals/database/api/constants.js';

import { sCreate, sDelete, sUpdate } from './constants.js';

// 编辑中的预设，不保留历史信息
export const user = pgTable(
  'user',
  {
    // 主键
    id: uuid()
      .primaryKey()
      .default(sql`uuidv7()`),
    // 邮箱，作为主键
    email: text().notNull(),
    verified: boolean().notNull().default(false),
    // 用户显示名称，若没有起名，则使用邮箱
    name: text(),
    avatar: text(),
    // 用户密码
    hash: text(),
    // 描述信息，电话号码，身份等
    desc: jsonb().notNull().default({}),
    lock: boolean().notNull().default(false),
    // 验证标记，用于校验jwt token是否失效，目前未使用
    stamp: text(),
    ...sCreate,
    ...sUpdate,
    ...sDelete,
  },
  (t) => [
    // 去除delete的唯一索引
    uniqueIndex('idx_user_email').on(t.email).where(isNull(t.deletedAt)),
  ],
);

// 角色
export const role = pgTable(
  'role',
  {
    // 主键
    id: uuid()
      .primaryKey()
      .default(sql`uuidv7()`),
    // 编码，逻辑主键
    code: text().notNull(),
    // 角色显示名称
    name: text().notNull(),
    // 描述信息
    desc: jsonb().notNull(),
    ...sCreate,
    ...sUpdate,
    ...sDelete,
  },
  (t) => [
    // 去除delete的唯一索引
    uniqueIndex('idx_role').on(t.code).where(isNull(t.deletedAt)),
  ],
);

// 用户角色
export const userRole = pgTable(
  'user_role',
  {
    uid: uuid().notNull(),
    rid: uuid().notNull(),
  },
  (t) => [
    primaryKey({ name: 'pk_user_role', columns: [t.uid, t.rid] }),
    foreignKey({
      name: 'fk_role_user',
      columns: [t.uid],
      foreignColumns: [user.id],
    }).onDelete('cascade'),
    foreignKey({
      name: 'fk_user_role',
      columns: [t.rid],
      foreignColumns: [role.id],
    }).onDelete('cascade'),
  ],
);

// 一个简单的权限控制，没有多应用，所以只有赋权
export const grant = pgTable(
  'grant',
  {
    // 赋权代码，直接查
    code: text().notNull(),
    // 角色ID
    rid: uuid()
      .notNull()
      .references(() => role.id, {
        name: 'fk_permission_role',
        onDelete: 'cascade',
      }),
    // 权限关系，可能涉及小黑屋之类的，所以加个禁用
    active: boolean().notNull().default(true),
  },
  (t) => [primaryKey({ name: 'pk_permission', columns: [t.rid, t.code] })],
);

export const session = pgTable(
  'session',
  {
    id: text('id').primaryKey(),
    userId: text('user_id').notNull(),
    createdAt: at('created_at').notNull(),
    expiresAt: at('expires_at').notNull(),
    lastActiveAt: at('last_active_at').notNull(),
    mfa: text('mfa', { enum: ['pending', 'verified'] }),
    metadata: jsonb('metadata').$type<Record<string, unknown>>(),
  },
  (table) => [
    index('sessions_user_id_idx').on(table.userId),
    index('sessions_expires_at_idx').on(table.expiresAt),
  ],
);

export const refreshToken = pgTable(
  'refresh_token',
  {
    id: text('id').primaryKey(),
    familyId: text('family_id').notNull(),
    userId: text('user_id').notNull(),
    createdAt: at('created_at').notNull(),
    expiresAt: at('expires_at').notNull(),
    familyExpiresAt: at('family_expires_at').notNull(),
    usedAt: at('used_at'),
    // A family is revoked when any of its tokens is: that covers a successor saved after the revocation.
    revoked: boolean('revoked').notNull().default(false),
    claims: jsonb('claims').$type<Record<string, unknown>>(),
  },
  (table) => [
    index('refresh_tokens_family_id_idx').on(table.familyId),
    index('refresh_tokens_user_id_idx').on(table.userId),
    index('refresh_tokens_family_expires_at_idx').on(table.familyExpiresAt),
  ],
);
