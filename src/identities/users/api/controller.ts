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

import { Granted } from '@/identities/api/policy.js';
import type {
  PagedResult,
  UserCreateDto,
  UserDto,
  UserListDto,
  UserRequestDto,
  UserUpdateDto,
} from '@g/dtos.js';
import {
  userCreateSchema,
  userRequestSchema,
  userUpdateSchema,
} from '@g/dtos.js';

import { UsersService } from './service.js';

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
