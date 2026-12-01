import { Injectable, InjectionToken } from '@angular/core';

import { Registerable, Registry } from '@/generals/web/registry.js';

export interface PermissionItem {
  name: string;
  code: string;
}

export interface PermissionGroup {
  name: string;
  items: PermissionItem[];
}

export interface PermissionConfigureContext {
  permissions: Record<string, PermissionGroup>;
}

export interface PermissionContributor extends Registerable {
  configure(context: PermissionConfigureContext): void | Promise<void>;
}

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
