import { Provider, register } from '@/generals/web/registry/types.js';
import { consoleMenus, mainMenus, permissions } from '@g/web/providers.js';

import {
  IdentityConsoleMenuContributor,
  IdentityMenuContributor,
} from './menu.js';
import { IdentityPermissionContributor } from './permission.js';

export default function (): Provider[] {
  return [
    register(mainMenus, IdentityMenuContributor),
    register(consoleMenus, IdentityConsoleMenuContributor),
    register(permissions, IdentityPermissionContributor),
  ];
}
