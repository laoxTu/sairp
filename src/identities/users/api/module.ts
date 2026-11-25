import { Module } from '@nestjs/common';

import { RolesModule } from '@/identities/roles/api/module.js';

import { UserController } from './controller.ts';
import { MeController } from './me.controller.ts';
import { UsersRepository } from './repository.js';
import { UsersService } from './service.ts';

@Module({
  imports: [RolesModule],
  controllers: [MeController, UserController],
  providers: [UsersRepository, UsersService],
  exports: [UsersRepository, UsersService],
})
export class UsersModule {}
