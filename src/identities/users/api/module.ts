import { Module } from '@nestjs/common';

import { RolesModule } from '@/identities/roles/api/module.js';

import { UserController } from './controller.js';
import { MeController } from './me.controller.js';
import { UsersRepository } from './repository.js';
import { UsersService } from './service.js';

@Module({
  imports: [RolesModule],
  controllers: [MeController, UserController],
  providers: [UsersRepository, UsersService],
  exports: [UsersRepository, UsersService],
})
export class UsersModule {}
