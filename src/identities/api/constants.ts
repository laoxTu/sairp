import { uuid } from 'drizzle-orm/pg-core';

import { at } from '@/generals/api/db.js';

export const sCreate = {
  createdAt: at('created_at').notNull().defaultNow(),
  createdBy: uuid('created_by'), // 可选：记录操作人
};
export const sUpdate = {
  updatedAt: at('updated_at')
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
  updatedBy: uuid('updated_by'), // 可选：记录操作人
};
export const sDelete = {
  deletedAt: at('deleted_at'), // 可空，NULL = 未删除
  deletedBy: uuid('deleted_by'), // 可选：记录操作人
};

export type deletion = 'deletedAt' | 'deletedBy';
