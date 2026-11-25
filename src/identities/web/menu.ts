import { Injectable } from '@angular/core';

import {
  ConsoleMenuConfigureContext,
  ConsoleMenuContributor,
  MainMenuConfigureContext,
  MainMenuContributor,
} from '@/generals/web/index.js';

import { AuthService } from '../auth/web/auth.service.ts';
import { admin } from '../permission.ts';

@Injectable({ providedIn: 'root' })
export class IdentityMenuContributor implements MainMenuContributor {
  key = 'identity';
  sequence = 99;

  constructor(private readonly auth: AuthService) {}

  async configure(context: MainMenuConfigureContext) {
    const currentUser = await this.auth.currentUser();
    if (currentUser && currentUser.grants.has(admin)) {
      context.items.push({
        label: $localize`控制台`,
        icon: 'pi pi-sliders-h',
        url: '/console',
      });
    }
  }
}

@Injectable({ providedIn: 'root' })
export class IdentityConsoleMenuContributor implements ConsoleMenuContributor {
  key = 'identity';

  configure(context: ConsoleMenuConfigureContext): void | Promise<void> {
    context.items.push({
      label: $localize`角色`,
      icon: 'pi pi-shield',
      url: '/console/role',
    });
    context.items.push({
      label: $localize`用户`,
      icon: 'pi pi-user',
      url: '/console/user',
    });
  }
}
