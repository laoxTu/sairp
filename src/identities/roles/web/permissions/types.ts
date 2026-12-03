import { Registerable } from '@/generals/web/registry/types.js';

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
