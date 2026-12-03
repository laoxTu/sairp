import type { PasswordResetLink } from '@nestjs/authentication';
import {
  AuthenticationRegistry,
  PasswordResetHandler,
} from '@nestjs/authentication';
import { Injectable } from '@nestjs/common';
import type { Mailable } from '@nestjs/mail';
import { Mailer } from '@nestjs/mail';

import { UsersRepository } from '@/identities/users/api/repository.js';

@Injectable()
export class PasswordResetMail implements Mailable<PasswordResetLink> {
  render({ url }: PasswordResetLink) {
    return {
      subject: 'Reset your password',
      template: 'password-reset',
      context: { url },
    };
  }
}

@Injectable()
export class PasswordResetMailer extends PasswordResetHandler {
  constructor(
    private readonly usersRepository: UsersRepository,
    private readonly mailer: Mailer,
    registry: AuthenticationRegistry,
  ) {
    super();
    registry.registerHandler('passwordReset', this);
  }

  // The link goes to the address the account has stored, and works only while
  // the account keeps that address and this hash: any change invalidates it.
  async findUser(email: string) {
    const found = await this.usersRepository.token.credentials(email);
    return (
      found && {
        id: found.user.id,
        email: found.user.email,
        passwordHash: found.hash,
      }
    );
  }

  async send(link: PasswordResetLink) {
    await this.mailer.send(PasswordResetMail, { to: link.email, data: link });
  }

  async updatePassword(userId: string, passwordHash: string) {
    await this.usersRepository.token.setHash(userId, passwordHash);
  }
}
