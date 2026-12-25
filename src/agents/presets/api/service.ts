import { Injectable, NotFoundException } from '@nestjs/common';
import { and, arrayContains, eq, ilike } from 'drizzle-orm';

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

  async list({ tags, filter, createdBy, ...pager }: PresetRequestDto) {
    const pattern = filter ? `%${filter}%` : null;
    return this.presets.list(
      pager,
      and(
        pattern ? ilike(dbt.preset.code, pattern) : undefined,
        tags?.length ? arrayContains(dbt.preset.tags, tags) : undefined,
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
    return await this.presets.create(preset);
  }

  async update(id: string, { changes, ...preset }: PresetUpdateDto) {
    const real = await this.presets.update(id, preset);
    if (!real) {
      throw new NotFoundException(
        'preset not found or you do not have permission to update it.',
      );
    }
    if (changes) await this.presets.change(real.id, changes);
    return real;
  }

  async delete(id: string) {
    const real = await this.presets.delete(id);
    if (!real) {
      throw new NotFoundException(
        'preset not found or you do not have permission to update it.',
      );
    }
    return real;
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
    list: async (id: string, type?: string) => {
      return await this.presets.items.list(id, type);
    },
  };
}
