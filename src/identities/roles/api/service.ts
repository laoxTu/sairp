import { Injectable, NotFoundException } from '@nestjs/common';
import { and, ilike } from 'drizzle-orm';

import * as dbt from '@g/api/dbt.js';
import { RoleRepository } from '@g/api/repository.js';
import type { RoleRequestDto } from '@g/dtos.js';
import { GrantDto, RoleCreateDto, RoleUpdateDto } from '@g/dtos.js';

@Injectable()
export class RoleService {
  constructor(private readonly roles: RoleRepository) {}

  async list({ filter, ...pager }: RoleRequestDto) {
    const pattern = filter ? `%${filter}%` : null;
    return this.roles.list(
      pager,
      and(pattern ? ilike(dbt.role.name, pattern) : undefined),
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
