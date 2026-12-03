import * as dbt from '@/identities/api/schemas.js';

import { UserToken } from './models.js';

// 用于格式化邮箱
export function normalizeEmail(text: string) {
  return text.trim().normalize('NFC').toLowerCase();
}

export function toUser(input: typeof dbt.user.$inferSelect): UserToken {
  const { hash, stamp, ...user } = input;
  return user;
}
