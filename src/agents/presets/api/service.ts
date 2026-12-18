import { Injectable, NotFoundException } from '@nestjs/common';
import { ilike, or } from 'drizzle-orm';

import * as dbt from '@g/api/dbt.js';
import { PresetsRepository } from '@g/api/repository.js';
import type {
  PagedRequest,
  PresetCreateDto,
  PresetUpdateDto,
} from '@g/dtos.js';

@Injectable()
export class PresetsService {
  constructor(private readonly presets: PresetsRepository) {}

  async list(pager: PagedRequest, filter?: string) {
    const pattern = filter ? `%${filter}%` : null;
    return this.presets.list(
      pager,
      pattern ? or(ilike(dbt.preset.code, pattern)) : undefined,
    );
  }

  async get(id: string) {
    const preset = await this.presets.get(id);
    if (!preset) {
      throw new NotFoundException(`preset ${id} is not found.`);
    }
    return preset;
  }

  async create(preset: PresetCreateDto) {
    await this.presets.create(preset);
  }

  async update(id: string, preset: PresetUpdateDto) {
    await this.presets.update(id, preset);
  }

  async delete(id: string) {
    await this.presets.delete(id);
  }

  async catalog(id: string) {
    const result = await this.get(id);
    const paths = await this.presets.items.paths(id);
    return { ...result, paths };
  }

  readonly items = {
    get: async (id: string, path: string) => {
      const result = await this.presets.items.get(id, path);
      if (!result) {
        throw new NotFoundException(`preset ${id} item ${path} is not found.`);
      }
      return result;
    },
  };
}
