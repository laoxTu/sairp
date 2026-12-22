import { AuthenticationContext } from '@nestjs/authentication';
import { Injectable } from '@nestjs/common';
import { sql, SQL } from 'drizzle-orm';

import { admin } from '@/identities/permission.js';

@Injectable()
export class SimpleChecker {
  constructor(private readonly auth: AuthenticationContext) {}

  isAdmin() {
    const user = this.auth.user;
    if (!user) return false;
    user.isAdmin ??= user?.roles?.some((u) => u.code === admin) ?? false;
    return user.isAdmin;
  }

  isUser(id: string) {
    return this.auth.user?.id === id;
  }

  isUserSql(sqlGenerator: (id: string) => SQL) {
    const id = this.auth.user?.id;
    return id ? sqlGenerator(id) : sql`false`;
  }

  /**
   * 限制用户语句，限定为本人或admin
   */
  isUserOrAdminSql(sqlGenerator: (id: string) => SQL) {
    if (this.isAdmin()) return undefined;
    return this.isUserSql(sqlGenerator);
  }

  isUserOrAdmin(id: string) {
    return this.isAdmin() || this.isUser(id);
  }
}
