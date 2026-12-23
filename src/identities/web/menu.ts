import { Injectable } from '@angular/core';

import { MenuConfigureContext, MenuContributor } from '@g/web/types.js';

import { AuthService } from '../auth/web/auth.service.js';
import { admin } from '../permission.js';

@Injectable({ providedIn: 'root' })
export class IdentityMenuContributor implements MenuContributor {
  key = 'identity';
  sequence = 99;

  constructor(private readonly auth: AuthService) {}

  async configureMain(context: MenuConfigureContext) {
    const currentUser = await this.auth.currentUserAsync();
    if (currentUser && currentUser.grants.has(admin)) {
      context.items.push({
        label: $localize`:@@console:控制台`,
        icon: 'pi pi-sliders-h',
        url: '/console',
      });
    }
  }
  configureConsole(context: MenuConfigureContext): void | Promise<void> {
    context.items.push({
      label: $localize`:@@role:角色`,
      icon: 'pi pi-shield',
      url: '/console/role',
    });
    context.items.push({
      label: $localize`:@@user:用户`,
      icon: 'pi pi-user',
      url: '/console/user',
    });
  }
}
