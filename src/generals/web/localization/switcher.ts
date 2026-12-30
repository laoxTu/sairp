import { Component, inject } from '@angular/core';
import { MenuItem } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { MenuModule } from 'primeng/menu';
import { RippleModule } from 'primeng/ripple';

import { locales } from '@/generals/constants.js';
import { ComponentBase } from '@/generals/web/components.js';
import { LocaleService } from '@/generals/web/localization/service.js';

@Component({
  imports: [MenuModule, RippleModule, ButtonModule],
  selector: 'locale-switcher',
  templateUrl: './switcher.html',
})
export class LocaleSwitcherComponent extends ComponentBase {
  readonly locale = inject(LocaleService);
  readonly menus: MenuItem[] = Object.values(locales).map((item) => ({
    label: item.name,
    command: () => {
      this.locale.current = item;
    },
  }));
}
