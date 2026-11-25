import { Injectable, InjectionToken } from '@angular/core';
import { MegaMenuItem } from 'primeng/api';

import { Registerable, Registry } from '../registry.ts';

export interface MainMenuConfigureContext {
  items: MegaMenuItem[];
}

export interface MainMenuContributor extends Registerable {
  configure(context: MainMenuConfigureContext): void | Promise<void>;
}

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
