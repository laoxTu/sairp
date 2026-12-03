import { Injectable, InjectionToken } from '@angular/core';

import { Registry } from '../registry/provider.js';

import { MainMenuConfigureContext, MainMenuContributor } from './types.js';

export const mainMenus = new InjectionToken<MainMenuContributor[]>(
  'menu_configurator',
);

@Injectable({ providedIn: 'root' })
export class MainMenuProvider extends Registry<MainMenuContributor> {
  constructor() {
    super(mainMenus);
  }

  async generate() {
    const context: MainMenuConfigureContext = {
      items: [],
    };
    for (const contributor of this.sorted) {
      await contributor.configure(context);
    }
    return context.items;
  }
}
