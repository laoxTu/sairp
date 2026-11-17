import { Module } from '@nestjs/common';

import { PresetModule } from '../presets/api/module.js';

@Module({
  imports: [PresetModule],
  controllers: [],
  providers: [],
})
export class AgentModule {}
