import { Module } from '@nestjs/common';

import { RoleController } from './controller.js';
import { RoleRepository } from './repository.js';
import { RoleService } from './service.js';

@Module({
  controllers: [RoleController],
  providers: [RoleRepository, RoleService],
  exports: [RoleRepository, RoleService],
})
export class RoleModule {}
