import { Injectable } from '@nestjs/common';
import { OpenAI } from 'openai';

import {
  Assistant,
  AssistantContributor,
  AssistantRequestContext,
  AssistantResponse,
} from '../../api/assistant.js';
import { meta, OpenAIConfigDto } from '../dto.js';

@Injectable()
@AssistantContributor(meta.name)
export class OpenAiAssistant implements Assistant {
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
        api,
      },
    } = model.config as OpenAIConfigDto;

    const client: OpenAI = (model.client ??= new OpenAI({
      apiKey: secret,
      baseURL,
    }));
    const body = {
      ...params,
      stream,
      ...content,
    };
    const options: OpenAI.RequestOptions = {
      signal,
    };
    const result =
      api === 'responses'
        ? await client.responses.create(body, options)
        : await client.chat.completions.create(body, options);
    return { stream, content: result as any };
  }
}
