import { Module } from '@nestjs/common';

import { PresetController } from './controller.js';
import { PresetsRepository } from './repository.js';
import { PresetsService } from './service.js';

@Module({
  imports: [],
  controllers: [PresetController],
  providers: [PresetsRepository, PresetsService],
  exports: [PresetsRepository, PresetsService],
})
export class PresetModule {}
