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
  PresetCatalogDto,
  PresetCreateDto,
  PresetDto,
  PresetItemDto,
  PresetItemRequestDto,
  PresetListDto,
  PresetRequestDto,
  PresetUpdateDto,
} from '@g/dtos.js';
import {
  presetCreateSchema,
  presetItemRequestSchema,
  presetRequestSchema,
  presetUpdateSchema,
} from '@g/dtos.js';

import { PresetService } from './service.js';

@Controller('preset')
export class PresetController {
  constructor(private readonly presets: PresetService) {}

  @Get('list')
  @Granted()
  list(
    @Query({ schema: presetRequestSchema }) body: PresetRequestDto,
  ): Promise<PagedResult<PresetListDto>> {
    return this.presets.list(body, body.filter);
  }

  @Get(':id')
  @Granted()
  get(@Param('id') id: string): Promise<PresetDto> {
    return this.presets.get(id);
  }

  @Post('create')
  @Granted()
  create(
    @Body({ schema: presetCreateSchema }) body: PresetCreateDto,
  ): Promise<void> {
    return this.presets.create(body);
  }

  @Put('update/:id')
  @Granted()
  update(
    @Param('id') id: string,
    @Body({ schema: presetUpdateSchema }) body: PresetUpdateDto,
  ): Promise<void> {
    return this.presets.update(id, body);
  }

  @Delete('delete/:id')
  @Granted()
  delete(@Param('id') id: string): Promise<void> {
    return this.presets.delete(id);
  }

  @Get('catalog/:id')
  @Granted()
  catalog(@Param('id') id: string): Promise<PresetCatalogDto> {
    return this.presets.catalog(id);
  }

  @Get('item/:id')
  @Granted()
  getItem(
    @Param('id') id: string,
    @Query({ schema: presetItemRequestSchema }) body: PresetItemRequestDto,
  ): Promise<PresetItemDto> {
    return this.presets.items.get(id, body.path);
  }
}
