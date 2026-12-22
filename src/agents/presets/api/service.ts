import { Injectable, NotFoundException } from '@nestjs/common';
import { and, eq, ilike } from 'drizzle-orm';

import * as dbt from '@g/api/dbt.js';
import { PresetRepository } from '@g/api/repository.js';
import type {
  PresetCreateDto,
  PresetRequestDto,
  PresetUpdateDto,
} from '@g/dtos.js';

@Injectable()
export class PresetService {
  constructor(private readonly presets: PresetRepository) {}

  async list({ filter, createdBy, ...pager }: PresetRequestDto) {
    const pattern = filter ? `%${filter}%` : null;
    return this.presets.list(
      pager,
      and(
        pattern ? ilike(dbt.preset.code, pattern) : undefined,
        createdBy ? eq(dbt.preset.createdBy, createdBy) : undefined,
      ),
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
    const real = await this.presets.update(id, preset);
    if (!real) {
      throw new NotFoundException(
        'preset not found or you do not have permission to update it.',
      );
    }
    await this.presets.change(real.id, preset.changes);
  }

  async delete(id: string) {
    const real = await this.presets.delete(id);
    if (!real) {
      throw new NotFoundException(
        'preset not found or you do not have permission to update it.',
      );
    }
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
