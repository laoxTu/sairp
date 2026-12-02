import { Injectable, NotFoundException } from '@nestjs/common';
import { ilike, or } from 'drizzle-orm';

import { PagedRequest } from '@/generals/dto.js';
import * as dbt from '@/generated/api/dbt.js';

import { GrantDto, RoleCreateDto, RoleUpdateDto } from '../index.ts';

import { RolesRepository } from './repository.ts';

@Injectable()
export class RolesService {
  constructor(private readonly roles: RolesRepository) {}

  async list(pager: PagedRequest, filter?: string) {
    const pattern = filter ? `%${filter}%` : null;
    return this.roles.list(
      pager,
      pattern
        ? or(ilike(dbt.role.name, pattern), ilike(dbt.role.code, pattern))
        : undefined,
    );
  }

  async get(id: string) {
    const role = await this.roles.get(id);
    if (!role) {
      throw new NotFoundException(`role ${id} is not found.`);
    }
    return role;
  }

  async create(role: RoleCreateDto) {
    await this.roles.create(role);
  }

  async update(id: string, role: RoleUpdateDto) {
    await this.roles.update(id, role);
    if (role.grants) {
      await this.grant.replace(id, role.grants);
    }
  }
  async delete(id: string) {
    await this.roles.delete(id);
  }

  grant = {
    replace: async (id: string, grants: GrantDto[]) => {
      const role = await this.roles.get(id, false);
      if (!role) {
        throw new NotFoundException(`role ${id} is not found.`);
      }
      await this.roles.grant.replace(
        role,
        grants.filter((u) => u.active !== undefined),
      );
    },
  };
}
