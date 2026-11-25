import { Injectable, NotFoundException } from '@nestjs/common';
import { ilike, or } from 'drizzle-orm';

import { PagedRequest } from '@/generals/dto.js';
import * as dbt from '@/generated/api/dbt.js';

import { Grant, RoleCreate, RoleUpdate } from './models.ts';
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

  async create(role: RoleCreate) {
    await this.roles.create(role);
  }

  async update(id: string, role: RoleUpdate) {
    await this.roles.update(id, role);
  }
  async delete(id: string) {
    await this.roles.delete(id);
  }

  async grantList(id: string, grants: Grant[]) {
    const role = await this.roles.get(id, false);
    if (!role) {
      throw new NotFoundException(`role ${id} is not found.`);
    }
    await this.roles.grantList(role, grants);
  }
}
