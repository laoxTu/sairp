import { NestFactory } from '@nestjs/core';
import cookieParser from 'cookie-parser';
import type { NextFunction, Request, Response } from 'express';

import { AppModule } from '@api/app.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    // logger: ['error', 'warn'],
  });
  app.setGlobalPrefix('api');
  app.use(cookieParser());
  app.use('/', (req: Request, res: Response, next: NextFunction) => {
    if (req.path !== '/') {
      return next();
    }
    const languages = ['zh', 'en-US'];
    const language = req.cookies?.language;
    return res.redirect(`/${languages.includes(language) ? language : 'zh'}/`);
  });
  app.useSecurityHeaders();
  app.enableCsrfProtection();
  await app.listen(process.env.PORT ?? 3000);
  console.log('listening on:', await app.getUrl());
}
await bootstrap();
