import { Module } from '@nestjs/common';

import { PresetController } from './controller.js';
import { PresetRepository } from './repository.js';

@Module({
  imports: [],
  controllers: [PresetController],
  providers: [PresetRepository],
  exports: [PresetRepository],
})
export class PresetModule {}
