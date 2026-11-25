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
  GrantDto,
  RoleCreateDto,
  RoleDto,
  RoleListDto,
  RoleRequestDto,
  RoleUpdateDto,
} from '../index.ts';
import { roleRequestSchema } from '../index.ts';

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
  create(@Body() body: RoleCreateDto): Promise<void> {
    return this.roles.create(body);
  }

  @Put('update/:id')
  @Granted()
  update(@Param('id') id: string, @Body() body: RoleUpdateDto): Promise<void> {
    return this.roles.update(id, body);
  }

  @Delete('delete/:id')
  @Granted()
  delete(@Param('id') id: string): Promise<void> {
    return this.roles.delete(id);
  }

  @Put('grant-list/:id')
  @Granted()
  grantList(@Param('id') id: string, @Body() body: GrantDto[]): Promise<void> {
    return this.roles.grantList(id, body);
  }
}
