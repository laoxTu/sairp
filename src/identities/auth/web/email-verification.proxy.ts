// AUTO GENERATED FILE. DO NOT EDIT.
  
import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import type { EmailVerifyDto } from '../index.ts';

@Service()
export class EmailVerificationProxy {
  readonly http = inject(HttpClient);

  verify(token: string) {
    return firstValueFrom(
      this.http.post<EmailVerifyDto>(`/api/auth/email/verify`, token)
    );
  }

  resend() {
    return firstValueFrom(
      this.http.post<void>(`/api/auth/email/verification`, {})
    );
  }

}