import { Module } from '@nestjs/common';

import { RoleController } from './controller.ts';
import { RolesRepository } from './repository.ts';
import { RolesService } from './service.ts';

@Module({
  controllers: [RoleController],
  providers: [RolesRepository, RolesService],
  exports: [RolesRepository, RolesService],
})
export class RolesModule {}
