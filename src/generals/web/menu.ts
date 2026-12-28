import { Injectable } from '@angular/core';

import { generals } from '@/generated/web/i18n.js';
import { MenuConfigureContext, MenuContributor } from '@g/web/types.js';

@Injectable({ providedIn: 'root' })
export class GeneralMenuContributor implements MenuContributor {
  dependencies?: readonly string[] | undefined;
  key = 'general';
  sequence = -1;

  configureMain(context: MenuConfigureContext): void | Promise<void> {
    context.items.push({
      label: generals.dict.homepage,
      icon: 'pi pi-home',
      url: '/',
    });
  }
  configureConsole(context: MenuConfigureContext): void | Promise<void> {
    context.items.push({
      label: generals.dict.dashboard,
      icon: 'pi pi-gauge',
      url: '/console',
    });
  }
}
