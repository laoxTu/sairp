// AUTO GENERATED FILE. DO NOT EDIT.
  
import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import type { ChangePasswordDto, EmailDto, ResetPasswordDto, SignInResult } from '../dto.js';

@Service()
export class PasswordResetProxy {
  readonly http = inject(HttpClient);

  forgot(body: EmailDto) {
    return firstValueFrom(
      this.http.post<void>(`/api/auth/password/forgot`, body)
    );
  }

  reset(body: ResetPasswordDto) {
    return firstValueFrom(
      this.http.post<SignInResult>(`/api/auth/password/reset`, body)
    );
  }

  change(body: ChangePasswordDto) {
    return firstValueFrom(
      this.http.post<void>(`/api/auth/password/change`, body)
    );
  }

}