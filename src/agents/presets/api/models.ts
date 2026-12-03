import { preset, presetItem } from '@/agents/api/schemas.js';

export type PresetItem = typeof presetItem.$inferInsert;
export type PresetRef = typeof preset.$inferSelect;
export type Preset = PresetRef & {
  items?: PresetItem[];
};
export type PresetCreate = typeof preset.$inferInsert;
export type PresetUpdate = Partial<Omit<PresetCreate, 'id'>>;
