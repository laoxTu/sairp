import { NestFactory } from '@nestjs/core';

import { AppModule } from '@/generals/api/app.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    // logger: ['error', 'warn'],
  });
  app.setGlobalPrefix('api');
  app.useSecurityHeaders();
  app.enableCsrfProtection();
  await app.listen(process.env.PORT ?? 3000);
  console.log('listening on:', await app.getUrl());
}
await bootstrap();
