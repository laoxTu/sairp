import { OpenAI } from 'openai';

export type OpenAIOption =
  | {
      api: 'responses';
      params: OpenAI.Responses.ResponseCreateParams;
    }
  | {
      api: 'chat.completions';
      params: OpenAI.ChatCompletionCreateParams;
    };

export interface OpenAIConfigDto {
  baseURL: string;
  options: OpenAIOption;
}

export const meta = {
  name: 'openai',
} as const;
