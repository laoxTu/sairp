import { Component, inject, input, output, signal } from '@angular/core';
import { MegaMenuItem, MenuItem } from 'primeng/api';
import { AvatarModule } from 'primeng/avatar';
import { BadgeModule } from 'primeng/badge';
import { ButtonModule } from 'primeng/button';
import { MegaMenuModule } from 'primeng/megamenu';
import { MenuModule } from 'primeng/menu';
import { RippleModule } from 'primeng/ripple';

import { ComponentBase, LogoComponent } from '@/generals/web/components.js';
import { AuthService } from '@/identities/auth/web/index.js';
import { UserService } from '@/identities/users/web/service.js';

@Component({
  imports: [
    MegaMenuModule,
    MenuModule,
    AvatarModule,
    BadgeModule,
    RippleModule,
    ButtonModule,
    LogoComponent,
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
  // TODO 后续动态配置
  readonly userMenus = signal<MenuItem[]>([]);
  get currentUser() {
    return this.auth.currentUser;
  }

  async signOut() {
    await this.auth.signOut();
    this.load.emit();
  }
}
