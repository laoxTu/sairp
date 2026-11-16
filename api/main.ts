import { Module } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';

Module({
  imports: [],
  controllers: [],
  providers: [],
});
export class AppModule {}

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  await app.listen(process.env.PORT ?? 3000);
}
await bootstrap();
