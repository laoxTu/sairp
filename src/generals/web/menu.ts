import { Injectable } from '@angular/core';

import { MenuConfigureContext, MenuContributor } from '@g/web/types.js';

@Injectable({ providedIn: 'root' })
export class GeneralMenuContributor implements MenuContributor {
  dependencies?: readonly string[] | undefined;
  key = 'general';
  sequence = -1;

  configureMain(context: MenuConfigureContext): void | Promise<void> {
    context.items.push({
      label: $localize`:@@homepage:主页`,
      icon: 'pi pi-home',
      url: '/',
    });
  }
  configureConsole(context: MenuConfigureContext): void | Promise<void> {
    context.items.push({
      label: $localize`:@@dashboard:仪表盘`,
      icon: 'pi pi-gauge',
      url: '/console',
    });
  }
}
