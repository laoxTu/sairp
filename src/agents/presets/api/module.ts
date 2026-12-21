import { Module } from '@nestjs/common';

import { PresetController } from './controller.js';
import { PresetRepository } from './repository.js';
import { PresetService } from './service.js';

@Module({
  imports: [],
  controllers: [PresetController],
  providers: [PresetRepository, PresetService],
  exports: [PresetRepository, PresetService],
})
export class PresetModule {}
