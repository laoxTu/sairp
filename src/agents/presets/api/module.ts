import { Module } from '@nestjs/common';

import { IdentityModule } from '@/identities/api/module.js';

import { PresetController } from './controller.js';
import { PresetRepository } from './repository.js';
import { PresetService } from './service.js';

@Module({
  imports: [IdentityModule],
  controllers: [PresetController],
  providers: [PresetRepository, PresetService],
  exports: [PresetRepository, PresetService],
})
export class PresetModule {}
