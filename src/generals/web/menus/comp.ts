import { Component, inject } from '@angular/core';
import { MegaMenuItem, MenuItem } from 'primeng/api';
import { AvatarModule } from 'primeng/avatar';
import { BadgeModule } from 'primeng/badge';
import { ButtonModule } from 'primeng/button';
import { MegaMenuModule } from 'primeng/megamenu';
import { MenuModule } from 'primeng/menu';
import { RippleModule } from 'primeng/ripple';

import { AuthService } from '@/identities/auth/web/auth.service.js';
import { UserDto } from '@/identities/users/index.js';
import { ComponentBase } from '@web/components/index.js';

import { LogoComponent } from '../index.ts';
import { MenuProvider } from '../menus/provider.ts';

@Component({
  imports: [
    MegaMenuModule,
    MenuModule,
    AvatarModule,
    BadgeModule,
    RippleModule,
    LogoComponent,
    ButtonModule,
  ],
  selector: 'sairp-menu',
  host: {
    class: 'sticky top-2 m-2',
  },
  templateUrl: './comp.html',
  styleUrl: './comp.css',
})
export class MenuComponent extends ComponentBase {
  protected readonly auth = inject(AuthService);
  protected readonly menu = inject(MenuProvider);
  protected items?: MegaMenuItem[];
  protected userItems?: MenuItem[];
  protected currentUser?: UserDto | null;

  ngOnInit() {
    void this.loading();
  }

  async loading() {
    try {
      this.currentUser = await this.auth.currentUser();
      this.items = await this.menu.generate();
      console.debug(this.currentUser);
      this.refresh();
    } catch (error) {
      this.handle(error);
    }
  }

  avatarLabel() {
    const user = this.currentUser;
    if (!user) return '';
    if (user.name) {
      return user.name.at(0)?.toUpperCase();
    }
    return user.email.at(0)?.toUpperCase();
  }

  async signout() {
    await this.auth.signOut();
    await this.loading();
  }
}
