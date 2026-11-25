import { consoleMenus, Provider, register } from '@/generals/web/index.js';
import { mainMenus } from '@/generals/web/main-layout/index.js';

import {
  IdentityConsoleMenuContributor,
  IdentityMenuContributor,
} from './menu.ts';

export default function (): Provider[] {
  return [
    register(mainMenus, IdentityMenuContributor),
    register(consoleMenus, IdentityConsoleMenuContributor),
  ];
}
