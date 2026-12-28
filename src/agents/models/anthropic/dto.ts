import { Anthropic } from '@anthropic-ai/sdk';

export type AnthropicOption = {
  params: Anthropic.MessageCreateParams;
};

export interface AnthropicConfigDto {
  baseURL: string;
  options: AnthropicOption;
}

export const meta = {
  name: 'anthropic',
} as const;
