import { Module } from '@nestjs/common';

import { AnthropicAssistant } from '@/agents/models/anthropic/api/assistant.js';
import { AssistantContributorRegistry } from '@/agents/models/api/assistant.js';
import { OpenAiAssistant } from '@/agents/models/openai/api/assistant.js';
import { GeneralModule } from '@/generals/api/module.js';
import { IdentityModule } from '@/identities/api/module.js';

import { ModelController } from './controller.js';
import { ModelRepository } from './repository.js';
import { ModelService } from './service.js';

@Module({
  imports: [IdentityModule, GeneralModule],
  controllers: [ModelController],
  providers: [
    AnthropicAssistant,
    OpenAiAssistant,
    ModelRepository,
    ModelService,
    AssistantContributorRegistry,
  ],
  exports: [ModelRepository, ModelService],
})
export class ModelModule {}
