import { PasswordHasher } from '@nestjs/authentication';
import { ConflictException, Injectable } from '@nestjs/common';

import type { UserToken } from '@g/api/models.js';
import { UserRepository } from '@g/api/repository.js';

@Injectable()
export class CredentialsService {
  constructor(
    private readonly usersRepository: UserRepository,
    private readonly passwordHasher: PasswordHasher,
  ) {}

  async register(email: string, password: string): Promise<UserToken> {
    if (await this.usersRepository.email.find(email)) {
      throw new ConflictException('Email already registered');
    }
    // The address is unverified: anyone can type any email into a sign-up form.
    return this.usersRepository.create({
      email,
      hash: await this.passwordHasher.hash(password),
    });
  }

  /** The user, or `null` when the email or the password is wrong. */
  async verify(email: string, password: string): Promise<UserToken | null> {
    const found = await this.usersRepository.token.credentials(email);
    // With no account (or no password), verify() checks a dummy hash, so the
    // response time does not reveal which emails are registered.
    const valid = await this.passwordHasher.verify(password, found?.hash);
    if (!valid || !found?.hash) {
      return null;
    }
    // The cost settings changed since this hash was stored: upgrade it now,
    // while we have the plaintext.
    if (this.passwordHasher.needsRehash(found.hash)) {
      await this.usersRepository.token.setHash(
        found.user.id,
        await this.passwordHasher.hash(password),
      );
    }
    return found.user;
  }

  /** Changes the password when `currentPassword` is right. */
  async changePassword(
    user: UserToken,
    currentPassword: string,
    newPassword: string,
  ): Promise<boolean> {
    const verified = await this.verify(user.email, currentPassword);
    if (!verified || verified.id !== user.id) {
      return false;
    }
    await this.usersRepository.token.setHash(
      user.id,
      await this.passwordHasher.hash(newPassword),
    );
    return true;
  }
}
