import { meta } from '@/agents/models/dto.js';
import {
  Contributor,
  ContributorRegistryBase,
  ContributorRegistryManager,
} from '@/generals/api/contributor.js';

import { ModelCache } from './models.js';

export interface AssistantSimpleResponse {
  stream?: false | null;
  content: any;
}
export interface AssistantStreamResponse {
  stream: true;
  content: AsyncIterable<any>;
}

export type AssistantResponse =
  AssistantSimpleResponse | AssistantStreamResponse;

export interface AssistantRequestContext {
  signal?: AbortSignal;
  secret: string;
  model: ModelCache;
  content: any;
}

export interface Assistant {
  request(context: AssistantRequestContext): Promise<AssistantResponse>;
}

export function AssistantContributor(name: string) {
  return Contributor({
    type: meta.assistant.name,
    name,
  });
}

export class AssistantContributorRegistry extends ContributorRegistryBase<Assistant> {
  readonly type: string = meta.assistant.name;
  constructor(manager: ContributorRegistryManager) {
    super(manager);
  }
}
