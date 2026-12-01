// AUTO GENERATED FILE. DO NOT EDIT.
  
import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import type { UserTokenDto } from '@/identities/users/dto.js';

@Service()
export class MeProxy {
  readonly http = inject(HttpClient);

  me() {
    return firstValueFrom(
      this.http.get<UserTokenDto>(`/api/auth/me`)
    );
  }

}