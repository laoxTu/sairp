import type { UserToken } from '@/identities/users/api/models.js';

declare module '@nestjs/authentication' {
  interface AuthenticationTypes {
    // ...
    user: UserToken;
    sessionExtra: { user: UserToken };
  }
}
