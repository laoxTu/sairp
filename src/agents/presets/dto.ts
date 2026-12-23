import z from 'zod';

import { Entity, pagedRequestSchema } from '@/generals/dtos.js';
import { EntryChanges } from '@/spaces/dto.js';

export const presetRequestSchema = pagedRequestSchema.extend({
  filter: z.string().trim().optional(),
  createdBy: z.string().trim().optional(),
});

export type PresetRequestDto = z.infer<typeof presetRequestSchema>;

export const presetSchema = z.object({
  code: z.string().min(3).max(32).nonempty(),
  tags: z.array(z.string().min(3).max(128).nonempty()),
});

export type PresetDtoBase = z.infer<typeof presetSchema>;

export interface PresetListDto extends PresetDtoBase, Entity {}

export interface PresetDto extends PresetDtoBase, Entity {}

export const presetUpdateSchema = presetSchema.extend({
  code: z.string().min(3).max(32).optional(),
  tags: z.array(z.string().min(3).max(128)).optional(),
});

export type PresetUpdateDto = z.infer<typeof presetUpdateSchema> & {
  changes: EntryChanges;
};

export const presetCreateSchema = presetSchema.extend({});

export type PresetCreateDto = z.infer<typeof presetCreateSchema> & {
  desc: unknown;
};

export type PresetCatalogDto = z.infer<typeof presetSchema> & {
  // path, type
  paths: [string, string][];
};

export const presetItemRequestSchema = z.object({
  path: z.string().trim(),
});

export type PresetItemRequestDto = z.infer<typeof presetItemRequestSchema>;

export interface PresetItemDto {
  type: string;
  desc: any;
  data: any;
}
