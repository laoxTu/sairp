import { user } from '@/identities/api/schemas.js';
import type { RoleCode, RoleRef } from '@/identities/roles/api/models.js';

export const cUser = { hash: false, stamp: false } as const;
export type UserRef = Omit<typeof user.$inferSelect, keyof typeof cUser>;
export type UserToken = UserRef & {
  roles?: RoleCode[];
  isAdmin?: boolean;
};
export type User = UserRef & {
  roles?: RoleRef[];
};
export type UserCreate = typeof user.$inferInsert;
export type UserUpdate = Partial<Omit<UserCreate, 'id'>>;
