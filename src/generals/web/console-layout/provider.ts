import { Injectable, InjectionToken } from '@angular/core';

import { Registry } from '../registry/provider.js';

import {
  ConsoleMenuConfigureContext,
  ConsoleMenuContributor,
} from './types.js';

export const consoleMenus = new InjectionToken<ConsoleMenuContributor[]>(
  'menu_configurator',
);

@Injectable({ providedIn: 'root' })
export class ConsoleMenuProvider extends Registry<ConsoleMenuContributor> {
  constructor() {
    super(consoleMenus);
  }

  async generate() {
    const context: ConsoleMenuConfigureContext = {
      items: [],
    };
    for (const contributor of this.sorted) {
      await contributor.configure(context);
    }
    return context.items;
  }
}
