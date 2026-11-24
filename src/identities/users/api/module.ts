import { Module } from '@nestjs/common';

import { MeController } from './me.controller.ts';
import { UsersRepository } from './repository.js';

@Module({
  controllers: [MeController],
  providers: [UsersRepository],
  exports: [UsersRepository],
})
export class UsersModule {}
