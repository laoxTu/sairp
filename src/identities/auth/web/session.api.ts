import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { firstValueFrom } from 'rxjs';

@Service()
export class SessionApi {
  readonly http = inject(HttpClient);

  signOut(): Promise<void> {
    return firstValueFrom(this.http.post<void>('/api/auth/sign-out', {}));
  }
}
