import { grant, role } from '@/identities/api/schemas.js';
import { UserRef } from '@/identities/users/api/index.js';

export const cRole = { desc: false } as const;
export const cGrant = { rid: false } as const;
export type Grant = Omit<typeof grant.$inferInsert, keyof typeof cGrant>;
export type RoleCode = { code: string };
export type RoleRef = typeof role.$inferSelect;
export type Role = RoleRef & {
  grants?: Grant[];
  users?: UserRef[];
};
export type RoleCreate = typeof role.$inferInsert;
export type RoleUpdate = Partial<Omit<RoleCreate, 'id'>>;
