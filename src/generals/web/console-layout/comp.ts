import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { MegaMenuItem, MenuItem } from 'primeng/api';
import { AvatarModule } from 'primeng/avatar';
import { BadgeModule } from 'primeng/badge';
import { ButtonModule } from 'primeng/button';
import { MegaMenuModule } from 'primeng/megamenu';
import { MenuModule } from 'primeng/menu';
import { RippleModule } from 'primeng/ripple';

import { ComponentBase } from '@/generals/web/components/index.js';
import { AuthService, UserConfig } from '@/identities/auth/web/index.js';
import { UsersService } from '@/identities/users/web/index.js';

import { LogoComponent } from '../index.ts';

import { ConsoleMenuProvider } from './provider.ts';

@Component({
  imports: [
    RouterOutlet,
    MegaMenuModule,
    MenuModule,
    AvatarModule,
    BadgeModule,
    RippleModule,
    LogoComponent,
    ButtonModule,
  ],
  selector: 'app',
  host: {
    'data-layout': 'console',
  },
  templateUrl: './comp.html',
  styleUrl: './comp.css',
})
export class ConsoleLayout extends ComponentBase {
  protected readonly auth = inject(AuthService);
  protected readonly users = inject(UsersService);
  protected readonly menu = inject(ConsoleMenuProvider);
  protected items?: MegaMenuItem[];
  protected userItems?: MenuItem[];
  protected currentUser?: UserConfig | null;

  ngOnInit() {
    void this.loading();
  }

  async loading() {
    try {
      this.currentUser = await this.auth.currentUser();
      this.items = await this.menu.generate();
      this.refresh();
    } catch (error) {
      this.handle(error);
    }
  }

  async signout() {
    await this.auth.signOut();
    await this.loading();
  }
}
