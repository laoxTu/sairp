// AUTO GENERATED FILE. DO NOT EDIT.
  
import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { firstValueFrom } from 'rxjs';

@Service()
export class SessionsProxy {
  readonly http = inject(HttpClient);

  revoke(id: string) {
    return firstValueFrom(
      this.http.delete<void>(`/api/auth/sessions/${id}`)
    );
  }

  signOut() {
    return firstValueFrom(
      this.http.post<void>(`/api/auth/sign-out`, {})
    );
  }

  signOutEverywhere() {
    return firstValueFrom(
      this.http.post<void>(`/api/auth/sign-out-everywhere`, {})
    );
  }

}