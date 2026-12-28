import { Module } from '@nestjs/common';

import { PresetModule } from '../presets/api/module.js';
import { ModelModule } from '@/agents/models/api/module.js';

@Module({
  imports: [PresetModule, ModelModule],
  controllers: [],
  providers: [],
})
export class AgentModule {}
