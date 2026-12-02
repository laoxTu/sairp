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
  RoleCreateDto,
  RoleDto,
  RoleListDto,
  RoleRequestDto,
  RoleUpdateDto,
} from '../index.ts';
import {
  roleCreateSchema,
  roleRequestSchema,
  roleUpdateSchema,
} from '../index.ts';

import { RolesService } from './service.ts';

@Controller('role')
export class RoleController {
  constructor(private readonly roles: RolesService) {}

  @Get('list')
  @Granted()
  list(
    @Query({ schema: roleRequestSchema }) body: RoleRequestDto,
  ): Promise<PagedResult<RoleListDto>> {
    return this.roles.list(body, body.filter);
  }

  @Get(':id')
  @Granted()
  get(@Param('id') id: string): Promise<RoleDto> {
    return this.roles.get(id);
  }

  @Post('create')
  @Granted()
  create(
    @Body({ schema: roleCreateSchema }) body: RoleCreateDto,
  ): Promise<void> {
    return this.roles.create(body);
  }

  @Put('update/:id')
  @Granted()
  update(
    @Param('id') id: string,
    @Body({ schema: roleUpdateSchema }) body: RoleUpdateDto,
  ): Promise<void> {
    return this.roles.update(id, body);
  }

  @Delete('delete/:id')
  @Granted()
  delete(@Param('id') id: string): Promise<void> {
    return this.roles.delete(id);
  }
}
