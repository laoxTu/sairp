import { Can, Policy } from '@nestjs/authorization';

import { UserToken } from '@/identities/users/api/models.js';

import { admin } from '../permission.js';
import { UsersService } from '../users/api/service.js';

@Policy()
export class GrantPolicy {
  constructor(private readonly users: UsersService) {}

  async check(user: UserToken | null, code: string) {
    if (!user) return false;
    return await this.users.grant.check(user, code);
  }
}

export function Granted(permission: string = admin) {
  return Can(GrantPolicy, 'check', () => [permission]);
}
