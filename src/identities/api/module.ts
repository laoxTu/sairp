import { join } from 'node:path';

import { AuthenticationModule } from '@nestjs/authentication';
import { AuthorizationModule } from '@nestjs/authorization';
import { Module } from '@nestjs/common';
import {
  FileTemplateEngine,
  LogMailTransport,
  MailModule,
  SmtpTransport,
} from '@nestjs/mail';
import { minutes, normalizeIp, ThrottlerModule } from '@nestjs/throttler';

import { accountEmail } from '@/identities/auth/api/account-email.js';
import { AuthModule } from '@/identities/auth/api/module.js';
import { UserModule } from '@/identities/users/api/module.js';

import { RoleModule } from '../roles/api/module.js';

import { GrantPolicy } from './policy.js';
import { SimpleChecker } from './simple-checker.js';

@Module({
  imports: [
    ThrottlerModule.forRoot([
      // Per IP address, on every route: 100 requests a minute.
      { name: 'default', ttl: minutes(1), limit: 100 },
      // Per email and IP address, wherever the request body names an account.
      {
        name: 'account',
        ttl: minutes(15),
        limit: 5,
        skipIf: (context) => !accountEmail(context.switchToHttp().getRequest()),
        getTracker: (req) => `${accountEmail(req)}|${normalizeIp(req.ip)}`,
      },
    ]),
    MailModule.forRootAsync({
      useFactory: () => ({
        // Your provider in production. In development, each email (links
        // included) is printed to the log.
        transport: process.env.SMTP_URL
          ? new SmtpTransport({ url: process.env.SMTP_URL })
          : new LogMailTransport(),
        // The emails' HTML: the templates in mail/templates, next to this file
        templates: new FileTemplateEngine({
          dir: join(import.meta.dirname, 'mail/templates'),
        }),
        from: 'Accounts <accounts@example.com>',
      }),
    }),
    AuthenticationModule.forRoot({
      session: {
        absoluteTtl: '14d', // signed out after 14 days, however active
        idleTtl: '3d', // or after 3 days without a request
        // Stored with every new session, whichever way the customer signed in.
        metadata: (request) => ({ userAgent: request.headers['user-agent'] }),
      },
      emailVerification: { url: `${process.env.APP_URL}/api/verify-email` },
      passwordReset: { url: `${process.env.APP_URL}/api/reset-password` },
      accessToken: {
        key: process.env.JWT_SECRET!,
        issuer: 'https://api.example.com',
        audience: 'mobile-app',
        ttl: '15m',
      },
    }),
    AuthorizationModule.forRoot(),
    RoleModule,
    UserModule,
    AuthModule,
  ],
  providers: [GrantPolicy, SimpleChecker],
  exports: [GrantPolicy, SimpleChecker],
})
export class IdentityModule {}
