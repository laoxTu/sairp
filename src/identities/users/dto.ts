import z from 'zod';

import { Entity, pagedRequestSchema } from '@/generals/dtos.js';

import { RoleListDto } from '../roles/dto.js';

export const userRequestSchema = pagedRequestSchema.extend({
  filter: z.string().trim().optional(),
});

export type UserRequestDto = z.infer<typeof userRequestSchema>;

export type UserDtoBase = {
  email: string;
  name: string | null;
  avatar: string | null;
  verified: boolean;
  lock: boolean;
};

export interface UserListDto extends UserDtoBase, Entity {}
export interface UserDto extends UserDtoBase, Entity {
  roles?: RoleListDto[];
}

export interface UserTokenDto extends UserDtoBase, Entity {
  grantedList: string[];
}

export const userUpdateSchema = z.object({
  email: z.string().min(3).max(32).nonempty(),
  name: z.string().min(3).max(128).nullish(),
  password: z.string().min(6).max(128).optional(),
  verified: z.boolean(),
  lock: z.boolean(),
});

export type UserUpdateDto = z.infer<typeof userUpdateSchema> & {
  roles?: string[];
};

export const userCreateSchema = z.object({
  email: z.string().min(3).max(32).nonempty(),
  name: z.string().min(3).max(128).optional(),
  password: z.string().min(6).max(128),
  verified: z.boolean(),
  lock: z.boolean(),
});

export type UserCreateDto = z.infer<typeof userCreateSchema> & {
  desc: unknown;
};
