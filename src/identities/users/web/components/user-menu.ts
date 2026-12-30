import { Component, inject, input, output } from '@angular/core';
import { MegaMenuItem } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { MegaMenuModule } from 'primeng/megamenu';
import { RippleModule } from 'primeng/ripple';

import { ComponentBase, LogoComponent } from '@/generals/web/components.js';
import { LocaleSwitcherComponent } from '@/generals/web/localization/switcher.js';
import { ThemeSwitcherComponent } from '@/generals/web/theme/switcher.js';
import { AuthService } from '@/identities/auth/web/index.js';
import { UserItemComponent } from '@/identities/users/web/components/user-item.js';
import { UserService } from '@/identities/users/web/service.js';

@Component({
  imports: [
    MegaMenuModule,
    RippleModule,
    ButtonModule,
    LogoComponent,
    UserItemComponent,
    LocaleSwitcherComponent,
    ThemeSwitcherComponent,
  ],
  selector: 'user-menu',
  templateUrl: './user-menu.html',
  styleUrl: './user-menu.css',
})
export class UserMenuComponent extends ComponentBase {
  readonly auth = inject(AuthService);
  readonly users = inject(UserService);
  readonly menus = input.required<MegaMenuItem[]>();
  readonly load = output();
}
