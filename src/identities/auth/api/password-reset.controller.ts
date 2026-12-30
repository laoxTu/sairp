import {
  Authenticate,
  CurrentUser,
  PasswordResetService,
  Public,
} from '@nestjs/authentication';
import { Can } from '@nestjs/authorization';
import {
  BadRequestException,
  Body,
  Controller,
  HttpCode,
  Post,
} from '@nestjs/common';
import { minutes, Throttle } from '@nestjs/throttler';

import type { UserToken } from '@g/api/models.js';

import { errors } from '../constants.js';
import type {
  ChangePasswordDto,
  EmailDto,
  ResetPasswordDto,
  SignInResult,
} from '../dto.js';
import {
  changePasswordSchema,
  emailSchema,
  resetPasswordSchema,
} from '../dto.js';

import { accountEmail } from './account-email.js';
import { CredentialsService } from './credentials.service.js';

@Public()
@Controller('auth/password')
export class PasswordResetController {
  constructor(
    private readonly passwordResetService: PasswordResetService,
    private readonly credentialsService: CredentialsService,
  ) {}

  // The same answer, as fast, whether or not the address has an account:
  // request() returns before it looks the address up.
  @Throttle({
    default: { limit: 10, ttl: minutes(15) },
    // Per address, from any IP address.
    account: { limit: 3, ttl: minutes(15), getTracker: accountEmail },
  })
  @Post('forgot')
  @HttpCode(202)
  async forgot(@Body({ schema: emailSchema }) body: EmailDto): Promise<void> {
    this.passwordResetService.request(body.email);
  }

  // Called by the page the link opens, with the token from its URL and the new password.
  @Post('reset')
  @HttpCode(200)
  async reset(
    @Body({ schema: resetPasswordSchema }) body: ResetPasswordDto,
  ): Promise<SignInResult> {
    const result = await this.passwordResetService.reset(
      body.token,
      body.password,
      { signIn: true },
    );
    if (!result) {
      throw new BadRequestException('Invalid or expired link');
    }
    return { mfaRequired: result.signedIn?.session.mfa === 'pending' };
  }

  @Authenticate()
  @Can.Anyone()
  @Throttle({ default: { limit: 10, ttl: minutes(15) } })
  @Post('change')
  @HttpCode(204)
  async change(
    @CurrentUser() user: UserToken,
    @Body({ schema: changePasswordSchema }) body: ChangePasswordDto,
  ): Promise<void> {
    const changed = await this.credentialsService.changePassword(
      user,
      body.currentPassword,
      body.newPassword,
    );
    if (!changed) {
      throw new BadRequestException(errors.account.invalidPassword);
    }
  }
}
