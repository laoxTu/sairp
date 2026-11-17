import type { JwtClaims } from '@nestjs/authentication';
import {
  AuthenticationRegistry,
  JwtBearerProvider,
} from '@nestjs/authentication';
import { Injectable } from '@nestjs/common';

import type { User } from '@/identities/users/api/index.js';
import { UsersRepository } from '@/identities/users/api/index.js';

@Injectable()
export class JwtAuth extends JwtBearerProvider<User> {
  constructor(
    private readonly usersRepository: UsersRepository,
    registry: AuthenticationRegistry,
  ) {
    // The key, issuer and audience come from the `accessToken` options.
    super({ realm: 'store' });
    // Second in the chain, after SessionAuth (order 0).
    registry.registerProvider(this, { order: 1 });
  }

  // Called after the signature and claims checked out.
  // Returning null (the user was deleted) rejects the token.
  validate({ sub }: JwtClaims) {
    return sub ? this.usersRepository.findById(sub) : null;
  }
}
