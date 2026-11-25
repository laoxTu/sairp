import { Module } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';

import modules from '@/generated/api/modules.js';

@Module({
  imports: modules,
  controllers: [],
  providers: [],
})
class AppModule {}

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
