import { inject, Service } from '@angular/core';

import { UserDto } from '@/identities/users/dto.js';

import { SignInDto } from '../dto.ts';

import { AuthApi } from './auth.api.ts';
import { SessionApi } from './session.api.ts';

@Service()
export class AuthService {
  readonly auth = inject(AuthApi);
  readonly session = inject(SessionApi);

  private _currentUser?: UserDto | null;

  async currentUser() {
    // 刚进入页面，通过session查询是否登录
    if (this._currentUser === undefined) {
      this._currentUser = await this.auth.me();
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
    await this.session.signOut();
    this._currentUser = null;
  }
}
