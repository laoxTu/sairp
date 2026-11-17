import {
  CurrentUser,
  EmailVerificationService,
  Public,
  SignInService,
} from '@nestjs/authentication';
import { Body, Controller, Get, HttpCode, Post, UnauthorizedException } from '@nestjs/common';
import { hours, minutes, SkipThrottle, Throttle } from '@nestjs/throttler';

import type { User } from '@/identities/users/api/models.js';
import type { UserDto } from '@/identities/users/dto.js';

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
  async signIn(@Body({ schema: signInSchema }) body: SignInDto): Promise<SignInResult> {
    const user = await this.credentialsService.verify(body.email, body.password);
    if (!user) {
      throw new UnauthorizedException('Invalid email or password');
    }
    const { session } = await this.signInService.signIn(user.id, {
      method: 'password',
    });
    return { mfaRequired: session.mfa === 'pending' };
  }

  @SkipThrottle({ account: true })
  @Throttle({ default: { limit: 10, ttl: hours(1) } })
  @Post('sign-up')
  async signUp(@Body({ schema: signUpSchema }) body: SignUpDto): Promise<UserDto> {
    const user = await this.credentialsService.register(body.email, body.password);
    await this.signInService.signIn(user.id, { method: 'password' });
    // The link in this email proves the customer owns the address.
    await this.emailVerificationService.send(user);
    return user;
  }

  @Get('me')
  me(@CurrentUser() user: User): UserDto {
    return user;
  }
}
