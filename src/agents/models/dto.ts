import z from 'zod';

import { Entity, pagedRequestSchema } from '@/generals/dtos.js';

export const modelRequestSchema = pagedRequestSchema.extend({
  filter: z.string().trim().optional(),
  createdBy: z.string().trim().optional(),
});

export type ModelRequestDto = z.infer<typeof modelRequestSchema>;

export interface ModelDtoBase {
  name: string;
  provider: string | null;
}

export type ModelListDto = ModelDtoBase & Entity;

export interface ModelDto extends ModelDtoBase, Entity {
  config: any;
}

export const modelUpdateSchema = z.object({
  name: z.string().min(3).max(32),
  provider: z.string(),
  secret: z.string().optional(),
  config: z.record(z.string(), z.any()),
});

export type ModelUpdateDto = z.infer<typeof modelUpdateSchema> & {};

export const modelCreateSchema = z.object({
  name: z.string().min(3).max(32),
  provider: z.string(),
  secret: z.string(),
  config: z.record(z.string(), z.any()),
});

export type ModelCreateDto = z.infer<typeof modelCreateSchema> & {};

export const assistantRequestDto = z.object({
  modelId: z.uuid(),
  request: z.record(z.string(), z.any()),
});
export type AssistantRequestDto = z.infer<typeof assistantRequestDto>;

export const meta = {
  assistant: {
    name: 'assistant',
  },
} as const;
