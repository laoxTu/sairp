import { user } from '@/identities/api/schemas.js';
import { RoleCode, RoleRef } from '@/identities/roles/api/index.js';

export const cUser = { hash: false, stamp: false } as const;
export type UserRef = Omit<typeof user.$inferSelect, keyof typeof cUser>;
export type UserToken = UserRef & {
  roles?: RoleCode[];
};
export type User = UserRef & {
  roles?: RoleRef[];
};
export type UserCreate = typeof user.$inferInsert;
export type UserUpdate = Partial<Omit<UserCreate, 'id'>>;
