import { Anthropic } from '@anthropic-ai/sdk';
import { Injectable } from '@nestjs/common';

import {
  Assistant,
  AssistantContributor,
  AssistantRequestContext,
  AssistantResponse,
} from '../../api/assistant.js';
import { AnthropicConfigDto, meta } from '../dto.js';

@Injectable()
@AssistantContributor(meta.name)
export class AnthropicAssistant implements Assistant {
  async request({
    secret,
    model,
    content,
    signal,
  }: AssistantRequestContext): Promise<AssistantResponse> {
    const {
      baseURL,
      options: {
        params: { stream, ...params },
      },
    } = model.config as AnthropicConfigDto;
    const client: Anthropic = (model.client ??= new Anthropic({
      baseURL,
      apiKey: secret,
    }));
    const result = await client.messages.create(
      {
        ...params,
        stream,
        ...content,
      },
      {
        signal,
      },
    );
    return { stream, content: result as any };
  }
}
