import { Injectable, InjectionToken } from '@angular/core';

import { Registry } from '../registry/provider.js';

import { MenuConfigureContext, MenuContributor } from './types.js';

export const menuConfigurators = new InjectionToken<MenuContributor[]>(
  'menu_configurator',
);

@Injectable({ providedIn: 'root' })
export class MenuProvider extends Registry<MenuContributor> {
  constructor() {
    super(menuConfigurators);
  }

  async generateMainMenus() {
    const context: MenuConfigureContext = {
      items: [],
    };
    for (const contributor of this.sorted) {
      await contributor.configureMain?.(context);
    }
    return context.items;
  }

  async generateConsoleMenus() {
    const context: MenuConfigureContext = {
      items: [],
    };
    for (const contributor of this.sorted) {
      await contributor.configureConsole?.(context);
    }
    return context.items;
  }
}
