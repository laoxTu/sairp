import z, { boolean } from 'zod';

import { Entity, pagedRequestSchema } from '@/generals/index.js';

import { RoleListDto } from '../roles/dto.ts';

export const userRequestSchema = pagedRequestSchema.extend({
  filter: z.string().trim().optional(),
});

export type UserRequestDto = z.infer<typeof userRequestSchema>;

export const userSchema = z.object({
  email: z.string().min(3).max(32).nonempty(),
  name: z.string().min(3).max(128).nullable(),
  avatar: z.string().min(3).max(128).nullable(),
  verified: boolean(),
});

export type UserDtoBase = z.infer<typeof userSchema>;

export interface UserListDto extends UserDtoBase, Entity {}
export interface UserDto extends UserDtoBase, Entity {
  roles?: RoleListDto[];
}

export interface UserTokenDto extends UserDtoBase {
  grantedList: string[];
}

export const userUpdateSchema = userSchema.extend({});

export type UserUpdateDto = z.infer<typeof userUpdateSchema> & {
  roles?: string[];
};

export const userCreateSchema = userSchema.extend({});

export type UserCreateDto = z.infer<typeof userCreateSchema> & {
  desc: unknown;
};
