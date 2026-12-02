import z from 'zod';

import { Entity, pagedRequestSchema } from '@/generals/index.js';

import { UserListDto } from '../users/index.ts';

export const roleRequestSchema = pagedRequestSchema.extend({
  filter: z.string().trim().optional(),
});

export type RoleRequestDto = z.infer<typeof roleRequestSchema>;

export const roleSchema = z.object({
  code: z.string().min(3).max(32).nonempty(),
  name: z.string().min(3).max(128).nonempty(),
});

export type RoleDtoBase = z.infer<typeof roleSchema>;

export interface GrantDto {
  code: string;
  active?: boolean;
}

export interface RoleListDto extends RoleDtoBase, Entity {}

export interface RoleDto extends RoleDtoBase, Entity {
  users?: UserListDto[];
  grants?: GrantDto[];
}

export const roleUpdateSchema = roleSchema.extend({});

export type RoleUpdateDto = z.infer<typeof roleUpdateSchema> & {
  grants?: GrantDto[];
};

export const roleCreateSchema = roleSchema.extend({});

export type RoleCreateDto = z.infer<typeof roleCreateSchema> & {
  desc: unknown;
};
