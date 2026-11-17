import { Module } from '@nestjs/common';

import { UsersModule } from '@/identities/users/api/index.js';

import { AuthController } from './auth.controller.ts';
import { DrizzleAuthenticationStore } from './auth.store.ts';
import { CredentialsService } from './credentials.service.js';
import { EmailVerificationController } from './email-verification.controller.js';
import { EmailVerificationMailer } from './email-verification.mailer.js';
import { JwtAuth } from './jwt-auth.provider.ts';
import { PasswordResetController } from './password-reset.controller.ts';
import { PasswordResetMailer } from './password-reset.mailer.ts';
import { SessionAuth } from './session-auth.js';
import { SessionsController } from './sessions.controller.ts';
import { TokensController } from './tokens.controller.ts';

@Module({
  imports: [UsersModule],
  controllers: [
    AuthController,
    EmailVerificationController,
    PasswordResetController,
    TokensController,
    SessionsController,
  ],
  providers: [
    SessionAuth,
    JwtAuth,
    CredentialsService,
    EmailVerificationMailer,
    PasswordResetMailer,
    DrizzleAuthenticationStore,
  ],
})
export class AuthModule {}
