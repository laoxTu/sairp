import { Injectable } from '@nestjs/common';
import { ilike, or } from 'drizzle-orm';

import { PagedRequest } from '@/generals/dto.js';
import * as dbt from '@/generated/api/dbt.js';
import { RolesRepository } from '@/identities/roles/api/repository.js';

import { UsersRepository } from './repository.ts';

import { UserToken } from './index.ts';

@Injectable()
export class UsersService {
  constructor(
    private readonly users: UsersRepository,
    private readonly roles: RolesRepository,
  ) {}

  async granted(user: UserToken, permission: string) {
    if (!user?.roles) return false;
    let granted = false;
    for (const role of user?.roles) {
      const grants = await this.roles.listGranted(role.code);
      const grant = grants.get(permission);
      // 显式禁用权限策略
      if (grant === false) return false;
      if (grant === true) granted = true;
    }
    return !!granted;
  }

  async listGranted(user: UserToken) {
    if (!user?.roles) return [];
    const map = new Map<string, boolean>();

    const roles = await Promise.all(
      user.roles.map((role) => this.roles.listGranted(role.code)),
    );

    for (const grants of roles) {
      for (const [code, active] of grants) {
        if (map.get(code) !== false) {
          map.set(code, active);
        }
      }
    }
    return [...map].filter(([, active]) => active).map(([code]) => code);
  }

  async list(pager: PagedRequest, filter?: string) {
    const pattern = filter ? `%${filter}%` : null;
    return this.users.list(
      pager,
      pattern
        ? or(ilike(dbt.user.name, pattern), ilike(dbt.role.code, pattern))
        : undefined,
    );
  }
}
