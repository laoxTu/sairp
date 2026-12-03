import { Module } from '@nestjs/common';

import { RoleController } from './controller.js';
import { RolesRepository } from './repository.js';
import { RolesService } from './service.js';

@Module({
  controllers: [RoleController],
  providers: [RolesRepository, RolesService],
  exports: [RolesRepository, RolesService],
})
export class RolesModule {}
