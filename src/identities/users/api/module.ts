import { Module } from '@nestjs/common';

import { RoleModule } from '@/identities/roles/api/module.js';

import { UserController } from './controller.js';
import { MeController } from './me.controller.js';
import { UserRepository } from './repository.js';
import { UserService } from './service.js';

@Module({
  imports: [RoleModule],
  controllers: [MeController, UserController],
  providers: [UserRepository, UserService],
  exports: [UserRepository, UserService],
})
export class UserModule {}
