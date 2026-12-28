import { AuthenticationContext } from '@nestjs/authentication';
import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { and, eq, ilike } from 'drizzle-orm';

import { AssistantContributorRegistry } from '@/agents/models/api/assistant.js';
import { Model } from '@/agents/models/api/models.js';
import * as dbt from '@g/api/dbt.js';
import { ModelRepository } from '@g/api/repository.js';
import {
  AssistantRequestDto,
  ModelCreateDto,
  ModelRequestDto,
  ModelUpdateDto,
} from '@g/dtos.js';

@Injectable()
export class ModelService {
  constructor(
    private readonly models: ModelRepository,
    private readonly auth: AuthenticationContext,
    private readonly registry: AssistantContributorRegistry,
  ) {}

  async list({ filter, createdBy, ...pager }: ModelRequestDto) {
    const pattern = filter ? `%${filter}%` : null;
    return this.models.list(
      pager,
      and(
        pattern ? ilike(dbt.model.name, pattern) : undefined,
        createdBy ? eq(dbt.model.createdBy, createdBy) : undefined,
      ),
    );
  }

  async get(id: string): Promise<Model> {
    const model = await this.models.get(id);
    if (!model) {
      throw new NotFoundException(`model ${id} is not found.`);
    }
    return model;
  }

  async create(model: ModelCreateDto) {
    return await this.models.create(model);
  }

  async update(id: string, model: ModelUpdateDto) {
    const real = await this.models.update(id, model);
    if (!real) {
      throw new NotFoundException(
        'model not found or you have no permission to update it.',
      );
    }
    return real;
  }

  async delete(id: string) {
    const real = await this.models.delete(id);
    if (!real) {
      throw new NotFoundException(
        'model not found or you have no permission to delete it.',
      );
    }
    return real;
  }

  async assistant(
    { modelId, request }: AssistantRequestDto,
    abortSignal: AbortSignal,
  ) {
    const model = await this.models.cached(modelId);
    if (!model) throw new NotFoundException(`model ${modelId} is not found.`);
    const { name, provider, createdBy, secret } = model;
    if (createdBy !== this.auth.requireUser().id)
      throw new BadRequestException(
        `you have no permission to use model ${name}.' `,
      );
    if (!provider)
      throw new BadRequestException(`provider is missing. [${name}]`);
    if (!secret) throw new BadRequestException(`secret is missing. [${name}]`);
    const assistant = this.registry.get(provider);
    if (!assistant)
      throw new BadRequestException(`unsupported provider: ${provider}`);

    const key = this.models.hasher.decrypt(secret);
    return assistant.request({
      secret: key,
      model,
      content: request,
      signal: abortSignal,
    });
  }
}
