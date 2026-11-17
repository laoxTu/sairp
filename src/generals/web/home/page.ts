import { Component, inject } from '@angular/core';
import { MegaMenuItem } from 'primeng/api';
import { AvatarModule } from 'primeng/avatar';
import { MegaMenuModule } from 'primeng/megamenu';

import { AuthService } from '@/identities/auth/web/auth.service.js';
import { UserDto } from '@/identities/users/index.js';
import { ComponentBase } from '@web/components/index.js';

import { MenuProvider } from '../menus.ts';

@Component({
  imports: [MegaMenuModule, AvatarModule],
  selector: 'app',
  host: {
    class: 'min-h-dvh w-full flex flex-col',
  },
  templateUrl: './page.html',
})
export class HomePage extends ComponentBase {
  protected readonly auth = inject(AuthService);
  protected readonly menu = inject(MenuProvider);
  protected items?: MegaMenuItem[];
  protected currentUser?: UserDto | null;

  async ngOnInit() {
    try {
      this.currentUser = await this.auth.currentUser();
      this.items = await this.menu.generate();
    } catch (error) {
      this.handle(error);
    }
  }
}
