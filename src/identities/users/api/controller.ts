import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  Query,
} from '@nestjs/common';

import { PagedResult } from '@/generals/dto.js';
import { Grant as Granted } from '@/identities/api/index.js';

import type {
  UserCreateDto,
  UserDto,
  UserListDto,
  UserRequestDto,
  UserUpdateDto,
} from '../index.ts';
import {
  userCreateSchema,
  userRequestSchema,
  userUpdateSchema,
} from '../index.ts';

import { UsersService } from './service.ts';

@Controller('user')
export class UserController {
  constructor(private readonly users: UsersService) {}

  @Get('list')
  @Granted()
  list(
    @Query({ schema: userRequestSchema }) body: UserRequestDto,
  ): Promise<PagedResult<UserListDto>> {
    return this.users.list(body, body.filter);
  }

  @Get(':id')
  @Granted()
  get(@Param('id') id: string): Promise<UserDto> {
    return this.users.get(id);
  }

  @Post('create')
  @Granted()
  create(
    @Body({ schema: userCreateSchema }) body: UserCreateDto,
  ): Promise<void> {
    return this.users.create(body);
  }

  @Put('update/:id')
  @Granted()
  update(
    @Param('id') id: string,
    @Body({ schema: userUpdateSchema }) body: UserUpdateDto,
  ): Promise<void> {
    return this.users.update(id, body);
  }

  @Delete('delete/:id')
  @Granted()
  delete(@Param('id') id: string): Promise<void> {
    return this.users.delete(id);
  }
}
