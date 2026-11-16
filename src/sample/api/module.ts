import { Module } from '@nestjs/common';

import { AppController } from './controller.ts';
import { AppService } from './service.ts';

@Module({
  imports: [],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
