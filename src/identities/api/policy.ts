import { Can, Policy } from '@nestjs/authorization';

import { UserToken } from '@/identities/users/api/index.js';

import { admin } from '../index.ts';
import { UsersService } from '../users/api/service.ts';

@Policy()
export class GrantPolicy {
  constructor(private readonly users: UsersService) {}

  async granted(user: UserToken | null, code: string) {
    if (!user) return false;
    return await this.users.granted(user, code);
  }
}

export function Grant(permission: string = admin) {
  return Can(GrantPolicy, 'granted', () => [permission]);
}
