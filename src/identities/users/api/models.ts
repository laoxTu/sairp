import { user } from '@/identities/api/schemas.js';

export type User = Omit<typeof user.$inferSelect, 'hash' | 'stamp'>;
export type UserCreate = typeof user.$inferInsert;
export type UserUpdate = Partial<Omit<UserCreate, 'id'>>;
