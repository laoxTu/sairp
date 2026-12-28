import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  Query,
  Res,
} from '@nestjs/common';
import type { Response } from 'express';

import { sse } from '@/generals/api/utils.js';
import { Granted } from '@/identities/api/policy.js';
import type {
  AssistantRequestDto,
  Entity,
  ModelCreateDto,
  ModelDto,
  ModelListDto,
  ModelRequestDto,
  ModelUpdateDto,
  PagedResult,
} from '@g/dtos.js';
import {
  assistantRequestDto,
  modelCreateSchema,
  modelRequestSchema,
  modelUpdateSchema,
} from '@g/dtos.js';

import { ModelService } from './service.js';

@Controller('model')
export class ModelController {
  constructor(private readonly models: ModelService) {}

  @Get('list')
  @Granted()
  list(
    @Query({ schema: modelRequestSchema }) body: ModelRequestDto,
  ): Promise<PagedResult<ModelListDto>> {
    return this.models.list(body);
  }

  @Get(':id')
  @Granted()
  get(@Param('id') id: string): Promise<ModelDto> {
    return this.models.get(id);
  }

  @Post('create')
  @Granted()
  create(
    @Body({ schema: modelCreateSchema }) body: ModelCreateDto,
  ): Promise<ModelDto> {
    return this.models.create(body);
  }

  @Put('update/:id')
  @Granted()
  update(
    @Param('id') id: string,
    @Body({ schema: modelUpdateSchema }) body: ModelUpdateDto,
  ): Promise<Entity> {
    return this.models.update(id, body);
  }

  @Delete('delete/:id')
  @Granted()
  delete(@Param('id') id: string): Promise<Entity> {
    return this.models.delete(id);
  }

  @Post('assistant')
  @Granted()
  async assistant(
    @Body({ schema: assistantRequestDto }) body: AssistantRequestDto,
    @Res() res: Response,
  ): Promise<any> {
    const controller = new AbortController();
    const onClose = () => {
      if (!res.writableFinished) {
        controller.abort();
      }
    };
    res.once('close', onClose);
    try {
      const result = await this.models.assistant(body, controller.signal);
      if (controller.signal.aborted) return;
      if (result.stream) {
        await sse.pack(res, result.content, controller.signal);
      } else {
        res.json(result.content);
      }
    } finally {
      res.off('close', onClose);
    }
  }
}
