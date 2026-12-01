// AUTO GENERATED FILE. DO NOT EDIT.
  
import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import type { UserTokenDto } from '@/identities/users/dto.js';
import type { SignInDto, SignInResult, SignUpDto } from '../dto.ts';

@Service()
export class AuthProxy {
  readonly http = inject(HttpClient);

  signIn(body: SignInDto) {
    return firstValueFrom(
      this.http.post<SignInResult>(`/api/auth/sign-in`, body)
    );
  }

  signUp(body: SignUpDto) {
    return firstValueFrom(
      this.http.post<UserTokenDto>(`/api/auth/sign-up`, body)
    );
  }

}