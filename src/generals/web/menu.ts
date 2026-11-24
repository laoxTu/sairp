import { Injectable } from '@angular/core';

import { MenuConfigureContext, MenuContributor } from './menus/provider.ts';

@Injectable({ providedIn: 'root' })
export class GeneralMenuContributor implements MenuContributor {
  key = 'general';
  sequence = -1;

  configure(context: MenuConfigureContext): void | Promise<void> {
    context.items.push({
      label: $localize`主页`,
      icon: 'pi pi-home',
      url: '/',
    });
  }
}
