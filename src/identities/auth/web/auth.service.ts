import { HttpErrorResponse } from '@angular/common/http';
import { inject, Service } from '@angular/core';

import { UserDtoBase } from '@/identities/users/dto.js';
import { MeProxy } from '@/identities/users/web/me.proxy.js';

import { SignInDto } from '../dto.js';

import { AuthProxy } from './auth.proxy.js';
import { SessionsProxy } from './sessions.proxy.js';

export interface UserConfig extends UserDtoBase {
  grants: ReadonlySet<string>;
}

@Service()
export class AuthService {
  readonly auth = inject(AuthProxy);
  readonly me = inject(MeProxy);
  readonly sessions = inject(SessionsProxy);

  private _currentUser?: Promise<UserConfig | null>;

  currentUser() {
    // 刚进入页面，通过session查询是否登录
    if (!this._currentUser) {
      this._currentUser = (async () => {
        try {
          const result = await this.me.me();
          if (result) {
            const { grantedList, ...user } = result;
            return {
              ...user,
              grants: new Set(grantedList),
            };
          }
          return null;
        } catch (error) {
          if (error instanceof HttpErrorResponse && error.status === 401) {
            return null;
          }

          throw error;
        }
      })();
    }
    return this._currentUser;
  }

  async signIn(input: SignInDto) {
    // 没有mfa，返回值不需要。
    // 如果有mfa，后面需要判断是否进行邮箱验证
    await this.auth.signIn(input);
    this._currentUser = undefined;
  }

  async signOut() {
    await this.sessions.signOut();
    this._currentUser = Promise.resolve(null);
  }
}
