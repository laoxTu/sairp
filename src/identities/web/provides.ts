import { consoleMenus, Provider, register } from '@/generals/web/index.js';
import { mainMenus } from '@/generals/web/main-layout/index.js';

import { permissions } from '../roles/web/index.ts';

import {
  IdentityConsoleMenuContributor,
  IdentityMenuContributor,
} from './menu.ts';
import { IdentityPermissionContributor } from './permission.ts';

export default function (): Provider[] {
  return [
    register(mainMenus, IdentityMenuContributor),
    register(consoleMenus, IdentityConsoleMenuContributor),
    register(permissions, IdentityPermissionContributor),
  ];
}
