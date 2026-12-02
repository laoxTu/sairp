import { Injectable, NotFoundException } from '@nestjs/common';
import { ilike, or } from 'drizzle-orm';

import { PagedRequest } from '@/generals/dto.js';
import * as dbt from '@/generated/api/dbt.js';
import { RolesRepository } from '@/identities/roles/api/repository.js';

import { UserCreateDto, UserUpdateDto } from '../index.ts';

import { UsersRepository } from './repository.ts';

import { UserToken } from './index.ts';

@Injectable()
export class UsersService {
  constructor(
    private readonly users: UsersRepository,
    private readonly rolesRepository: RolesRepository,
  ) {}

  async list(pager: PagedRequest, filter?: string) {
    const pattern = filter ? `%${filter}%` : null;
    return this.users.list(
      pager,
      pattern
        ? or(ilike(dbt.user.name, pattern), ilike(dbt.role.code, pattern))
        : undefined,
    );
  }

  async get(id: string) {
    const user = await this.users.get(id);
    if (!user) {
      throw new NotFoundException(`role ${id} is not found.`);
    }
    return user;
  }

  async create(input: UserCreateDto) {
    await this.users.create(input);
  }

  async update(id: string, input: UserUpdateDto) {
    await this.users.update(id, input);
    if (input.roles) {
      await this.roles.replace(id, input.roles);
    }
  }

  async delete(id: string) {
    await this.users.delete(id);
  }

  roles = {
    replace: async (id: string, roles: string[]) => {
      const user = await this.users.get(id, false);
      if (!user) {
        throw new NotFoundException(`user ${id} is not found.`);
      }
      await this.users.roles.replace(user, roles);
    },
  };
  grant = {
    check: async (user: UserToken, permission: string) => {
      if (!user?.roles) return false;
      let granted = false;
      for (const role of user?.roles) {
        const grants = await this.rolesRepository.grant.list(role.code);
        const grant = grants.get(permission);
        // 显式禁用权限策略
        if (grant === false) return false;
        if (grant === true) granted = true;
      }
      return !!granted;
    },
    list: async (user: UserToken) => {
      if (!user?.roles) return [];
      const map = new Map<string, boolean>();

      const roles = await Promise.all(
        user.roles.map((role) => this.rolesRepository.grant.list(role.code)),
      );

      for (const grants of roles) {
        for (const [code, active] of grants) {
          if (map.get(code) !== false) {
            map.set(code, active);
          }
        }
      }
      return [...map].filter(([, active]) => active).map(([code]) => code);
    },
  };
}
