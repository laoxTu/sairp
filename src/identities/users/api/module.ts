import { Module } from '@nestjs/common';

import { UsersRepository } from './repository.js';

@Module({
  controllers: [],
  providers: [UsersRepository],
  exports: [UsersRepository],
})
export class UsersModule {}
