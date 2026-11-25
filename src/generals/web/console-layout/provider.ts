import { Injectable, InjectionToken } from '@angular/core';
import { MegaMenuItem } from 'primeng/api';

import { Registerable, Registry } from '../registry.ts';

export interface ConsoleMenuConfigureContext {
  items: MegaMenuItem[];
}

export interface ConsoleMenuContributor extends Registerable {
  configure(context: ConsoleMenuConfigureContext): void | Promise<void>;
}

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
