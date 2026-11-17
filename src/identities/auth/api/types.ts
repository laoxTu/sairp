import type { User } from '@/identities/users/api/models.js';

declare module '@nestjs/authentication' {
  interface AuthenticationTypes {
    // ...
    user: User;
    sessionExtra: { user: User };
  }
}
