import {
  Injectable,
  OnApplicationBootstrap,
  SetMetadata,
} from '@nestjs/common';
import { DiscoveryService, Reflector } from '@nestjs/core';

import { meta } from '@/agents/models/dto.js';

export const CONTRIBUTOR_METADATA = Symbol(meta.assistant.name);

export interface ContributorMetadata {
  type: string;
  name: string;
}

export function Contributor(registry: ContributorMetadata) {
  return SetMetadata(CONTRIBUTOR_METADATA, registry);
}

@Injectable()
export class ContributorRegistryManager implements OnApplicationBootstrap {
  protected readonly contributorMaps = new Map<string, Map<string, any>>();

  constructor(
    private readonly discovery: DiscoveryService,
    private readonly reflector: Reflector,
  ) {}

  onApplicationBootstrap() {
    for (const { instance, metatype } of this.discovery.getProviders()) {
      if (!instance || !metatype) continue;
      const metadata = this.reflector.get<ContributorMetadata>(
        CONTRIBUTOR_METADATA,
        metatype,
      );
      if (!metadata) continue;
      const { type, name } = metadata;

      let contributors = this.contributorMaps.get(type);
      if (!contributors) {
        contributors = new Map();
        this.contributorMaps.set(type, contributors);
      }

      if (contributors.has(name)) {
        throw new Error(`Duplicate contributor: ${type}/${name}`);
      }

      contributors.set(name, instance);
    }
  }

  get<T>(type: string, name: string): T {
    const map = this.contributorMaps.get(type);
    const contributor = map?.get(name);

    if (!contributor) {
      throw new Error(`${type} contributor not found: ${name}`);
    }

    return contributor;
  }
}

export abstract class ContributorRegistryBase<T> {
  abstract readonly type: string;
  protected constructor(private readonly manager: ContributorRegistryManager) {}

  get(name: string): T {
    return this.manager.get(this.type, name);
  }
}
