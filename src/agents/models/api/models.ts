import { model } from '@/agents/api/schemas.js';
import { deletion } from '@/identities/api/constants.js';

export type ModelRef = typeof model.$inferSelect;
export type ModelListView = Omit<ModelRef, 'config' | 'secret' | deletion>;
export type Model = ModelRef & {};
export type ModelCache = Model & {
  client?: any;
};
export type ModelCreate = typeof model.$inferInsert;
export type ModelUpdate = Partial<Omit<ModelCreate, 'id'>>;
