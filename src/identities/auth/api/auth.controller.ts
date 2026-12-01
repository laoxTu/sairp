import {
  EmailVerificationService,
  Public,
  SignInService,
} from '@nestjs/authentication';
import {
  Body,
  Controller,
  HttpCode,
  Post,
  UnauthorizedException,
} from '@nestjs/common';
import { hours, minutes, SkipThrottle, Throttle } from '@nestjs/throttler';

import type { UserTokenDto } from '@/identities/users/dto.js';

import { errors } from '../constants.ts';
import type { SignInDto, SignInResult, SignUpDto } from '../dto.ts';
import { signInSchema, signUpSchema } from '../dto.ts';

import { CredentialsService } from './credentials.service.ts';

@Public()
@Controller('auth')
export class AuthController {
  constructor(
    private readonly credentialsService: CredentialsService,
    private readonly signInService: SignInService,
    private readonly emailVerificationService: EmailVerificationService,
  ) {}

  @Throttle({
    default: { limit: 30, ttl: minutes(15) },
    account: { limit: 5, ttl: minutes(15) },
  })
  @Post('sign-in')
  @HttpCode(200)
  async signIn(
    @Body({ schema: signInSchema }) body: SignInDto,
  ): Promise<SignInResult> {
    const user = await this.credentialsService.verify(
      body.email,
      body.password,
    );
    if (!user) {
      throw new UnauthorizedException(errors.account.invalid);
    }
    if (user.lock) {
      throw new UnauthorizedException(errors.account.locked);
    }
    const { session } = await this.signInService.signIn(user.id, {
      method: 'password',
    });
    return { mfaRequired: session.mfa === 'pending' };
  }

  @SkipThrottle({ account: true })
  @Throttle({ default: { limit: 10, ttl: hours(1) } })
  @Post('sign-up')
  async signUp(
    @Body({ schema: signUpSchema }) body: SignUpDto,
  ): Promise<UserTokenDto> {
    const user = await this.credentialsService.register(
      body.email,
      body.password,
    );
    await this.signInService.signIn(user.id, { method: 'password' });
    // The link in this email proves the customer owns the address.
    await this.emailVerificationService.send(user);

    return { ...user, grantedList: [] };
  }
}
