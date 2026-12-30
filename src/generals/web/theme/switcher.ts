import { Component, inject } from '@angular/core';
import { ButtonModule } from 'primeng/button';
import { MenuModule } from 'primeng/menu';
import { RippleModule } from 'primeng/ripple';

import { ComponentBase } from '@/generals/web/components.js';
import { ThemeService } from '@/generals/web/theme/service.js';

@Component({
  imports: [MenuModule, RippleModule, ButtonModule],
  selector: 'theme-switcher',
  templateUrl: './switcher.html',
})
export class ThemeSwitcherComponent extends ComponentBase {
  readonly service = inject(ThemeService);
}
