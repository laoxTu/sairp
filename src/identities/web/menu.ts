import { Injectable } from '@angular/core';

import { identities, roles, users } from '@/generated/web/i18n.js';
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
        label: identities.dict.console,
        icon: 'pi pi-sliders-h',
        url: '/console',
      });
    }
  }
  configureConsole(context: MenuConfigureContext): void | Promise<void> {
    context.items.push({
      label: roles.id,
      icon: 'pi pi-shield',
      url: '/console/role',
    });
    context.items.push({
      label: users.id,
      icon: 'pi pi-user',
      url: '/console/user',
    });
  }
}
