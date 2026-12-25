import { HttpErrorResponse } from '@angular/common/http';
import { inject, Service, signal } from '@angular/core';

import { Entity } from '@/generals/dtos.js';
import { UserDtoBase } from '@/identities/users/dto.js';
import { MeProxy } from '@/identities/users/web/me.proxy.js';

import { SignInDto } from '../dto.js';

import { AuthProxy } from './auth.proxy.js';
import { SessionsProxy } from './sessions.proxy.js';

export interface UserConfig extends UserDtoBase, Entity {
  grants: ReadonlySet<string>;
}

@Service()
export class AuthService {
  readonly auth = inject(AuthProxy);
  readonly me = inject(MeProxy);
  readonly sessions = inject(SessionsProxy);

  private _currentUserPromise?: Promise<UserConfig | null>;

  private readonly _currentUser = signal<UserConfig | null>(null);

  get currentUser() {
    this._currentUserPromise ??= this.requestCurrentUser();
    return this._currentUser;
  }

  async requestCurrentUser() {
    let result: UserConfig | null = null;
    try {
      const dto = await this.me.me();
      if (dto) {
        const { grantedList, ...user } = dto;
        result = {
          ...user,
          grants: new Set(grantedList),
        };
        return result;
      }
      return null;
    } catch (error) {
      if (error instanceof HttpErrorResponse && error.status === 401) {
        return null;
      }

      // 这里会导致网络问题时无限重试，可以作为特性
      this._currentUserPromise = undefined;
      throw error;
    } finally {
      this._currentUser.set(result);
    }
  }

  currentUserAsync() {
    // 刚进入页面，通过session查询是否登录
    return (this._currentUserPromise ??= this.requestCurrentUser());
  }

  async signIn(input: SignInDto) {
    // 没有mfa，返回值不需要。
    // 如果有mfa，后面需要判断是否进行邮箱验证
    await this.auth.signIn(input);
    this._currentUserPromise = undefined;
  }

  async signOut() {
    await this.sessions.signOut();
    this._currentUserPromise = Promise.resolve(null);
    this._currentUser.set(null);
  }
}
