import { Injectable, InjectionToken } from '@angular/core';

import { Registry } from '@/generals/web/registry/provider.js';

import {
  PersonalContributor,
  PersonalInfoConfigureContext,
  PersonalMenuConfigureContext,
} from './types.js';

export const personalConfigurators = new InjectionToken<PersonalContributor[]>(
  'personal_configurator',
);

@Injectable({ providedIn: 'root' })
export class PersonalProvider extends Registry<PersonalContributor> {
  constructor() {
    super(personalConfigurators);
  }

  async generateMenus() {
    const context: PersonalMenuConfigureContext = {
      items: [],
    };
    for (const contributor of this.sorted) {
      await contributor.configureMenu?.(context);
    }
    return context.items;
  }

  async generateInfos() {
    const context: PersonalInfoConfigureContext = {
      items: [],
    };
    for (const contributor of this.sorted) {
      await contributor.configureInfo?.(context);
    }
    return context.items;
  }
}
