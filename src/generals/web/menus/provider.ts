import { Injectable, InjectionToken } from '@angular/core';
import { MegaMenuItem } from 'primeng/api';

import { Registerable, Registry } from '../registry.ts';

export interface MenuConfigureContext {
  items: MegaMenuItem[];
}

export interface MenuContributor extends Registerable {
  configure(context: MenuConfigureContext): void | Promise<void>;
}

export const menus = new InjectionToken<MenuContributor[]>('menu_configurator');

@Injectable({ providedIn: 'root' })
export class MenuProvider extends Registry<MenuContributor> {
  constructor() {
    super(menus);
  }

  async generate() {
    const context: MenuConfigureContext = {
      items: [],
    };
    for (const contributor of this.sorted) {
      await contributor.configure(context);
    }
    return context.items;
  }
}
