import { Injectable } from '@angular/core';

import {
  ConsoleMenuConfigureContext,
  ConsoleMenuContributor,
  MainMenuConfigureContext,
  MainMenuContributor,
} from '@g/web/types.js';

@Injectable({ providedIn: 'root' })
export class GeneralMenuContributor implements MainMenuContributor {
  key = 'general';
  sequence = -1;

  configure(context: MainMenuConfigureContext): void | Promise<void> {
    context.items.push({
      label: $localize`主页`,
      icon: 'pi pi-home',
      url: '/',
    });
  }
}

@Injectable({ providedIn: 'root' })
export class GeneralConsoleMenuContributor implements ConsoleMenuContributor {
  key = 'general';

  configure(context: ConsoleMenuConfigureContext): void | Promise<void> {
    context.items.push({
      label: $localize`仪表盘`,
      icon: 'pi pi-gauge',
      url: '/console',
    });
  }
}
