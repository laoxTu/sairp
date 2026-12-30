import { AgentPersonalContributor } from '@/agents/web/personal.js';
import { Provider, register } from '@/generals/web/registry/types.js';
import { personalConfigurators } from '@g/web/providers.js';

export default function (): Provider[] {
  return [register(personalConfigurators, AgentPersonalContributor)];
}
