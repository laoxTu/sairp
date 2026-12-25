import z from 'zod';

import { Entity, pagedRequestSchema } from '@/generals/dtos.js';
import { EntryChanges } from '@/spaces/dto.js';

export const presetRequestSchema = pagedRequestSchema.extend({
  filter: z.string().trim().optional(),
  tags: z.string().trim().array(),
  createdBy: z.string().trim().optional(),
});

export type PresetRequestDto = z.infer<typeof presetRequestSchema>;

export interface PresetDtoBase {
  code: string;
  tags: string[];
}

export interface PresetListDto extends PresetDtoBase, Entity {}

export interface PresetDto extends PresetDtoBase, Entity {}

export const presetUpdateSchema = z.object({
  code: z.string().min(3).max(32).optional(),
  tags: z.array(z.string().min(3).max(128)).optional(),
});

export type PresetUpdateDto = z.infer<typeof presetUpdateSchema> & {
  changes?: EntryChanges;
};

export const presetCreateSchema = z.object({
  code: z.string().min(3).max(32).nonempty(),
  tags: z.array(z.string().min(3).max(128).nonempty()),
});

export type PresetCreateDto = z.infer<typeof presetCreateSchema> & {
  desc: unknown;
};

export interface PresetCatalogDto extends PresetDto {
  // path, type
  paths: [string, string][];
}

export const presetItemRequestSchema = z.object({
  path: z.string().trim(),
});

export type PresetItemRequestDto = z.infer<typeof presetItemRequestSchema>;

export interface PresetItemDto {
  type: string;
  desc: any;
  data: any;
}

export const presetItemListRequestSchema = z.object({
  type: z.string().trim().optional(),
});

export type PresetItemListRequestDto = z.infer<
  typeof presetItemListRequestSchema
>;
