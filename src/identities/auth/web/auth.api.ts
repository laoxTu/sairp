import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { firstValueFrom } from 'rxjs';

import type { UserTokenDto } from '@/identities/users/dto.js';

import { SignInDto, SignInResult, SignUpDto } from '../dto.ts';

@Service()
export class AuthApi {
  readonly http = inject(HttpClient);

  signIn(dto: SignInDto) {
    return firstValueFrom(
      this.http.post<SignInResult>('/api/auth/sign-in', dto),
    );
  }

  signUp(dto: SignUpDto) {
    return firstValueFrom(
      this.http.post<UserTokenDto>('/api/auth/sign-up', dto),
    );
  }

  me() {
    return firstValueFrom(this.http.get<UserTokenDto | null>('/api/auth/me'));
  }
}
