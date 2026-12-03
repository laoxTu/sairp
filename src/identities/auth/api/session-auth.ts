import type { SessionRecord } from '@nestjs/authentication';
import {
  AuthenticationRegistry,
  SessionCookieProvider,
} from '@nestjs/authentication';
import { Injectable } from '@nestjs/common';

import type { UserToken } from '@g/api/models.js';
import { UsersRepository } from '@g/api/repository.js';

@Injectable()
export class SessionAuth extends SessionCookieProvider<UserToken> {
  constructor(
    private readonly usersRepository: UsersRepository,
    registry: AuthenticationRegistry,
  ) {
    super();
    // Adds this provider to the chain the guard runs for every request.
    registry.registerProvider(this);
  }

  // Called for every request with a live session cookie.
  // Returning null (the user was deleted) ends the session.
  validate(session: SessionRecord) {
    return this.usersRepository.token.find(session.userId);
  }
}
