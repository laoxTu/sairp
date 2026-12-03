import { Injectable, InjectionToken } from '@angular/core';

import { Registry } from '@/generals/web/registry/provider.js';

import { PermissionConfigureContext, PermissionContributor } from './types.js';

export const permissions = new InjectionToken<PermissionContributor[]>(
  'permissions',
);

@Injectable({ providedIn: 'root' })
export class PermissionProvider extends Registry<PermissionContributor> {
  constructor() {
    super(permissions);
  }

  async generate() {
    const context: PermissionConfigureContext = {
      permissions: {},
    };
    for (const contributor of this.sorted) {
      await contributor.configure(context);
    }
    return context.permissions;
  }
}
