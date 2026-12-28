import z from 'zod';

import { Entity, pagedRequestSchema } from '@/generals/dtos.js';

import { UserListDto } from '../users/dto.js';

export const roleRequestSchema = pagedRequestSchema.extend({
  filter: z.string().trim().optional(),
});

export type RoleRequestDto = z.infer<typeof roleRequestSchema>;

export type RoleDtoBase = {
  code: string;
  name: string;
};

export interface GrantDto {
  code: string;
  active?: boolean;
}

export interface RoleListDto extends RoleDtoBase, Entity {}

export interface RoleDto extends RoleDtoBase, Entity {
  users?: UserListDto[];
  grants?: GrantDto[];
}

export const roleUpdateSchema = z.object({
  code: z.string().min(3).max(32).nonempty(),
  name: z.string().min(3).max(128).nonempty(),
});

export type RoleUpdateDto = z.infer<typeof roleUpdateSchema> & {
  grants?: GrantDto[];
};

export const roleCreateSchema = z.object({
  code: z.string().min(3).max(32).nonempty(),
  name: z.string().min(3).max(128).nonempty(),
});

export type RoleCreateDto = z.infer<typeof roleCreateSchema> & {
  desc: unknown;
};
