import { PasswordHasher } from '@nestjs/authentication';
import { Injectable, NotFoundException } from '@nestjs/common';
import { ilike, or } from 'drizzle-orm';

import { RolesRepository } from '@/identities/roles/api/repository.js';
import * as dbt from '@g/api/dbt.js';
import { UserToken } from '@g/api/models.js';
import { UsersRepository } from '@g/api/repository.js';
import { PagedRequest, UserCreateDto, UserUpdateDto } from '@g/dtos.js';

@Injectable()
export class UsersService {
  constructor(
    private readonly users: UsersRepository,
    private readonly passwordHasher: PasswordHasher,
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

  async create({ password, ...user }: UserCreateDto) {
    await this.users.create({
      ...user,
      hash: await this.passwordHasher.hash(password),
    });
  }

  async update(id: string, { password, roles, ...user }: UserUpdateDto) {
    await this.users.update(id, {
      ...user,
      hash: password ? await this.passwordHasher.hash(password) : undefined,
    });
    if (roles) {
      await this.roles.replace(id, roles);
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
